/**
 * mino-connectors 客户端数据面：全部走本插件 Host 路由。
 * 市场条目与 bundle 事实的类型直通官方 `/types` 导出——本包不重述官方字段。
 */
import type { ConnectorStatus, CatalogMarket, CatalogBundles } from '../contracts.ts'
export type { ConnectorStatus, CatalogMarket, CatalogBundles } from '../contracts.ts'

export async function fetchStatus(): Promise<Record<string, ConnectorStatus>> {
  const res = await fetch('/mino-connectors/api/status', { cache: 'no-store' })
  if (!res.ok) throw new Error(`${res.status}`)
  const body = await res.json() as { ok: boolean; probes: Record<string, ConnectorStatus> }
  return body.probes
}

export async function postCheck(name: string): Promise<{ ok: boolean; detail?: string; at: string } | null> {
  const res = await fetch('/mino-connectors/api/check', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name }),
  })
  if (!res.ok) throw new Error(`${res.status}`)
  const body = await res.json() as { ok: boolean; check: { ok: boolean; detail?: string; at: string } | null }
  return body.check
}

export async function postCheckAll(): Promise<Record<string, ConnectorStatus>> {
  const res = await fetch('/mino-connectors/api/check', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ all: true }),
  })
  if (!res.ok) throw new Error(`${res.status}`)
  const body = await res.json() as { ok: boolean; probes: Record<string, ConnectorStatus> }
  return body.probes
}

export interface CatalogPayload {
  ok: boolean
  market: CatalogMarket
  bundles: CatalogBundles
}

export async function fetchCatalog(): Promise<CatalogPayload> {
  const res = await fetch('/mino-connectors/api/catalog', { cache: 'no-store' })
  if (!res.ok) throw new Error(`${res.status}`)
  return await res.json() as CatalogPayload
}

export interface InstallResult {
  ok: boolean
  application?: string
  version?: string
  error?: string
  /** 被 pnpm 拦下的构建脚本名——回填 approvedBuilds 重试即官方批准流。 */
  pendingBuilds?: string[]
  approvedBuilds?: string[]
}

export async function postInstall(name: string, approvedBuilds?: readonly string[]): Promise<InstallResult> {
  const res = await fetch('/mino-connectors/api/install', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name, ...(approvedBuilds === undefined ? {} : { approvedBuilds }) }),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null) as { error?: string } | null
    return { ok: false, error: body?.error ?? `${res.status}` }
  }
  return await res.json() as InstallResult
}

/** pluginNavigation 缝（ui-plugin-manager 提供；缺席=没装插件管理器，跳按钮降级隐藏）。 */
export interface PluginNavigationFace {
  openBundle(packageName: string): void
  openList(): void
}
