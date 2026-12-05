import type { IncomingMessage, ServerResponse, RequestListener } from 'node:http'
import getRawBody from 'raw-body'

export function json(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(JSON.stringify(body))
}

export function jsonError(res: ServerResponse, error: unknown): void {
  const code = (error as { statusCode?: unknown } | null)?.statusCode
  const status = code === 400 || code === 413 || code === 415 ? code : 500
  json(res, status, { ok: false, error: error instanceof Error ? error.message : String(error) })
}

export async function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const text = await getRawBody(req, { encoding: 'utf8', limit: '64kb', length: req.headers['content-length'] })
  try {
    const value: unknown = JSON.parse(text)
    if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new Error('Expected JSON object')
    return value as Record<string, unknown>
  } catch (cause) {
    throw Object.assign(new Error('Invalid JSON object', { cause }), { statusCode: 400 })
  }
}

export function jsonRoute(method: 'GET' | 'POST', handler: RequestListener): RequestListener {
  return async (req, res) => {
    if (req.method !== method) {
      res.setHeader('allow', method)
      json(res, 405, { ok: false, error: 'Method not allowed' })
      return
    }
    await handler(req, res)
  }
}
