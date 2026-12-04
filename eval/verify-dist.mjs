/** Rebuild source plugins in place and report artifact drift. Run from a dist checkout. */
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { artifactDirectories, readPackages, snapshotSource } from '../scripts/plugin-artifacts.mjs'
import { rebuildSnapshotPackages } from './rebuild-snapshot-packages.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const git = args => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
snapshotSource('HEAD', git)
rebuildSnapshotPackages(readPackages(root))

const outputPaths = artifactDirectories.map(dir => `:(glob)packages/*/${dir}/**`)
const drift = git(['status', '--porcelain', '--', ...outputPaths])
if (drift) {
  console.error(`Rebuilt artifacts differ from the snapshot:\n${drift}`)
  process.exitCode = 1
} else {
  console.log('Tracked build outputs match the snapshot')
}
