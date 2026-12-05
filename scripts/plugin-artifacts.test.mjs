import assert from 'node:assert/strict'
import { execFileSync, execSync, spawnSync } from 'node:child_process'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import test from 'node:test'
import { identityErrors, npmPack, packedEntryErrors, snapshotSource } from './plugin-artifacts.mjs'
import { restorePrebuiltPackages } from '../eval/restore-prebuilt-packages.mjs'
import { syncHostDeps } from './sync-hostdeps.mjs'
import { apply as applyConnectors } from '../packages/connectors/src/index.ts'
import { clientBundle } from './client-plugin-config.ts'

test('shared client builder resolves dependency CSS from its importing package and rejects server modules', async t => {
  const root = scratch(t)
  const dependency = join(root, 'node_modules', 'fixture-style')
  mkdirSync(dependency, { recursive: true })
  writeFileSync(join(dependency, 'package.json'), JSON.stringify({ name: 'fixture-style', exports: { './theme.css': './theme.css' } }))
  writeFileSync(join(dependency, 'theme.css'), '.title { color: red }')
  const config = clientBundle('fixture-client', pathToFileURL(join(root, 'tsdown.config.ts')).href)
  const purity = config.plugins.find(plugin => plugin.name === 'dsh-client-bundle-purity')
  assert.throws(() => purity.resolveId('node:fs'), /Node builtin/)
  assert.throws(() => purity.resolveId('@deepseek-ai/another-plugin'), /cross-plugin/)
  assert.equal(purity.resolveId('react'), null)
  const css = config.plugins.find(plugin => plugin.name === 'dsh-css-inline')
  const id = css.resolveId('fixture-style/theme.css', join(root, 'src', 'index.tsx'))
  const watched = []
  const output = await css.load.call({ addWatchFile: file => watched.push(file) }, id)
  assert.equal(watched[0], join(dependency, 'theme.css'))
  assert.match(output, /fixture-client/)
  assert.match(output, /\.title/)
})

function scratch(t) {
  const root = mkdtempSync(join(tmpdir(), 'mino-plugin-test-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  return root
}

async function connectorFixture(t) {
  const routes = new Map()
  const services = new Map()
  services.set('webServer', { register(route) { routes.set(route.path, route); return () => routes.delete(route.path) } })
  const ctx = {
    get: key => services.get(key),
    provide: (key, value) => services.set(key, value),
    inject(_keys, callback) { callback(ctx) },
    effect(callback) { const stop = callback(); if (typeof stop === 'function') t.after(stop) },
    logger: { warn() {} },
  }
  applyConnectors(ctx)
  const server = createServer((req, res) => {
    req.once('end', () => setImmediate(() => server.emit('body-parsed')))
    const route = routes.get(req.url)
    if (!route) { res.writeHead(404); res.end(); return }
    Promise.resolve(route.handler(req, res)).catch(error => { res.writeHead(500); res.end(String(error)) })
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => new Promise(resolve => server.close(resolve)))
  return { origin: `http://127.0.0.1:${server.address().port}`, server, routes, probes: services.get('mino-connectors') }
}

test('connector HTTP routes require host authorization and enforce methods and byte limits', async t => {
  const { origin, routes } = await connectorFixture(t)
  assert.equal(routes.size, 4)
  for (const route of routes.values()) assert.equal(route.auth, 'required')
  assert.equal((await fetch(`${origin}/mino-connectors/api/install`)).status, 405)
  const post = body => fetch(`${origin}/mino-connectors/api/check`, { method: 'POST', headers: { 'content-type': 'application/json' }, body })
  assert.equal((await post('{')).status, 400)
  assert.equal((await post('null')).status, 400)
  assert.equal((await post(JSON.stringify({ name: '中'.repeat(23000) }))).status, 413)
  assert.equal((await post(JSON.stringify({ name: 'absent' }))).status, 404)
})

test('disposing an older connector registration preserves the replacement', async t => {
  const { probes } = await connectorFixture(t)
  const old = probes.register('same', { configured: () => false })
  const current = probes.register('same', { configured: () => true })
  old()
  assert.deepEqual(probes.list(), ['same'])
  current()
  assert.deepEqual(probes.list(), [])
})

test('single and bulk connector checks share their in-flight request', async t => {
  const { origin, server, probes } = await connectorFixture(t)
  let release
  const blocked = new Promise(resolve => { release = resolve })
  let calls = 0
  probes.register('same', { check: async () => { calls++; await blocked; return { ok: true } } })
  const post = body => fetch(`${origin}/mino-connectors/api/check`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  })
  let parsed = once(server, 'body-parsed')
  const single = post({ name: 'same' })
  await parsed
  parsed = once(server, 'body-parsed')
  const bulk = post({ all: true })
  await parsed
  try { assert.equal(calls, 1) }
  finally { release() }
  assert.equal((await (await single).json()).check.ok, true)
  assert.equal((await (await bulk).json()).probes.same.check.ok, true)
})

test('a removed connector cannot overwrite its replacement with a late check', async t => {
  const { origin, server, probes } = await connectorFixture(t)
  let release
  const old = probes.register('same', { check: () => new Promise(resolve => { release = resolve }) })
  const parsed = once(server, 'body-parsed')
  const checking = fetch(`${origin}/mino-connectors/api/check`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"name":"same"}',
  })
  await parsed
  probes.register('same', { configured: () => true })
  old()
  release({ ok: false, detail: 'old instance' })
  await checking
  const status = await (await fetch(`${origin}/mino-connectors/api/status`)).json()
  assert.equal(status.probes.same.configured, true)
  assert.equal(status.probes.same.check, null)
})

