import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { npm } from '../scripts/plugin-artifacts.mjs'

const provenance = JSON.parse(readFileSync(new URL('./prebuilt-artifacts.json', import.meta.url), 'utf8'))

export function hasPrebuiltInput(directory) {
  return Object.hasOwn(provenance, directory)
}

export function restorePrebuiltPackages(packages, source, git, scratch) {
  const restored = new Set()
  for (const { directory, cwd, manifest } of packages) {
    const input = provenance[directory]
    if (!input) continue
    const pkg = `packages/${directory}`
    if (git(['rev-parse', `${source}:${pkg}/src`]) !== input.sourceTree) {
      throw new Error(`${directory} source changed; build it from source or verify and record replacement artifacts in eval/prebuilt-artifacts.json`)
    }
    const output = join(scratch, pkg)
    mkdirSync(output, { recursive: true })
    if (input.revision) {
      const archive = join(scratch, `${directory}.tar`)
      git(['archive', '--format=tar', `--output=${archive}`, input.revision, '--', `${pkg}/lib`])
      execFileSync('tar', ['-xf', archive, '-C', scratch, `${pkg}/lib`])
    } else {
      const [pack] = JSON.parse(npm(['pack', input.npm, '--ignore-scripts', '--prefer-offline', '--json', '--pack-destination', scratch], cwd))
      const archive = join(scratch, pack.filename)
      const integrity = `sha512-${createHash('sha512').update(readFileSync(archive)).digest('base64')}`
      if (integrity !== input.integrity) throw new Error(`${directory} npm artifact integrity differs from recorded provenance`)
      execFileSync('tar', ['-xf', archive, '-C', output, '--strip-components=1', 'package/lib'])
    }

    const client = join(output, 'lib/client.js')
    if (input.clientSource) copyFileSync(join(cwd, input.clientSource), client)
    if (input.previousClientId) {
      const code = readFileSync(client, 'utf8')
      const label = /(__ModuleLoader__\.load\(\{\s*id:\s*)(["'])([^"']+)\2/g
      const matches = [...code.matchAll(label)]
      if (matches.length !== 1 || matches[0][3] !== input.previousClientId) {
        throw new Error(`${directory} archived client loader ID changed`)
      }
      writeFileSync(client, code.replace(label, (_, prefix, quote) => `${prefix}${quote}${manifest.name}${quote}`))
    }
    restored.add(directory)
  }
  return restored
}
