/** Build and verify a dist snapshot without consuming local generated files. */
import { execFileSync, execSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { artifactDirectories, readPackages, snapshotSource } from '../scripts/plugin-artifacts.mjs'
import { rebuildSnapshotPackages } from './rebuild-snapshot-packages.mjs'
import { restorePrebuiltPackages } from './restore-prebuilt-packages.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const git = (args, env = process.env, cwd = root) => execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim()
const source = git(['rev-parse', 'HEAD'])
if (git(['status', '--porcelain', '--untracked-files=normal'])) throw new Error('use a clean source checkout to generate dist')

const scratch = mkdtempSync(join(tmpdir(), 'mino-plugin-snapshot-'))
const build = join(scratch, 'source')
const candidate = join(scratch, 'snapshot')
const env = { ...process.env, GIT_INDEX_FILE: join(scratch, 'index') }

function withWorktree(directory, commit, run) {
  git(['worktree', 'add', '--detach', directory, commit])
  try {
    run()
  } finally {
    git(['worktree', 'remove', '--force', directory])
  }
}

try {
  let tree
  withWorktree(build, source, () => {
    execFileSync(process.execPath, [join(build, 'scripts/verify-all.mjs'), '--source-only'], { cwd: build, stdio: 'inherit' })
    execSync('pnpm install --frozen-lockfile --ignore-scripts', { cwd: build, stdio: 'inherit', timeout: 300_000 })
    const packages = readPackages(build)
    rebuildSnapshotPackages(packages)
    const changedInputs = git(['diff', '--no-renames', '--name-only', '-z', source, '--'], process.env, build).split('\0').filter(Boolean)
    if (changedInputs.length) throw new Error(`a plugin build changed tracked source files: ${changedInputs.join(', ')}`)

    // Stage in an independent index so failed staging or packaging cannot advance dist.
    git(['read-tree', source], env)
    const restored = restorePrebuiltPackages(packages, source, git, scratch)
    for (const { directory, cwd } of packages) {
      for (const output of artifactDirectories) {
        const path = `packages/${directory}/${output}`
        if (output === 'lib' && restored.has(directory)) {
          git([`--work-tree=${scratch}`, 'add', '--force', '--', path], env)
        } else if (existsSync(join(cwd, output))) {
          git([`--work-tree=${build}`, 'add', '--force', '--', path], env)
        }
      }
    }
    tree = git(['write-tree'], env)
  })

  const previous = git(['for-each-ref', '--format=%(objectname)', 'refs/heads/dist'])
  const snapshot = git(['commit-tree', tree, '-p', source, '-m', `dist snapshot of ${source}`])
  snapshotSource(snapshot, git)
  withWorktree(candidate, snapshot, () => {
    execFileSync(process.execPath, [join(candidate, 'scripts/verify-all.mjs'), '--out', join(scratch, 'tarballs')], { cwd: candidate, stdio: 'inherit' })
  })
  git(['update-ref', 'refs/heads/dist', snapshot, previous || '0'.repeat(source.length)])
  console.log(`Verified dist ${snapshot} for source ${source}`)
} finally {
  rmSync(scratch, { recursive: true, force: true })
}