test('packaged host loaders have one checked source and reject drift', t => {
  const root = scratch(t)
  mkdirSync(join(root, 'templates'), { recursive: true })
  mkdirSync(join(root, 'packages', 'one'), { recursive: true })
  mkdirSync(join(root, 'packages', 'two', 'lib'), { recursive: true })
  writeFileSync(join(root, 'templates', 'hostdeps.mjs'), 'export const marker = "canonical"\n')
  writeFileSync(join(root, 'packages', 'one', 'hostdeps.mjs'), 'drift')
  writeFileSync(join(root, 'packages', 'two', 'lib', 'hostdeps.mjs'), 'drift')
  assert.throws(() => syncHostDeps({ directory: root, check: true }), /canonical template/)
  assert.equal(syncHostDeps({ directory: root }).length, 2)
  assert.deepEqual(syncHostDeps({ directory: root, check: true }), [])
  assert.equal(readFileSync(join(root, 'packages', 'two', 'lib', 'hostdeps.mjs'), 'utf8'), 'export const marker = "canonical"\n')
  writeFileSync(join(root, 'templates', 'hostdeps.mjs'), 'export const marker = "canonical"\r\n')
  assert.deepEqual(syncHostDeps({ directory: root, check: true }), [])
})

test('host loader delegates to the real module export and never invents defineTool', t => {
  const root = scratch(t)
  const host = join(root, 'host')
  const packageDir = join(host, 'dsh-tools')
  mkdirSync(packageDir, { recursive: true })
  writeFileSync(join(packageDir, 'package.json'), JSON.stringify({ name: '@deepseek-ai/dsh-tools', type: 'module', exports: './index.js' }))
  writeFileSync(join(packageDir, 'index.js'), 'export const defineTool = value => ({ delegated: value })')
  const template = readFileSync(new URL('../templates/hostdeps.mjs', import.meta.url), 'utf8').replace('__HOST_MODULES__', './node_modules/@deepseek-ai/')
  writeFileSync(join(root, 'hostdeps.mjs'), template)
  const run = moduleRoot => spawnSync(process.execPath, ['--input-type=module', '-e', `
    import {loadHostDeps} from './hostdeps.mjs';
    const {defineTool} = await loadHostDeps();
    console.log(JSON.stringify(defineTool('sentinel')));
  `], { cwd: root, encoding: 'utf8', env: { ...process.env, APPDATA: '', DSH_HOME: root, DSH_HOST_MODULES: moduleRoot } })
  const valid = run(host)
  assert.equal(valid.status, 0, valid.stderr)
  assert.deepEqual(JSON.parse(valid.stdout), { delegated: 'sentinel' })
  const absent = run(join(root, 'missing'))
  assert.notEqual(absent.status, 0)
  assert.match(absent.stderr, /Host API/)
})

test('admits owned packages and preserves scoped fork names', () => {
  assert.deepEqual(identityErrors({ name: 'mino-example' }), [])
  assert.deepEqual(identityErrors({ name: '@example/plugin', mino: { upstream: '@example/plugin@1.0.0' } }), [])
  assert.match(identityErrors({ name: 'example' })[0], /own packages/)
  assert.match(identityErrors({ name: 'example', mino: { upstream: '' } })[0], /mino\.upstream/)
})

test('only root engines.dsh reaches the host', () => {
  assert.deepEqual(identityErrors({ name: 'mino-example', engines: { dsh: '^1.0.0' } }), [])
  assert.match(identityErrors({ name: 'mino-example', dsh: { engines: { dsh: '^1.0.0' } } })[0], /top-level engines\.dsh/)
})

