import assert from 'node:assert/strict'
import { execFileSync, execSync, spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { identityErrors, npmPack, packedEntryErrors, snapshotSource } from './plugin-artifacts.mjs'
import { restorePrebuiltPackages } from '../eval/restore-prebuilt-packages.mjs'

function scratch(t) {
  const root = mkdtempSync(join(tmpdir(), 'mino-plugin-test-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  return root
}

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
  cpSync(new URL('.', import.meta.url), join(root, 'scripts'), { recursive: true })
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
  git(['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '--quiet', '-m', 'source'])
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
  git(['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '--quiet', '-m', 'source-mutating build'])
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
  git(['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '--quiet', '-m', 'fixed source'])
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
