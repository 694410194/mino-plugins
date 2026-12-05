import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

export function syncHostDeps({ check = false, directory = root } = {}) {
  const template = readFileSync(join(directory, 'templates/hostdeps.mjs'), 'utf8').replaceAll('\r\n', '\n')
  const drift = []
  for (const entry of readdirSync(join(directory, 'packages'), { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    for (const nested of [false, true]) {
      const path = join(directory, 'packages', entry.name, ...(nested ? ['lib'] : []), 'hostdeps.mjs')
      if (!existsSync(path)) continue
      const expected = template
      if (readFileSync(path, 'utf8').replaceAll('\r\n', '\n') === expected) continue
      drift.push(path)
      if (!check) writeFileSync(path, expected)
    }
  }
  if (check && drift.length) throw new Error(`Host API loaders differ from the canonical template: ${drift.join(', ')}`)
  return drift
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  if (args.some(arg => arg !== '--check')) throw new Error('Usage: node scripts/sync-hostdeps.mjs [--check]')
  const changed = syncHostDeps({ check: args.includes('--check') })
  console.log(`host API loaders: ${args.includes('--check') ? 'verified' : `updated ${changed.length}`}`)
}
