/**
 * 「连接器」设置页：三分组（聊天工具/设备/应用）的连接器总览卡。
 *
 * 数据全部走本插件 Host 路由：/api/catalog（官方市场条目+bundle 事实直通）、
 * /api/status·/api/check（连接器经 'mino-connectors' 缝自报的探针）、
 * /api/install（官方 pluginManager 安装代理）。跳插件页走 pluginNavigation 缝。
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { LocalizedText } from '@deepseek-ai/dsh-package-manifest'
import type { BundleInfo } from '@deepseek-ai/dsh-plugin-manager/types'
import type { MarketListingEntry } from '@deepseek-ai/dsh-plugin-market/types'
import {
  fetchCatalog, fetchStatus, postCheck, postCheckAll, postInstall,
  type CatalogMarket, type ConnectorStatus, type PluginNavigationFace,
} from './api.ts'
import { displayName, GROUP_OF_CATEGORY, GROUPS, NAME_ZH, type ConnectorGroup } from '../catalog.ts'
import type { Translate } from './index.tsx'
import css from './connectors.module.css'

export interface ConnectorsPageProps {
  /** pluginNavigation 缝的活引用——provide 可能晚到，渲染时现取。 */
  getNav: () => PluginNavigationFace | undefined
  /** 官方 LocalizedText 解析（ctx.locale.resolveText）。 */
  resolveText: (text: LocalizedText | undefined) => string
  t: Translate
  /** 注入的 zh 判定（locale.bind 拿不到语言代码时由注册处给定）。 */
  zh: boolean
}

interface Row {
  entry: MarketListingEntry
  group: ConnectorGroup | 'local'
  category: string
}

type Phase = 'loading' | 'ready' | 'error'
/** 目录降级原因：undefined=目录正常。 */
type CatalogNote = 'noIndex' | 'unreachable' | 'partial' | undefined

/** 安装状态徽标的主状态：停用 > 可更新 > 已连接 > 未连接。 */
function installChip(entry: MarketListingEntry, bundle: BundleInfo | undefined): { key: string; tone: string } {
  const { status } = entry.installation
  if (status === 'installed' || status === 'different-version' || status === 'provided' || status === 'update-available') {
    if (bundle !== undefined && !bundle.enabled) return { key: 'chip.disabled', tone: 'warn' }
    if (status === 'different-version' || status === 'update-available') return { key: 'chip.update', tone: 'info' }
    return { key: 'chip.installed', tone: 'ok' }
  }
  return { key: 'chip.notInstalled', tone: 'idle' }
}

/** 行显示名：中文名表 > 索引官方 title（本地化）> 去前缀包名。 */
function nameOf(entry: MarketListingEntry, resolveText: ConnectorsPageProps['resolveText'], zh: boolean): string {
  const named = zh ? NAME_ZH[entry.name] : undefined
  if (named !== undefined) return named
  return resolveText(entry.title) || displayName(entry.name, zh)
}

function ConnectorRow({ row, bundle, probe, busy, market, onInstall, onManage, onCheck, resolveText, t, zh }: {
  row: Row
  bundle: BundleInfo | undefined
  probe: ConnectorStatus | undefined
  busy: 'install' | 'check' | null
  market: CatalogMarket | undefined
  onInstall: () => void
  onManage: () => void
  onCheck: () => void
  resolveText: ConnectorsPageProps['resolveText']
  t: Translate
  zh: boolean
}) {
  const installed = row.entry.installation.status !== 'not-installed'
  const chip = installChip(row.entry, bundle)
  const canCheck = installed && probe?.reported === true
  const catTitle = market !== undefined && 'categories' in market ? market.categories[row.category] : undefined
  return (
    <li className={css.row}>
      <span className={css.icon} aria-hidden>{row.entry.icon !== undefined ? <img className={css.iconImg} src={row.entry.icon} alt="" /> : '⬡'}</span>
      <span className={css.rowText}>
        <span className={css.nameRow}>
          <span className={css.name}>{nameOf(row.entry, resolveText, zh)}</span>
          {row.category !== ''
            ? <span className={css.catTag}>{resolveText(catTitle?.title) || t(`cat.${row.category}`)}</span>
            : null}
        </span>
        <span className={css.desc}>{resolveText(row.entry.description)}</span>
        <span className={css.chips}>
          <span className={css[`chip_${chip.tone}`]}>{t(chip.key)}</span>
          {probe?.configured === true ? <span className={css.chip_ok}>{t('chip.configured')}</span> : null}
          {probe?.configured === false ? <span className={css.chip_warn}>{t('chip.unconfigured')}</span> : null}
          {probe?.checking === true || busy === 'check'
            ? <span className={css.chip_info}>{t('chip.checking')}</span>
            : probe?.check != null
              ? <span className={probe.check.ok ? css.chip_ok : css.chip_warn}>{t(probe.check.ok ? 'chip.reachable' : 'chip.unreachable')}</span>
              : canCheck ? <span className={css.chip_idle}>{t('chip.unchecked')}</span> : null}
        </span>
      </span>
      <span className={css.rowActions}>
        {canCheck
          ? <button type="button" className={css.ghostButton} disabled={busy === 'check'} onClick={onCheck}>{t('act.check')}</button>
          : null}
        {installed
          ? <button type="button" className={css.ghostButton} onClick={onManage}>{t('act.manage')}</button>
          : <button type="button" className={css.plusButton} disabled={busy === 'install'} onClick={onInstall}>
              {busy === 'install' ? t('act.installing') : t('act.install')}
            </button>}
      </span>
    </li>
  )
}

