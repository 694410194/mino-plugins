#!/usr/bin/env node
import { execSync, fork } from 'node:child_process'
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { once } from 'node:events'
import { closeSync, mkdirSync, mkdtempSync, openSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { createServer, request } from 'node:http'
import { createServer as createTcpServer } from 'node:net'
import { homedir, tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { readPackages } from './plugin-artifacts.mjs'

const script = fileURLToPath(import.meta.url)
const root = realpathSync(join(dirname(script), '..'))
const defaultTargets = ['lore', 'brief', 'call', 'voice-notes', 'meeting-detect', 'image', 'market']
const host = '127.0.0.1'
const shutdownMs = 12_000

function readOwnerKey(path) {
  try {
    writeFileSync(path, randomBytes(32).toString('hex'), { flag: 'wx', mode: 0o600 })
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
  }
  const key = readFileSync(path, 'utf8')
  if (!/^[a-f\d]{64}$/.test(key)) throw new Error(`invalid ownership key: ${path}`)
  return key
}

function context(values) {
  const agent = realpathSync(values['agent-dir'] ?? process.env.MINO_AGENT_DIR ?? join(root, '..', 'mino-agent'))
  const home = resolve(process.env.DSH_HOME || join(homedir(), '.mino'))
  const port = Number(values.port ?? process.env.MINO_VSTEST_PORT ?? 0)
  const timeout = Number(values['timeout-ms'] ?? 30_000)
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('--port must be 0–65535')
  if (!Number.isInteger(timeout) || timeout < 1 || timeout > 120_000) throw new Error('--timeout-ms must be 1–120000')
  const id = createHash('sha256').update(JSON.stringify([root, agent, home, port])).digest('hex').slice(0, 24)
  const state = join(home, 'vstest-managed')
  mkdirSync(state, { recursive: true, mode: 0o700 })
  const keyPath = join(state, `${id}.key`)
  const socket = process.platform === 'win32' ? `\\\\.\\pipe\\mino-vstest-${id}`
    : process.platform === 'linux' ? `\0mino-vstest-${id}` : join(tmpdir(), `mv-${id}.sock`)
  return { agent, home, port, timeout, state, keyPath, socket, entry: join(agent, 'apps/cli/lib/bin.js') }
}

function control(cfg, method, { stopping = false } = {}) {
  return new Promise((resolve, reject) => {
    const req = request({
      socketPath: cfg.socket, method, path: '/vstest',
      headers: { authorization: `Bearer ${readOwnerKey(cfg.keyPath)}`, connection: 'close' },
    }, res => {
      res.resume()
      res.once('end', () => resolve(res.statusCode))
      res.once('error', reject)
    })
    req.setTimeout(1_500, () => req.destroy(new Error('vstest owner control request timed out')))
    req.once('error', error => {
      if (['ENOENT', 'ECONNREFUSED'].includes(error.code)) resolve(null)
      else if (stopping && ['ECONNRESET', 'EPIPE'].includes(error.code)) resolve(204)
      else reject(error)
    })
    req.end()
  })
}

async function stopManaged(cfg) {
  const status = await control(cfg, 'POST')
  if (status === null) return false
  if (status !== 202) throw new Error('listener did not authenticate as this vstest owner')
  const deadline = Date.now() + shutdownMs
  while (Date.now() < deadline) {
    if (await control(cfg, 'GET', { stopping: true }) === null) return true
    await delay(100)
  }
  throw new Error('managed vstest did not release its control endpoint')
}

async function assertFree(port) {
  const probe = createTcpServer()
  try {
    probe.listen({ host, port, exclusive: true })
    await once(probe, 'listening')
  } catch (error) {
    if (error.code === 'EADDRINUSE') throw new Error(`${host}:${port} is occupied by an unmanaged listener; use --port for an independent instance`, { cause: error })
    throw error
  }
  await new Promise((resolve, reject) => probe.close(error => error ? reject(error) : resolve()))
}

async function daemon(cfg) {
  const expected = Buffer.from(`Bearer ${readOwnerKey(cfg.keyPath)}`)
  let stopping = false
  let retained = false
  const shutdown = () => {
    if (stopping) return
    stopping = true
    delay(shutdownMs - 2_000, undefined, { ref: false }).then(() => process.exit(1))
    // Node signals are abrupt on Windows. Call DSH's existing shutdown
    // hook inside the owning process so profile disposal can run first.
    if (!process.emit('SIGTERM')) process.exit(0)
  }
  process.on('message', message => { if (message === 'retain') retained = true })
  process.once('disconnect', () => { if (!retained) shutdown() })
  const owner = createServer((req, res) => {
    const actual = Buffer.from(req.headers.authorization ?? '')
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
      res.writeHead(403).end()
      return
    }
    if (req.url !== '/vstest' || !['GET', 'POST'].includes(req.method)) {
      res.writeHead(404).end()
      return
    }
    if (req.method === 'GET') { res.writeHead(204).end(); return }
    req.socket.once('close', shutdown)
    res.writeHead(202, { connection: 'close' }).end()
  })
  owner.listen({ path: cfg.socket, exclusive: true })
  await once(owner, 'listening')
  process.argv = [process.execPath, cfg.entry, '--profile', 'vstest', '--host', host, '--port', String(cfg.port), '--no-open']
  await (await import(pathToFileURL(cfg.entry).href)).runCli()
  if (!process.listenerCount('SIGTERM')) throw new Error('vstest profile exited without a running web app')
}

async function startManaged(cfg) {
  const log = join(mkdtempSync(join(cfg.state, 'run-')), 'vstest.log')
  const descriptor = openSync(log, 'wx', 0o600)
  let child
  try {
    child = fork(script, ['--daemon', JSON.stringify(cfg)], {
      cwd: cfg.agent, env: { ...process.env, DSH_HOME: cfg.home },
      detached: true, windowsHide: true, stdio: ['ignore', descriptor, descriptor, 'ipc'],
    })
  } finally {
    closeSync(descriptor)
  }

  let ended
  const exit = new Promise(resolve => {
    child.once('error', error => { ended = error.message; resolve() })
    child.once('exit', (code, signal) => { ended = String(signal ?? code); resolve() })
  })
  const interrupted = new AbortController()
  const onInterrupt = () => interrupted.abort(new Error('vstest start interrupted'))
  process.once('SIGINT', onInterrupt)
  process.once('SIGTERM', onInterrupt)
  try {
    const deadline = Date.now() + cfg.timeout
    const portPattern = cfg.port === 0 ? '[0-9]+' : String(cfg.port)
    const pattern = new RegExp(`http://127\\.0\\.0\\.1:${portPattern}/\\?token=[\\w-]+`)
    while (!ended && Date.now() < deadline) {
      const url = readFileSync(log, 'utf8').match(pattern)?.[0]
      if (url) {
        await new Promise((resolve, reject) => child.send('retain', error => error ? reject(error) : resolve()))
        child.disconnect()
        child.unref()
        console.log(`[ready] ${url}\n[log]   ${log}`)
        return
      }
      await delay(100, undefined, { signal: interrupted.signal })
    }
    throw new Error(ended ? `vstest exited before readiness (${ended}); log: ${log}` : `vstest startup timed out; log: ${log}`)
  } catch (error) {
    if (!ended) {
      if (child.connected) child.disconnect()
      await Promise.race([exit, delay(2_000, undefined, { ref: false })])
      if (!ended) {
        child.kill()
        await Promise.race([exit, delay(2_000, undefined, { ref: false })])
      }
      if (!ended) throw new AggregateError([error, new Error('owned vstest child did not stop')], 'vstest startup and cleanup failed')
    }
    throw error
  } finally {
    process.removeListener('SIGINT', onInterrupt)
    process.removeListener('SIGTERM', onInterrupt)
  }
}

function verifyProfileLinks(cfg) {
  const profile = join(cfg.home, 'profiles', 'vstest')
  const dependencies = JSON.parse(readFileSync(join(profile, 'package.json'), 'utf8')).dependencies ?? {}
  for (const { cwd, manifest } of readPackages(root)) {
    const spec = dependencies[manifest.name]
    if (typeof spec !== 'string' || !spec.startsWith('link:')) continue
    if (realpathSync(resolve(profile, spec.slice('link:'.length))) !== realpathSync(cwd)) {
      throw new Error(`vstest profile ${manifest.name} links to another checkout; use the DSH_HOME configured for ${root}`)
    }
  }
}

async function main() {
  const { values, positionals } = parseArgs({
    options: {
      'no-build': { type: 'boolean' }, 'stop': { type: 'boolean' },
      'agent-dir': { type: 'string' }, port: { type: 'string' }, 'timeout-ms': { type: 'string' },
    },
    allowPositionals: true,
  })
  const cfg = context(values)
  if (values.stop) {
    if (positionals.length) throw new Error('--stop does not take package names')
    console.log(await stopManaged(cfg) ? '[stopped] owned vstest' : '[idle] no managed vstest')
    return
  }
  readFileSync(cfg.entry, 'utf8')
  verifyProfileLinks(cfg)
  if (!values['no-build']) {
    const targets = positionals.length ? positionals : defaultTargets
    for (const name of targets) {
      if (!/^[a-z\d][a-z\d-]*$/.test(name)) throw new Error(`invalid package name: ${name}`)
      const cwd = join(root, 'packages', name)
      if (!JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8')).scripts?.build) throw new Error(`no build script for ${name}`)
      console.log(`[build] ${name}`)
      execSync('pnpm run build', { cwd, stdio: 'inherit' })
    }
  }
  await stopManaged(cfg)
  if (cfg.port !== 0) await assertFree(cfg.port)
  await startManaged(cfg)
}

try {
  if (process.argv[2] === '--daemon' && process.send) await daemon(JSON.parse(process.argv[3]))
  else await main()
} catch (error) {
  console.error(error.message)
  process.exit(1)
}
