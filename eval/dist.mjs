import { execFileSync, execSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { artifactDirectories, readPackages, snapshotSource } from '../scripts/plugin-artifacts.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))

// These distribution packages retain a build script but ship prebuilt output.
const prebuilt = new Set([
  'chat-import', 'damage-pulse', 'knowledge-studio', 'notes', 'open-sea',
  'ops', 'rewind', 'safety-net', 'skill-explorer', 'skillhub', 'skin-market',
])

const git = (args, env = process.env) => execFileSync('git', args, { cwd: root, env, encoding: 'utf8' }).trim()
const source = git(['rev-parse', 'HEAD'])
if (git(['status', '--porcelain', '--untracked-files=normal'])) throw new Error('use a clean source checkout to generate dist')
execFileSync(process.execPath, [join(root, 'scripts/verify-all.mjs'), '--source-only'], { cwd: root, stdio: 'inherit' })

const packages = readPackages(root)
for (const { directory, cwd, manifest } of packages) {
  if (!manifest.scripts?.build) continue
  const hasSource = ['src', 'plugin-src'].some(path => existsSync(join(cwd, path)))
  if (!hasSource && !prebuilt.has(directory)) throw new Error(`build source missing for ${directory}; identify its checked prebuilt artifact before snapshotting`)
  if (hasSource) {
    console.log(`Build ${directory}`)
    execSync('pnpm run build', { cwd, stdio: 'inherit', timeout: 300_000, windowsHide: true })
  } else {
    console.log(`Verify prebuilt ${directory}`)
  }
}
if (git(['diff', '--name-only', source, '--', '.', ...artifactDirectories.map(dir => `:(exclude,glob)packages/*/${dir}/**`)])) {
  throw new Error('a plugin build changed tracked source files')
}

// Stage in an independent index so failed staging or packaging cannot advance dist.
const scratch = mkdtempSync(join(tmpdir(), 'mino-plugin-snapshot-'))
const candidate = join(scratch, 'snapshot')
const env = { ...process.env, GIT_INDEX_FILE: join(scratch, 'index') }
try {
  git(['read-tree', source], env)
  for (const { directory, cwd } of packages) {
    for (const output of artifactDirectories) {
      if (existsSync(join(cwd, output))) git(['add', '--force', '--', `packages/${directory}/${output}`], env)
    }
  }
  const tree = git(['write-tree'], env)
  const previous = git(['for-each-ref', '--format=%(objectname)', 'refs/heads/dist'])
  const snapshot = git(['commit-tree', tree, '-p', source, '-m', `dist snapshot of ${source}`])
  snapshotSource(snapshot, git)
  git(['worktree', 'add', '--detach', candidate, snapshot])
  try {
    execFileSync(process.execPath, [join(candidate, 'scripts/verify-all.mjs'), '--out', join(scratch, 'tarballs')], { cwd: candidate, stdio: 'inherit' })
  } finally {
    git(['worktree', 'remove', candidate])
  }
  git(['update-ref', 'refs/heads/dist', snapshot, previous || '0'.repeat(source.length)])
  console.log(`Verified dist ${snapshot} for source ${source}`)
} finally {
  rmSync(scratch, { recursive: true, force: true })
}
