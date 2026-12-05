// Canonical host API loader. Generate packaged copies with scripts/sync-hostdeps.mjs.
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

function resolverOrigins(name) {
  const origins = []
  // An explicit development host and the current Electron installation own these APIs.
  if (process.env.DSH_HOST_MODULES) origins.push(join(process.env.DSH_HOST_MODULES, name, 'package.json'))
  if (process.resourcesPath) origins.push(join(process.resourcesPath, 'app.asar', 'dsh', 'node_modules', '@deepseek-ai', name, 'package.json'))
  if (process.argv[1]) origins.push(resolve(process.argv[1]))
  origins.push(import.meta.url)
  return [...new Set(origins)]
}

async function loadLibrary(name, notes) {
  const failures = []
  for (const origin of resolverOrigins(name)) {
    try {
      const entry = createRequire(origin).resolve(`@deepseek-ai/${name}`)
      const module = await import(pathToFileURL(entry).href)
      notes.push(`${name}: ${entry}`)
      return module
    } catch (error) { failures.push(error) }
  }
  throw new AggregateError(failures, `Host API @deepseek-ai/${name} is unavailable`)
}

export async function loadHostDeps() {
  const notes = []
  const tools = await loadLibrary('dsh-tools', notes)
  if (typeof tools.defineTool !== 'function') throw new Error('Required host API @deepseek-ai/dsh-tools.defineTool is unavailable')
  let z = null
  try {
    const schema = await loadLibrary('schemastery', notes)
    z = schema.default ?? schema
  } catch (error) { notes.push(error.message) }
  return { z, defineTool: tools.defineTool, notes }
}
