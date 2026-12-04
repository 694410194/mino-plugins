import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, posix } from 'node:path'

export const artifactDirectories = ['lib', 'dist', 'plugin', 'native-dist', 'client', 'runtime']

export function readPackages(root) {
  const packages = join(root, 'packages')
  return readdirSync(packages).sort().flatMap(directory => {
    const cwd = join(packages, directory)
    const manifest = join(cwd, 'package.json')
    return existsSync(manifest) ? [{ directory, cwd, manifest: JSON.parse(readFileSync(manifest, 'utf8')) }] : []
  })
}

export function identityErrors(manifest) {
  const errors = []
  const upstream = manifest.mino?.upstream
  if (upstream !== undefined && (typeof upstream !== 'string' || upstream.trim() === '')) {
    errors.push('mino.upstream must identify the upstream project')
  }
  if (typeof manifest.name !== 'string' || manifest.name.length === 0 || (upstream === undefined && !manifest.name.startsWith('mino-'))) {
    errors.push('own packages must have a mino- name, and third-party packages must have an upstream name')
  }
  if (manifest.dsh?.engines && Object.hasOwn(manifest.dsh.engines, 'dsh')) {
    errors.push('use top-level engines.dsh; dsh.engines.dsh is ignored by the host')
  }
  return errors
}

export function npmPack(cwd, { output } = {}) {
  const args = ['pack', '--ignore-scripts', '--json']
  if (output) args.push('--pack-destination', output)
  else args.push('--dry-run')
  return JSON.parse(npm(args, cwd))[0]
}

export function npm(args, cwd) {
  // The npm bundled with Windows Node is a JavaScript CLI, so no cmd.exe is needed.
  const options = { cwd, encoding: 'utf8', timeout: 180_000, windowsHide: true }
  const cli = join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js')
  return (process.platform === 'win32'
    ? execFileSync(process.execPath, [cli, ...args], options)
    : execFileSync('npm', args, options)).trim()
}

function exportTargets(value) {
  if (typeof value === 'string') return value.startsWith('./') ? [value] : []
  return value && typeof value === 'object' ? Object.values(value).flatMap(exportTargets) : []
}

export function packedEntryErrors(manifest, inventory) {
  const files = new Set(inventory.files.map(file => file.path))
  const targets = new Set([
    ...[manifest.main, manifest.module, manifest.types, manifest.typings, manifest.dsh?.bundle?.patch].filter(target => typeof target === 'string' && target !== ''),
    ...exportTargets(manifest.exports),
  ])
  const errors = []
  if (!files.has('package.json') || !files.has('cordis.patch.yml') ||
    ![...files].some(path => /^(LICENSE|LICENCE|COPYING)[^/]*$/i.test(path))) {
    errors.push('tarball must include package.json, cordis.patch.yml and a root license file')
  }
  for (const target of targets) {
    const path = posix.normalize(target)
    const [prefix, ...suffixes] = path.split('*').map(part => RegExp.escape(part))
    // Node substitutes the same subpath for every '*' in an export target.
    const pattern = suffixes.length ? new RegExp(`^${prefix}(.+)${suffixes.join('\\1')}$`) : undefined
    const found = pattern ? [...files].some(file => pattern.test(file)) : files.has(path)
    if (!found) errors.push(`declared entry ${target} is absent from the npm package`)
  }
  return errors
}

export function snapshotSource(snapshot, git) {
  const parents = git(['show', '-s', '--format=%P', snapshot]).trim().split(' ')
  if (parents.length !== 1 || !parents[0]) throw new Error('dist must be a single snapshot commit over its source')
  const [source] = parents
  const changes = git(['diff', '--no-renames', '--name-status', '-z', source, snapshot]).split('\0')
  for (let i = 0; i < changes.length - 1; i += 2) {
    const [status, path] = changes.slice(i, i + 2)
    const [root, directory, output, ...file] = path.split('/')
    if (status !== 'A' || root !== 'packages' || !directory || !artifactDirectories.includes(output) || file.length === 0) {
      throw new Error(`dist changes source path ${path} (Git status ${status})`)
    }
  }
  return source
}
