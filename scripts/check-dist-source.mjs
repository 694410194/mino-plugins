import { execFileSync } from 'node:child_process'
import { snapshotSource } from './plugin-artifacts.mjs'

const args = process.argv.slice(2)
if (args.length > 2 || args.some(arg => arg.startsWith('-'))) {
  throw new Error('usage: node scripts/check-dist-source.mjs [snapshot [expected-source]]')
}
const git = args => execFileSync('git', args, { encoding: 'utf8' })
const snapshot = git(['rev-parse', '--verify', (args[0] ?? 'HEAD') + '^{commit}']).trim()
const source = snapshotSource(snapshot, git)
if (args[1] && git(['rev-parse', '--verify', args[1] + '^{commit}']).trim() !== source) {
  throw new Error(`dist ${snapshot} was built from ${source}; expected ${args[1]}`)
}
console.log(source)