test('npm inventory checks conditional exports even for a package without main', t => {
  const root = scratch(t)
  const manifest = {
    name: 'mino-example',
    version: '1.0.0',
    files: ['lib/host.js', 'lib/client.js', 'lib/locales', 'cordis.patch.yml'],
    exports: {
      '.': { types: './lib/host.d.ts', default: './lib/host.js' },
      './client': './lib/client.js',
      './locale/*': './lib/locales/*.json',
    },
  }
  writeFileSync(join(root, 'package.json'), JSON.stringify(manifest))
  writeFileSync(join(root, 'cordis.patch.yml'), 'fixture')
  writeFileSync(join(root, 'LICENSE'), 'fixture')
  mkdirSync(join(root, 'lib/locales'), { recursive: true })
  for (const file of ['host.js', 'host.d.ts', 'client.js', 'locales/en.json']) writeFileSync(join(root, 'lib', file), 'fixture')
  assert.deepEqual(packedEntryErrors(manifest, npmPack(root)), ['declared entry ./lib/host.d.ts is absent from the npm package'])
  manifest.files.push('lib/host.d.ts')
  writeFileSync(join(root, 'package.json'), JSON.stringify(manifest))
  assert.deepEqual(packedEntryErrors(manifest, npmPack(root)), [])
})

test('prebuilt restoration rejects changed source before consulting its archive', t => {
  assert.throws(
    () => restorePrebuiltPackages([{ directory: 'browser' }], 'changed-source', () => 'changed-tree', scratch(t)),
    /browser source changed/,
  )
})

