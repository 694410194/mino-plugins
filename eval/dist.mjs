import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { artifactDirectories, readPackages, snapshotSource } from '../scripts/plugin-artifacts.mjs'
import { rebuildSnapshotPackages } from './rebuild-snapshot-packages.mjs'
import { restorePrebuiltPackages } from './restore-prebuilt-packages.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))

const git = (args, env = process.env) => execFileSync('git', args, { cwd: root, env, encoding: 'utf8' }).trim()
const source = git(['rev-parse', 'HEAD'])
if (git(['status', '--porcelain', '--untracked-files=normal'])) throw new Error('use a clean source checkout to generate dist')
execFileSync(process.execPath, [join(root, 'scripts/verify-all.mjs'), '--source-only'], { cwd: root, stdio: 'inherit' })

const packages = readPackages(root)
rebuildSnapshotPackages(packages)
if (git(['diff', '--name-only', source, '--', '.', ...artifactDirectories.map(dir => `:(exclude,glob)packages/*/${dir}/**`)])) {
  throw new Error('a plugin build changed tracked source files')
}

// Stage in an independent index so failed staging or packaging cannot advance dist.
const scratch = mkdtempSync(join(tmpdir(), 'mino-plugin-snapshot-'))
const candidate = join(scratch, 'snapshot')
const env = { ...process.env, GIT_INDEX_FILE: join(scratch, 'index') }
try {
  git(['read-tree', source], env)
  const restored = restorePrebuiltPackages(packages, source, git, scratch)
  for (const { directory, cwd } of packages) {
    for (const output of artifactDirectories) {
      const path = `packages/${directory}/${output}`
      if (output === 'lib' && restored.has(directory)) {
        git([`--work-tree=${scratch}`, 'add', '--force', '--', path], env)
      } else if (existsSync(join(cwd, output))) {
        git(['add', '--force', '--', path], env)
      }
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
