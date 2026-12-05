/**
 * mino-connectors Host 半：连接器状态缝 + 「连接器」设置页的数据路由。
 *
 * - `ctx.provide('mino-connectors')`：连接器插件自报状态的注册表——
 *   各 conn-* 插件 `ctx.get('mino-connectors')?.register(包名, probe)`，
 *   probe 两个钩子全可选：`configured()`（配置齐没齐，便宜调用）与
 *   `check()`（实测连通一次，真请求）。没注册的卡只显示安装/启用态。
 * - 路由：`GET /mino-connectors/api/status` 全量状态（configured 实时算、
 *   check 读缓存）；`POST /mino-connectors/api/check` 实测一个或全部。
 */
import type { Context } from '@deepseek-ai/cordis'
import type { BundleInfo, ChangeResult, InstallBundleOptions } from '@deepseek-ai/dsh-plugin-manager/types'
import type { MarketIndexSummary, MarketListingEntry, MarketQuery, MarketSearchResult } from '@deepseek-ai/dsh-plugin-market/types'
import type { ConnectorStatus, CatalogMarket, CatalogBundles } from './contracts.ts'
export type { ConnectorStatus } from './contracts.ts'
import { GROUP_OF_CATEGORY } from './catalog.ts'
import type { RequestListener } from 'node:http'
import { json, jsonError, jsonRoute, readBody } from './http.ts'

export const name = 'mino-connectors'

/** 连接器自报的探针：两个钩子都可选，全缺省的卡只出安装态。 */
export interface ConnectorProbe {
  /** 配置齐没齐（凭据/数据文件/引擎）。必须便宜——每次 status 全量调用。 */
  configured?: () => boolean | Promise<boolean>
  /** 实测连通一次（真请求/真探测）。ok=false 时 detail 给一句白话原因。 */
  check?: () => Promise<{ ok: boolean; detail?: string }>
}

interface CheckRecord { ok: boolean; detail?: string; at: string; checking: boolean }
interface ProbeEntry { probe: ConnectorProbe; check?: CheckRecord; pending?: Promise<ConnectorStatus['check']> }

interface WebServerFace {
  register(route: { kind: 'exact'; path: string; auth: 'required'; handler: RequestListener }): () => void
}

/**
 * 官方 cordis 服务面：pluginMarket/pluginManager 是宿主 Service 实例（TypertRemoteService
 * 子类，同名 @Remote 方法直接可调用，抛 RemoteError 而非回 RemoteResult 包络）——
 * plugin-market 自身就是 `inject = ['pluginManager']` 这样消费的。这里只声明用到的方法，
 * payload 类型全部走官方 `/types` 导入，本包不重述任何字段。
 */
interface PluginMarketFace {
  listIndexes(): MarketIndexSummary[]
  search(url: string, query: MarketQuery): Promise<MarketSearchResult>
  entry(url: string, name: string): Promise<MarketListingEntry | undefined>
}

interface PluginManagerFace {
  listBundles(): Promise<BundleInfo[]>
  installBundle(spec: string, options?: InstallBundleOptions): Promise<ChangeResult>
}


const CATEGORIES = Object.keys(GROUP_OF_CATEGORY)
const SEARCH_LIMIT = 100

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

/** 第一个可用的索引 URL：无错误记录的优先，其次列表头一个。 */
function firstIndexUrl(indexes: MarketIndexSummary[]): string | undefined {
  return (indexes.filter(index => index.error === undefined)[0] ?? indexes[0])?.url
}

