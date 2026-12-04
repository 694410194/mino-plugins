/** Publish checked plugin packages from the dist commit for this source. */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { fileURLToPath } from 'node:url'
import { identityErrors, npmPack, npm, packedEntryErrors, readPackages, snapshotSource } from '../scripts/plugin-artifacts.mjs'

const ROOT = fileURLToPath(new URL('../', import.meta.url))
const REGISTRY = 'https://registry.npmjs.org'
const { values } = parseArgs({ options: { 'dry-run': { type: 'boolean' }, only: { type: 'string' } } })
const dryRun = values['dry-run']
const only = values.only?.split(',')
if (only?.some(name => !name)) throw new Error('--only requires comma-separated package names or directories')
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const git = args => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim()
const source = git(['rev-parse', 'HEAD'])
const snapshot = git(['rev-parse', '--verify', 'refs/heads/dist^{commit}'])
const actualSource = snapshotSource(snapshot, git)
if (actualSource !== source) throw new Error(`dist ${snapshot} was built from ${actualSource}; expected ${source}`)

const scratch = mkdtempSync(join(tmpdir(), 'mino-plugin-publish-'))
const worktree = join(scratch, 'snapshot')
try {
  git(['worktree', 'add', '--detach', worktree, snapshot])
  try {
    await publish(worktree)
  } finally {
    git(['worktree', 'remove', worktree])
  }
} finally {
  rmSync(scratch, { recursive: true, force: true })
}

async function publish(worktree) {
  const packages = readPackages(worktree).filter(({ directory, manifest }) =>
    manifest.private !== true && !manifest.mino?.upstream &&
    (!only || only.includes(manifest.name) || only.includes(directory)))
  if (packages.length === 0) throw new Error('no distributable packages matched')
  for (const { cwd, manifest } of packages) {
    const errors = [...identityErrors(manifest), ...packedEntryErrors(manifest, npmPack(cwd))]
    if (errors.length > 0) throw new Error(`${manifest.name}: ${errors.join('; ')}`)
  }
  console.log(`${packages.length} distributable package(s)${dryRun ? ' (dry-run)' : ''}`)
  if (!dryRun) npm(['whoami', '--registry', REGISTRY], worktree)
  const ok = [], fail = [], skip = []
  for (const { cwd, manifest: m } of packages) {
    if (dryRun) { console.log(`WOULD ${m.name}@${m.version}`); continue }
    try {
      const view = npm(['view', `${m.name}@${m.version}`, 'version', '--registry', REGISTRY], cwd)
      if (view === m.version) { skip.push(m.name); process.stdout.write(`SKIP ${m.name}@${m.version}\n`); continue }
    } catch { /* not published yet */ }
    let done = false, lastErr = ''
    for (let attempt = 0; attempt < 3 && !done; attempt++) {
      try {
        npm(['publish', '--registry', REGISTRY, '--access', 'public', '--ignore-scripts', '--tag', 'latest'], cwd)
        ok.push(`${m.name}@${m.version}`); done = true
        process.stdout.write(`OK ${m.name}@${m.version}\n`)
      } catch (e) {
        lastErr = String(e.stderr || e.message)
        if (/E429|rate limit/i.test(lastErr)) {
          if (attempt === 2) {
            // account-scoped quota: further packages will 429 too — bail out,
            // the next scheduled run picks up where this one stopped.
            console.log(`429 quota exhausted at ${m.name} — stopping run, retry later`)
            writeFileSync(join(ROOT, 'eval/.publish-result.json'), JSON.stringify({ ok, fail: [...fail, `${m.name}: quota`], skip }, null, 2))
            process.exitCode = 1
            return
          }
          const wait = 300_000 * (attempt + 1)
          process.stdout.write(`429 ${m.name} wait ${wait / 1000}s\n`)
          await sleep(wait)
        } else break
      }
    }
    if (!done) {
      const msg = lastErr.split('\n').filter(l => /error|E4|E5|EPERM/i.test(l)).slice(0, 3).join(' | ')
      fail.push(`${m.name}: ${msg.slice(0, 200)}`)
      process.stdout.write(`FAIL ${m.name} ${msg.slice(0, 160)}\n`)
    }
    await sleep(60_000) // new-account publish quota ≈ ~10 PUTs per window
  }
  writeFileSync(join(ROOT, 'eval/.publish-result.json'), JSON.stringify({ ok, fail, skip }, null, 2))
  console.log(`\nDONE ok=${ok.length} fail=${fail.length} skip=${skip.length} (eval/.publish-result.json)`)
  if (fail.length) { console.log(fail.join('\n')); process.exitCode = 1 }
}
