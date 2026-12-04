import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import test from 'node:test'

const command = fileURLToPath(new URL('./vstest.mjs', import.meta.url))
const exec = promisify(execFile)

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'mino-vstest-fixture-'))
  const agent = join(root, 'another checkout with spaces')
  const lib = join(agent, 'apps/cli/lib')
  mkdirSync(lib, { recursive: true })
  writeFileSync(join(agent, 'package.json'), '{"type":"module"}')
  const profile = join(root, 'home/profiles/vstest')
  mkdirSync(profile, { recursive: true })
  writeFileSync(join(profile, 'package.json'), '{}')
  writeFileSync(join(lib, 'bin.js'), `
    import { createServer } from 'node:http'
    import { once } from 'node:events'
    export async function runCli() {
      if (process.env.FIXTURE_MODE === 'early-exit') process.exit(17)
      const args = process.argv.slice(2)
      const value = key => args[args.indexOf(key) + 1]
      const server = createServer((_req, res) => res.end(JSON.stringify({ pid: process.pid, profile: value('--profile'), cwd: process.cwd() })))
      process.on('SIGTERM', () => server.close(() => process.exit(0)))
      server.listen(Number(value('--port')), value('--host'))
      await once(server, 'listening')
      if (process.env.FIXTURE_MODE !== 'no-ready') console.log('http://127.0.0.1:' + server.address().port + '/?token=fixture')
    }
  `)
  const run = (args = [], extra = {}) => exec(process.execPath, [command, '--agent-dir', agent, ...args], {
    cwd: root, env: { ...process.env, DSH_HOME: join(root, 'home'), MINO_VSTEST_PORT: '0', ...extra }, timeout: 20_000, windowsHide: true,
  })
  t.after(async () => {
    await run(['--stop'])
    rmSync(root, { recursive: true, force: true })
  })
  return { run, agent, profile }
}

const readyUrl = stdout => stdout.match(/\[ready\] (http:\/\/[^\s]+)/)?.[1]
const read = async url => {
  const response = await fetch(url, { signal: AbortSignal.timeout(2_000) })
  assert.equal(response.status, 200)
  return response.json()
}

test('starts, restarts, and stops a real isolated loopback service', async t => {
  const { run, agent } = fixture(t)
  const first = readyUrl((await run(['--no-build'])).stdout)
  const before = await read(first)
  assert.equal(before.profile, 'vstest')
  assert.equal(before.cwd, agent)
  const second = readyUrl((await run(['--no-build'])).stdout)
  const after = await read(second)
  assert.notEqual(after.pid, before.pid)
  if (first !== second) await assert.rejects(fetch(first))
  assert.match((await run(['--stop'])).stdout, /\[stopped\]/)
  await assert.rejects(fetch(second))
})

test('leaves an unrelated listener on the requested port running', async t => {
  const { run } = fixture(t)
  const unrelated = createServer((_req, res) => res.end('unrelated'))
  unrelated.listen(0, '127.0.0.1')
  await once(unrelated, 'listening')
  t.after(() => { unrelated.closeAllConnections(); unrelated.close() })
  const port = unrelated.address().port
  const endpoint = `http://127.0.0.1:${port}/`
  await assert.rejects(run(['--no-build', '--port', String(port)]), { stderr: /unmanaged listener/ })
  assert.match((await run(['--stop', '--port', String(port)])).stdout, /\[idle\]/)
  assert.equal(await (await fetch(endpoint)).text(), 'unrelated')
})

test('cleans up early exits and startup timeouts', async t => {
  const { run } = fixture(t)
  await assert.rejects(run(['--no-build'], { FIXTURE_MODE: 'early-exit' }), { stderr: /exited before readiness \(17\)/ })
  assert.match((await run(['--stop'])).stdout, /\[idle\]/)
  const probe = createServer()
  probe.listen(0, '127.0.0.1')
  await once(probe, 'listening')
  const port = probe.address().port
  await new Promise(resolve => probe.close(resolve))
  const options = ['--no-build', '--port', String(port)]
  await assert.rejects(run([...options, '--timeout-ms', '1000'], { FIXTURE_MODE: 'no-ready' }), { stderr: /startup timed out/ })
  await assert.rejects(fetch(`http://127.0.0.1:${port}/`))
  const url = readyUrl((await run(options)).stdout)
  try {
    assert.equal((await read(url)).profile, 'vstest')
  } finally {
    await run(['--stop', '--port', String(port)])
  }
})

test('rejects a profile linked to another checkout before replacing the owner', async t => {
  const { run, agent, profile } = fixture(t)
  const first = readyUrl((await run(['--no-build'])).stdout)
  const before = await read(first)
  writeFileSync(join(profile, 'package.json'), JSON.stringify({
    dependencies: { 'mino-brief': `link:${agent}` },
  }))
  await assert.rejects(run(['--no-build']), { stderr: /mino-brief links to another checkout/ })
  assert.equal((await read(first)).pid, before.pid)
})