test('snapshot must contain only artifacts and match its expected source', t => {
  const root = scratch(t)
  const git = args => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
  git(['init', '--quiet'])
  const commit = message => git(['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '--quiet', '--allow-empty', '-m', message])
  const bridgeClient = join(root, 'packages/bridge/client')
  mkdirSync(bridgeClient, { recursive: true })
  writeFileSync(join(bridgeClient, 'build.mjs'), 'tracked input')
  git(['add', '.'])
  commit('source')
  const source = git(['rev-parse', 'HEAD'])
  mkdirSync(join(root, 'packages/example/lib'), { recursive: true })
  writeFileSync(join(root, 'packages/example/lib/main.js'), 'artifact')
  git(['add', '.'])
  commit('snapshot')
  assert.equal(snapshotSource('HEAD', git), source)
  const check = expected => spawnSync(process.execPath, [
    fileURLToPath(new URL('./check-dist-source.mjs', import.meta.url)),
    'HEAD', expected,
  ], { cwd: root, encoding: 'utf8' })
  assert.equal(check(source).status, 0)
  const stale = check('HEAD')
  assert.equal(stale.status, 1)
  assert.match(stale.stderr, /expected HEAD/)
  writeFileSync(join(root, 'packages/example/package.json'), '{}')
  git(['add', '.'])
  commit('changed source')
  assert.throws(() => snapshotSource('HEAD', git), /changes source path/)
  writeFileSync(join(bridgeClient, 'build.mjs'), 'overwritten input')
  git(['add', '.'])
  commit('changed existing client input')
  assert.throws(() => snapshotSource('HEAD', git), /packages\/bridge\/client\/build\.mjs \(Git status M\)/)
  git(['rm', '--quiet', 'packages/bridge/client/build.mjs'])
  commit('deleted existing client input')
  assert.throws(() => snapshotSource('HEAD', git), /packages\/bridge\/client\/build\.mjs \(Git status D\)/)
})

test('only a successful build and package can advance dist', t => {
  const root = scratch(t)
  const git = args => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
  git(['init', '--quiet'])
  git(['config', '--local', 'user.name', 'Fixture'])
  git(['config', '--local', 'user.email', 'fixture@example.invalid'])
  cpSync(new URL('.', import.meta.url), join(root, 'scripts'), { recursive: true })
  mkdirSync(join(root, 'templates'))
  cpSync(new URL('../templates/hostdeps.mjs', import.meta.url), join(root, 'templates/hostdeps.mjs'))
  mkdirSync(join(root, 'eval'))
  cpSync(new URL('../eval/dist.mjs', import.meta.url), join(root, 'eval/dist.mjs'))
  cpSync(new URL('../eval/rebuild-snapshot-packages.mjs', import.meta.url), join(root, 'eval/rebuild-snapshot-packages.mjs'))
  cpSync(new URL('../eval/restore-prebuilt-packages.mjs', import.meta.url), join(root, 'eval/restore-prebuilt-packages.mjs'))
  cpSync(new URL('../eval/prebuilt-artifacts.json', import.meta.url), join(root, 'eval/prebuilt-artifacts.json'))
  cpSync(new URL('../eval/publish-npm.mjs', import.meta.url), join(root, 'eval/publish-npm.mjs'))
  writeFileSync(join(root, '.gitignore'), 'lib/\n')
  writeFileSync(join(root, 'package.json'), JSON.stringify({ private: true, packageManager: 'pnpm@11.28.5' }))
  execSync('pnpm install --lockfile-only --ignore-scripts', { cwd: root, stdio: 'pipe' })
  const pkg = join(root, 'packages/example')
  mkdirSync(join(pkg, 'src'), { recursive: true })
  mkdirSync(join(pkg, 'client'), { recursive: true })
  writeFileSync(join(pkg, 'client/build.mjs'), 'tracked input')
  writeFileSync(join(pkg, 'src/index.js'), 'fixture')
  const manifest = {
    name: 'mino-example', version: '1.0.0',
    exports: { '.': './lib/main.js' },
    scripts: { build: 'node -e "process.exit(23)"' },
  }
  writeFileSync(join(pkg, 'package.json'), JSON.stringify(manifest))
  writeFileSync(join(pkg, 'cordis.patch.yml'), '- insert:\n    - id: example\n      name: mino-example\n')
  writeFileSync(join(pkg, 'LICENSE'), 'fixture')
  git(['add', '.'])
  git(['commit', '--quiet', '-m', 'source'])
  git(['branch', 'dist'])
  const priorDist = git(['rev-parse', 'refs/heads/dist'])
  const result = spawnSync(process.execPath, [join(root, 'eval/dist.mjs')], { cwd: root, encoding: 'utf8' })
  assert.equal(result.status, 1)
  assert.match(result.stdout, /Build example/)
  assert.match(result.stderr, /23/)
  assert.equal(git(['rev-parse', 'refs/heads/dist']), priorDist)

  manifest.scripts.build = 'node src/build.js'
  writeFileSync(join(pkg, 'package.json'), JSON.stringify(manifest))
  const build = "const fs = require('node:fs'); fs.mkdirSync('lib', { recursive: true }); fs.writeFileSync('lib/main.js', 'module.exports = {}')"
  writeFileSync(join(pkg, 'src/build.js'), `${build}; fs.writeFileSync('client/build.mjs', 'overwritten input')`)
  git(['add', '.'])
  git(['commit', '--quiet', '-m', 'source-mutating build'])
  const changed = spawnSync(process.execPath, [join(root, 'eval/dist.mjs')], { cwd: root, encoding: 'utf8' })
  assert.equal(changed.status, 1)
  assert.match(changed.stderr, /changed tracked source files: packages\/example\/client\/build\.mjs/)
  assert.equal(git(['rev-parse', 'refs/heads/dist']), priorDist)

  assert.equal(readFileSync(join(pkg, 'client/build.mjs'), 'utf8'), 'tracked input')
  writeFileSync(join(pkg, 'src/build.js'), `${build};
    const path = require('node:path');
    const nested = path.join('node_modules', '.pnpm', ...Array(4).fill('dependency-with-a-long-name-'.repeat(3)));
    fs.mkdirSync(nested, { recursive: true });
    fs.symlinkSync(${JSON.stringify(pkg)}, path.join(nested, 'fixture-source'), process.platform === 'win32' ? 'junction' : 'dir');`)
  git(['add', '.'])
  git(['commit', '--quiet', '-m', 'fixed source'])
  const source = git(['rev-parse', 'HEAD'])
  mkdirSync(join(pkg, 'lib'))
  writeFileSync(join(pkg, 'lib/retired.js'), 'leftover from a previous build')
  const success = spawnSync(process.execPath, [join(root, 'eval/dist.mjs')], { cwd: root, encoding: 'utf8' })
  assert.equal(success.status, 0, success.stderr)
  assert.match(success.stdout, /Verified dist/)
  assert.equal(snapshotSource('refs/heads/dist', git), source)
  assert.equal(git(['rev-parse', 'HEAD']), source)
  assert.equal(readFileSync(join(pkg, 'lib/retired.js'), 'utf8'), 'leftover from a previous build')
  assert.equal(git(['ls-tree', '-r', '--name-only', 'refs/heads/dist', '--', 'packages/example/lib']), 'packages/example/lib/main.js')

  const dryRun = spawnSync(process.execPath, [
    join(root, 'eval/publish-npm.mjs'), '--dry-run', '--only', 'example',
  ], { cwd: root, encoding: 'utf8' })
  assert.equal(dryRun.status, 0, dryRun.stderr)
  assert.match(dryRun.stdout, /WOULD mino-example@1\.0\.0/)
})
