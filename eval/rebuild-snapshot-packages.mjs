import { execSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { hasPrebuiltInput } from './restore-prebuilt-packages.mjs'

// Retained upstream snapshots with build scripts whose inputs were not vendored.
const prebuilt = new Set([
  'chat-import', 'damage-pulse', 'knowledge-studio', 'notes', 'open-sea',
  'ops', 'rewind', 'safety-net', 'skill-explorer', 'skillhub', 'skin-market',
])

export function rebuildSnapshotPackages(packages) {
  for (const { directory, cwd, manifest } of packages) {
    if (!manifest.scripts?.build) continue
    if (prebuilt.has(directory) || hasPrebuiltInput(directory)) {
      console.log(`Verify prebuilt ${directory}`)
      continue
    }
    if (!['src', 'plugin-src'].some(path => existsSync(join(cwd, path)))) {
      throw new Error(`build source missing for ${directory}; identify its checked prebuilt artifact before snapshotting`)
    }
    console.log(`Build ${directory}`)
    execSync('pnpm run build', { cwd, stdio: 'inherit', timeout: 300_000, windowsHide: true })
  }
}