export function apply(ctx: Context): void {
  const probes = new Map<string, ProbeEntry>()

  /** 同时读取已注册探针；读取失败保留未知状态。 */
  async function snapshot(): Promise<Record<string, ConnectorStatus>> {
    const entries = await Promise.all([...probes.entries()].map(async ([key, entry]) => {
      const { probe } = entry
      let configured: boolean | null = null
      if (probe.configured !== undefined) {
        try { configured = await probe.configured() } catch { configured = null }
      }
      const cached = entry.check
      const row: ConnectorStatus = {
        reported: true,
        configured,
        check: cached === undefined ? null : { ok: cached.ok, ...(cached.detail === undefined ? {} : { detail: cached.detail }), at: cached.at },
        checking: cached?.checking === true,
      }
      return [key, row] as const
    }))
    return Object.fromEntries(entries)
  }

  /** 同一注册实例合并在途检查；卸载后的回执只归原实例。 */
  function runCheck(key: string): Promise<ConnectorStatus['check']> {
    const entry = probes.get(key)
    if (entry?.probe.check === undefined) return Promise.resolve(null)
    if (entry.pending) return entry.pending
    const check = entry.probe.check
    entry.check = { ok: false, at: new Date().toISOString(), checking: true }
    entry.pending = (async () => {
      let outcome: { ok: boolean; detail?: string }
      try { outcome = await check() }
      catch (error) { outcome = { ok: false, detail: messageOf(error) } }
      const record: CheckRecord = { ...outcome, at: new Date().toISOString(), checking: false }
      entry.check = record
      return { ok: record.ok, ...(record.detail === undefined ? {} : { detail: record.detail }), at: record.at }
    })().finally(() => { delete entry.pending })
    return entry.pending
  }

  // 连接器状态缝：各 conn-* 插件 register(包名, probe)，探针归注册方所有。
  ;(ctx as Context & { provide(n: string, svc: unknown): void }).provide('mino-connectors', {
    register(key: string, probe: ConnectorProbe): () => void {
      const entry: ProbeEntry = { probe }
      probes.set(key, entry)
      return () => { if (probes.get(key) === entry) probes.delete(key) }
    },
    /** 已注册包名清单（调试用）。 */
    list(): string[] { return [...probes.keys()] },
  })

  // webServer 是可选宿主服务：ctx.inject 等它上线再挂路由（激活顺序无关），
  // 无 web 宿主的组合里状态缝照常工作，只是没有 HTTP 面。
  ctx.inject(['webServer'], (webCtx) => {
    const webServer = webCtx.get('webServer') as WebServerFace | undefined
    if (webServer === undefined) return
    const route = (path: string, method: 'GET' | 'POST', handler: RequestListener) => {
      webCtx.effect(() => webServer.register({ kind: 'exact', path, auth: 'required', handler: jsonRoute(method, handler) }))
    }

    route('/mino-connectors/api/status', 'GET', async (_req, res) => {
      try {
        json(res, 200, { ok: true, probes: await snapshot() })
      } catch (error) {
        jsonError(res, error)
      }
    })

    // 目录+安装态聚合：市场条目/bundle 事实原样转运（官方 payload 类型直通），
    // 缺席/失败分源报 status，客户端按 source 各自降级。
    route('/mino-connectors/api/catalog', 'GET', async (_req, res) => {
      try {
        const market = ctx.get('pluginMarket') as PluginMarketFace | undefined
        const manager = ctx.get('pluginManager') as PluginManagerFace | undefined

        const bundles: CatalogBundles = manager === undefined
          ? { status: 'absent' }
          : await manager.listBundles()
              .then((rows): CatalogBundles => ({ status: 'ok', rows }))
              .catch((error): CatalogBundles => ({ status: 'error', detail: messageOf(error) }))

        const marketPart: CatalogMarket = market === undefined
          ? { status: 'absent' }
          : await (async (): Promise<CatalogMarket> => {
              let url: string | undefined
              try { url = firstIndexUrl(market.listIndexes()) }
              catch (error) { return { status: 'error', detail: messageOf(error) } }
              if (url === undefined) return { status: 'no-index' }
              let failed = 0
              let categories: MarketSearchResult['metadata']['categories'] = {}
              const results = await Promise.all(CATEGORIES.map(category =>
                market.search(url, { category, sort: { kind: 'index' }, offset: 0, limit: SEARCH_LIMIT })
                  .then((result) => {
                    categories = result.metadata.categories
                    return result.entries
                  })
                  .catch((error: unknown) => { failed += 1; ctx.logger.warn('mino-connectors: catalog search failed', error); return [] as MarketListingEntry[] }),
              ))
              return failed === CATEGORIES.length
                ? { status: 'error', detail: 'every category search failed' }
                : { status: failed > 0 ? 'partial' : 'ok', indexUrl: url, entries: results.flat(), categories }
            })()

        json(res, 200, { ok: true, market: marketPart, bundles })
      } catch (error) {
        jsonError(res, error)
      }
    })

    // 安装代理：spec/registry/expected 由官方市场条目与 pluginManager 官方入参解析，
    // 客户端不接触安装细节。
    route('/mino-connectors/api/install', 'POST', async (req, res) => {
      try {
        const body = await readBody(req) as { name?: string; approvedBuilds?: string[] }
        const name = typeof body.name === 'string' ? body.name : ''
        const approvedBuilds = Array.isArray(body.approvedBuilds)
          ? body.approvedBuilds.filter((item): item is string => typeof item === 'string')
          : undefined
        const manager = ctx.get('pluginManager') as PluginManagerFace | undefined
        const market = ctx.get('pluginMarket') as PluginMarketFace | undefined
        if (name === '') { json(res, 400, { ok: false, error: 'name required' }); return }
        if (manager === undefined) { json(res, 503, { ok: false, error: 'plugin-manager unavailable' }); return }
        if (market === undefined) { json(res, 503, { ok: false, error: 'plugin-market unavailable' }); return }
        const url = firstIndexUrl(market.listIndexes())
        if (url === undefined) { json(res, 503, { ok: false, error: 'no market index configured' }); return }
        const entry = await market.entry(url, name)
        const version = entry?.defaultVersion ?? entry?.versions[0]?.version
        const target = entry?.versions.find(candidate => candidate.version === version)?.install
        if (entry === undefined || version === undefined || target === undefined) {
          json(res, 404, { ok: false, error: 'no installable version' })
          return
        }
        const result = await manager.installBundle(target.spec, {
          expected: { name, version },
          ...(target.registry === undefined ? {} : { registry: target.registry }),
          ...(approvedBuilds === undefined ? {} : { approvedBuilds }),
        })
        json(res, 200, {
          ok: result.application !== 'failed' && result.error === undefined,
          application: result.application,
          ...(result.version === undefined ? {} : { version: result.version }),
          ...(result.error === undefined ? {} : { error: result.error.diagnostic ?? result.error.code }),
          ...(result.pendingBuilds === undefined ? {} : { pendingBuilds: result.pendingBuilds }),
          ...(result.approvedBuilds === undefined ? {} : { approvedBuilds: result.approvedBuilds }),
        })
      } catch (error) {
        jsonError(res, error)
      }
    })

    route('/mino-connectors/api/check', 'POST', async (req, res) => {
      try {
        const body = await readBody(req) as { name?: string; all?: boolean }
        if (body.all === true) {
          await Promise.all([...probes.keys()].map(key => runCheck(key)))
          json(res, 200, { ok: true, probes: await snapshot() })
          return
        }
        const key = typeof body.name === 'string' ? body.name : ''
        if (key === '' || !probes.has(key)) {
          json(res, 404, { ok: false, error: 'unknown connector' })
          return
        }
        json(res, 200, { ok: true, check: await runCheck(key) })
      } catch (error) {
        jsonError(res, error)
      }
    })
  })
}