export function ConnectorsPage({ getNav, resolveText, t, zh }: ConnectorsPageProps) {
  const [phase, setPhase] = useState<Phase>('loading')
  const [rows, setRows] = useState<Row[]>([])
  const [market, setMarket] = useState<CatalogMarket | undefined>(undefined)
  const [bundles, setBundles] = useState<Map<string, BundleInfo>>(new Map())
  const [probes, setProbes] = useState<Record<string, ConnectorStatus>>({})
  const [busy, setBusy] = useState<Record<string, 'install' | 'check' | null>>({})
  const [notice, setNotice] = useState<string | null>(null)
  const [errorDetail, setErrorDetail] = useState<string | null>(null)
  const [marketDown, setMarketDown] = useState(false)
  const [catalogNote, setCatalogNote] = useState<CatalogNote>(undefined)
  /** 待批准的构建脚本：{name, builds}——官方 pendingBuilds/approvedBuilds 批准流。 */
  const [pending, setPending] = useState<{ name: string; builds: string[] } | null>(null)

  const reloadProbes = useCallback(async () => {
    setProbes(await fetchStatus().catch(() => ({} as Record<string, ConnectorStatus>)))
  }, [])

  const load = useCallback(async () => {
    setPhase('loading')
    setMarketDown(false)
    setCatalogNote(undefined)
    try {
      const [catalog, probeMap] = await Promise.all([fetchCatalog(), fetchStatus().catch(() => ({} as Record<string, ConnectorStatus>))])
      setProbes(probeMap)
      setBundles(catalog.bundles.status === 'ok' ? new Map(catalog.bundles.rows.map(row => [row.name, row])) : new Map())
      setMarket(catalog.market)
      const entries = 'entries' in catalog.market ? catalog.market.entries : []
      const next: Row[] = []
      for (const entry of entries) {
        const category = entry.metadata.category ?? ''
        const group = GROUP_OF_CATEGORY[category]
        if (group === undefined) continue
        next.push({ entry, group, category })
      }
      // 目录降级都不是致命错：本地已装清单照常渲染。
      if (catalog.market.status === 'absent') setMarketDown(true)
      else if (catalog.market.status === 'no-index') setCatalogNote('noIndex')
      else if (catalog.market.status === 'error') setCatalogNote('unreachable')
      else if (catalog.market.status === 'partial') setCatalogNote('partial')
      setRows(next)
      setPhase('ready')
    } catch (error) {
      setErrorDetail(error instanceof Error ? error.message : String(error))
      setPhase('error')
    }
  }, [])

  useEffect(() => { void load() }, [load])

  const grouped = useMemo(() => {
    const map = new Map<ConnectorGroup, Row[]>()
    for (const g of GROUPS) map.set(g, [])
    for (const row of rows) if (row.group !== 'local') map.get(row.group)?.push(row)
    const score = (r: Row) => r.entry.metadata.sortKeys['score'] ?? 0
    for (const list of map.values()) list.sort((a, b) => score(b) - score(a))
    return map
  }, [rows])

  /** 目录降级时的本地清单：装了/上报过的连接器合成行（名称即身份，无市场元数据）。 */
  const localRows = useMemo((): Row[] => {
    if (marketDown !== true && catalogNote === undefined) return []
    const names = new Set([...bundles.keys(), ...Object.keys(probes)])
    return [...names]
      .filter(n => NAME_ZH[n] !== undefined || probes[n]?.reported === true)
      .map(n => ({
        entry: {
          name: n,
          metadata: { keywords: [], labels: [], sortKeys: {} },
          versions: [],
          installation: { status: 'installed' as const },
        } as MarketListingEntry,
        group: 'local' as const,
        category: '',
      }))
      .sort((a, b) => a.entry.name.localeCompare(b.entry.name))
  }, [marketDown, catalogNote, bundles, probes])

  const install = useCallback(async (name: string, approvedBuilds?: readonly string[]) => {
    setBusy(b => ({ ...b, [name]: 'install' }))
    try {
      const result = await postInstall(name, approvedBuilds)
      // 依赖构建脚本被 pnpm 拦下：不是失败，转待批准态，用户批准名表后重试。
      if (!result.ok && result.pendingBuilds !== undefined && result.pendingBuilds.length > 0) {
        setPending({ name, builds: result.pendingBuilds })
        setNotice(null)
        return
      }
      setPending(null)
      if (!result.ok) throw new Error(result.error ?? 'install failed')
      setNotice(t('note.installed'))
      await load()
    } catch (error) {
      setPending(null)
      setNotice(t('note.installFailed').replace('%s', error instanceof Error ? error.message : String(error)))
      void reloadProbes()
    } finally {
      setBusy(b => ({ ...b, [name]: null }))
    }
  }, [t, load, reloadProbes])

  const manage = useCallback((row: Row) => {
    getNav()?.openBundle(row.entry.name)
  }, [getNav])

  const check = useCallback(async (row: Row) => {
    const name = row.entry.name
    setBusy(b => ({ ...b, [name]: 'check' }))
    try {
      const result = await postCheck(name)
      setProbes(p => ({ ...p, [name]: { reported: true, configured: p[name]?.configured ?? null, check: result, checking: false } }))
    } catch { /* 静默：chip 维持旧值 */ } finally {
      setBusy(b => ({ ...b, [name]: null }))
    }
  }, [])

  const checkAll = useCallback(async () => {
    setProbes(p => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, { ...v, checking: true }])))
    try { setProbes(await postCheckAll()) } catch { await reloadProbes() }
  }, [reloadProbes])

  const renderRow = (row: Row) => (
    <ConnectorRow key={row.entry.name} row={row}
      bundle={bundles.get(row.entry.name)}
      probe={probes[row.entry.name]}
      busy={busy[row.entry.name] ?? null}
      market={market}
      onInstall={() => void install(row.entry.name)}
      onManage={() => manage(row)}
      onCheck={() => void check(row)}
      resolveText={resolveText} t={t} zh={zh} />
  )

  if (phase === 'loading') return <p className={css.stateLine}>{t('state.loading')}</p>
  if (phase === 'error') {
    return (
      <p className={css.stateLine}>
        {t('state.error')}
        {errorDetail !== null ? <span className={css.errorDetail}>{errorDetail}</span> : null}
        <button type="button" className={css.ghostButton} onClick={() => void load()}>{t('state.retry')}</button>
      </p>
    )
  }
  return (
    <div className={css.page}>
      <div className={css.headRow}>
        <div>
          <h2 className={css.title}>{t('page.title')}</h2>
          <p className={css.subtitle}>{t('page.subtitle')}</p>
        </div>
        <button type="button" className={css.ghostButton} onClick={() => void checkAll()}>{t('act.checkAll')}</button>
      </div>
      {marketDown ? <p className={css.notice}>{t('state.marketDown')}</p> : null}
      {catalogNote !== undefined
        ? <p className={css.notice}>
            {t(`state.${catalogNote}`)}
            <button type="button" className={css.ghostButton} onClick={() => void load()}>{t('state.retry')}</button>
          </p>
        : null}
      {notice !== null ? <p className={css.notice}>{notice}</p> : null}
      {pending !== null ? (
        <p className={css.notice}>
          {t('note.pendingBuilds').replace('%s', pending.builds.join(', '))}
          <button type="button" className={css.ghostButton}
            disabled={busy[pending.name] === 'install'}
            onClick={() => void install(pending.name, pending.builds)}>
            {busy[pending.name] === 'install' ? t('act.installing') : t('act.approveRetry')}
          </button>
        </p>
      ) : null}
      {localRows.length > 0 ? (
        <section className={css.group} aria-label={t('group.local')}>
          <h3 className={css.groupTitle}>{t('group.local')}</h3>
          <ul className={css.rows}>{localRows.map(renderRow)}</ul>
        </section>
      ) : null}
      {GROUPS.map(group => {
        const list = grouped.get(group) ?? []
        const cats = [...new Set(list.map(r => r.category))]
        return (
          <section key={group} className={css.group} aria-label={t(`group.${group}`)}>
            <h3 className={css.groupTitle}>{t(`group.${group}`)}</h3>
            {list.length === 0 ? <p className={css.stateLine}>{t('state.empty')}</p> : null}
            {cats.map(cat => (
              <div key={cat} className={css.catBlock}>
                <ul className={css.rows}>{list.filter(r => r.category === cat).map(renderRow)}</ul>
              </div>
            ))}
          </section>
        )
      })}
      {rows.length > 0 && Object.keys(probes).length === 0 ? <p className={css.footnote}>{t('note.noProbes')}</p> : null}
    </div>
  )
}
