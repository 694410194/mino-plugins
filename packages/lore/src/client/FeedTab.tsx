/**
 * 「今日」视图：接下来的安排（定时任务，可暂停/恢复）+ 批次分组的动态卡。
 * 卡片带类型左条、来源 chip、建议 chips（点了把 prompt 发回给写卡片的会话）、
 * 会话跳转和划掉。
 */
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

/** 对齐 todayV3.feed.window「这里只展示最近 14 天的内容」。 */
const WINDOW_DAYS = 14
/**
 * 批次激活窗（deepdive §1.1 渐进激活）：批次锚进入视口上下 2400px 即 reveal 进布局流。
 * 2400 是 Today 尾部哨兵实读值（cj.Q=2400），在那里驱动 fetchNextPage；
 * api.summary 无游标分页，这里复用同一数值做 reveal 窗。
 * 口径差异：Today 原文是计数窗（批次 initial=2 步进 +3、卡 initial=8 步进 +8），
 * 本实现按任务允许的最小正确语义「2400px 内激活、其余停泊」——近端批次数按实测高度自适应。
 */
const ACTIVATE_ROOT_MARGIN = '2400px 0px'
/** 卡回收窗（deepdive §8 实读 rootMargin:"300% 0px"）：批次飞出 3× 视口高 → DOM 换等高占位。 */
const RECYCLE_ROOT_MARGIN = '300% 0px'
/** 停泊/回收占位的未测估值（任务口径 160）；RO 实测后立即纠正。 */
const BATCH_ESTIMATE_PX = 160
/** 入场错峰 40ms/卡（估值——deepdive 未给入场参数；卡内 opacity+translateY(8px) 250ms ease 在 CSS）。 */
const REVEAL_STAGGER_MS = 40
import { api, type BriefSlot, type CalEvent, type FeedCard as FeedCardBody, type FeedItem, type McpServerRow, type ScheduleCard, type Summary, type Watch, type WorkspaceRow } from './api.ts'
import { batchOf, CardBoundary, dayKey, edgeGlowHandlers, hhmm, Loading, metricColor, metricNumber, registerBatchActivator, relTime, scrollToSection, useNow } from './shared.tsx'
import type { LoreActions, LorePageProps, Translate } from './LorePage.tsx'
import css from './lore.module.css'

const KIND_ICON: Record<FeedItem['kind'], string> = {
  note: '✎',
  result: '✓',
  moment: '◆',
}

/** 定时任务行的「下次」标签。 */
function nextRunLabel(card: ScheduleCard, t: Translate): string {
  if (!card.nextAt) return ''
  const d = new Date(card.nextAt)
  const now = new Date()
  const startOfDay = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const days = Math.round((startOfDay(d) - startOfDay(now)) / 86_400_000)
  if (days <= 0) return t('schedule.nextToday', { time: hhmm(card.nextAt) })
  if (days === 1) return t('schedule.nextTomorrow', { time: hhmm(card.nextAt) })
  return `${d.getMonth() + 1}/${d.getDate()} ${hhmm(card.nextAt)}`
}

function kindLabel(card: ScheduleCard, t: Translate): string {
  switch (card.kind) {
    case 'daily': return t('schedule.daily', { time: card.nextAt ? hhmm(card.nextAt) : '—' })
    case 'weekly': return t('schedule.weekly', { time: card.nextAt ? `${new Date(card.nextAt).getMonth() + 1}/${new Date(card.nextAt).getDate()}` : '—' })
    case 'after': case 'at': return t('schedule.once')
    default: return t('schedule.repeating')
  }
}

/** dayInProgress.startingSoon：active 且下次运行在未来 30 分钟内。 */
function startingSoon(card: ScheduleCard): boolean {
  if (!card.nextAt || card.running || card.status !== 'active') return false
  const diff = new Date(card.nextAt).getTime() - Date.now()
  return diff > 0 && diff <= 30 * 60_000
}

function ScheduleRow({ card, t, onToggle, actions }: { card: ScheduleCard; t: Translate; onToggle: (card: ScheduleCard) => void; actions: LoreActions }) {
  /** 「对话调整」发出后的 ✓ 瞬时态（Today routines 的 chat-edit 兜底同款）。 */
  const [asked, setAsked] = useState(false)
  const now = useNow()
  return (
    <li className={css.scheduleRow} data-status={card.status}>
      <span className={css.scheduleDot} data-status={card.status} />
      <span className={css.scheduleTitle}>{card.title}</span>
      <span className={css.chip} data-tone="kind">{kindLabel(card, t)}</span>
      {card.running ? <span className={css.chip} data-tone="run">{t('schedule.running')}</span> : null}
      {startingSoon(card) ? <span className={css.chip} data-tone="soon">{t('schedule.startingSoon')}</span> : null}
      <span className={css.chip} data-tone={card.status}>{t(`schedule.status.${card.status}`)}</span>
      <span className={css.scheduleTime}>
        {card.status === 'active' && card.nextAt
          ? nextRunLabel(card, t)
          : card.lastDeliveredAt
            ? t('schedule.lastRun', { time: relTime(card.lastDeliveredAt, now, t) })
            : ''}
      </span>
      {asked ? (
        <span className={css.chip} data-tone="active">{t('feed.sent')}</span>
      ) : (
        <button
          type="button"
          className={css.iconButton}
          title={t('schedule.adjust')}
          aria-label={t('schedule.adjust')}
          onClick={() => {
            void actions.sendPrompt(undefined, t('schedule.adjustPrompt', { title: card.title }))
            setAsked(true)
            window.setTimeout(() => setAsked(false), 3500)
          }}
        >✎</button>
      )}
      {card.status !== 'ended' ? (
        <button
          type="button"
          className={css.miniButton}
          onClick={() => onToggle(card)}
        >
          {card.status === 'active' ? t('schedule.pause') : t('schedule.resume')}
        </button>
      ) : null}
    </li>
  )
}

/** 定时任务列表：小本本页 strip 与任务页「定时任务」段共用。limit=预览条数（对齐 day-in-progress 的 3+more）。 */
export function ScheduleList({ cards, t, onChanged, limit, actions }: { cards: ScheduleCard[]; t: Translate; onChanged: () => void; limit?: number; actions: LoreActions }) {
  const [showAll, setShowAll] = useState(false)
  const toggle = (card: ScheduleCard) => {
    void api.setScheduleActive(card.id, card.status !== 'active').then(onChanged).catch(() => {})
  }
  if (cards.length === 0) return <p className={css.sectionHint}>{t('schedule.empty')}</p>
  const sorted = [...cards]
    .sort((a, b) => ({ active: 0, paused: 1, ended: 2 })[a.status] - ({ active: 0, paused: 1, ended: 2 })[b.status])
  const hidden = limit && !showAll ? Math.max(0, sorted.length - limit) : 0
  return (
    <>
      <ul className={css.scheduleList}>
        {(hidden ? sorted.slice(0, limit) : sorted)
          .map(card => <ScheduleRow key={card.id} card={card} t={t} onToggle={toggle} actions={actions} />)}
      </ul>
      {limit && sorted.length > limit ? (
        <button type="button" className={css.scheduleMore} onClick={() => setShowAll(v => !v)}>
          {showAll ? t('schedule.showLess') : t('schedule.showMore', { count: sorted.length - limit })}
        </button>
      ) : null}
    </>
  )
}

/** 'YYYY-MM-DD HH:MM' → 当日分钟数；全日返回 null。 */
function minutesOf(start: string): number | null {
  const m = start.match(/\d{4}-\d{2}-\d{2} (\d{2}):(\d{2})/)
  return m ? Number(m[1]) * 60 + Number(m[2]) : null
}

/**
 * 日程进展卡（Today day_in_progress@1 复刻）：今日日历事件按时间列，
 * 状态 = 已过去/进行中/即将开始(10min，Q-06 soon 阈值 600_000ms)/未到；
 * 「N 分钟后结束」只在剩余 <10min 显示；3 条起步 + 「还有 N 条」。
 * 数据走日历连接器自己的 /api/day——插件没装整条卡消失（events=null）。
 */
function EventsCard({ events, t, now, actions }: { events: CalEvent[]; t: Translate; now: number; actions: LoreActions }) {
  const [showAll, setShowAll] = useState(false)
  const statusOf = (e: CalEvent): 'allDay' | 'past' | 'now' | 'soon' | 'later' => {
    if (e.allDay) return 'allDay'
    const start = minutesOf(e.start)
    const end = minutesOf(e.end) ?? (start !== null ? start + 60 : null)
    const cur = new Date(now).getHours() * 60 + new Date(now).getMinutes()
    if (start === null) return 'later'
    if (end !== null && cur >= end) return 'past'
    if (cur >= start && (end === null || cur < end)) return 'now'
    return start - cur <= 10 ? 'soon' : 'later'
  }
  const list = showAll ? events : events.slice(0, 3)
  return (
    <section className={css.eventsCard} data-client-card="day_in_progress">
      <h2 className={css.sectionTitle}>
        {t('section.schedule')}
        <span className={css.countNote}> · {t('events.source')}</span>
        {events.length > 0 ? (
          <button
            type="button"
            className={css.linkButton}
            onClick={() => void actions.sendPrompt(undefined, t('events.askPrompt', { events: events.map(e => e.summary).join(', ') }))}
          >{t('events.ask')}</button>
        ) : null}
      </h2>
      {events.length === 0 ? <p className={css.sectionHint}>{t('events.empty')}</p> : (
        <ul className={css.scheduleList}>
          {list.map((e, i) => {
            const st = statusOf(e)
            const endMin = minutesOf(e.end)
            const cur = new Date(now).getHours() * 60 + new Date(now).getMinutes()
            return (
              <li key={i} className={css.scheduleRow} data-status={st === 'past' ? 'ended' : 'active'}>
                <span className={css.scheduleDot} data-status={st === 'past' ? 'ended' : st === 'now' ? 'active' : st === 'soon' ? 'soon' : undefined} />
                <span className={css.scheduleTitle}>{e.summary}</span>
                {st === 'allDay' ? <span className={css.chip} data-tone="kind">{t('events.allDay')}</span> : null}
                {st === 'past' ? <span className={css.chip} data-tone="ended">{t('events.past')}</span> : null}
                {st === 'now' ? (
                  <span className={css.chip} data-tone="run">
                    {t('events.now')}
                    {endMin !== null && endMin - cur < 10 && endMin - cur > 0 ? ` · ${t('events.endsIn', { count: endMin - cur })}` : ''}
                  </span>
                ) : null}
                {/* 「即将开始」= 绿（Today day_in_progress soon 实读色） */}
                {st === 'soon' ? <span className={css.chip} data-tone="ok">{t('schedule.startingSoon')}</span> : null}
                {e.location && /^https?:\/\//i.test(e.location.trim()) ? (
                  <a className={css.eventJoin} href={e.location.trim()} target="_blank" rel="noreferrer" onClick={ev => ev.stopPropagation()}>
                    {t('events.join')}
                  </a>
                ) : e.location ? <span className={css.eventLoc}>{e.location}</span> : null}
                <span className={css.scheduleTime}>{e.allDay ? '' : `${e.start.slice(11)}${e.end ? `–${e.end.slice(11) || '…'}` : ''}`}</span>
              </li>
            )
          })}
        </ul>
      )}
      {events.length > 3 ? (
        <button type="button" className={css.scheduleMore} onClick={() => setShowAll(v => !v)}>
          {showAll ? t('schedule.showLess') : t('schedule.showMore', { count: events.length - 3 })}
        </button>
      ) : null}
    </section>
  )
}

/** MCP 状态白名单：未在文案表的新状态落 unknown 而非裸键。 */
const CONN_STATES = new Set(['connected', 'connecting', 'reconnecting', 'waiting-credentials', 'waiting-authorization', 'failed', 'disabled', 'closed'])
const connStateKey = (state: string) => CONN_STATES.has(state) ? state : 'unknown'

/** MCP 状态 → 现有视觉档（无红色档：failed/缺料走 paused 琥珀=需她处理，闲置走 ended 灰）。 */
function connTone(state: string): 'active' | 'soon' | 'paused' | 'ended' {
  if (state === 'connected') return 'active'
  if (state === 'connecting' || state === 'reconnecting') return 'soon'
  if (state === 'failed' || state === 'waiting-credentials' || state === 'waiting-authorization') return 'paused'
  return 'ended'
}

/**
 * 连接区（mcpManager.list 投影）：MCP 服务器按状态列——已连（工具数）、
 * 行进中、失败/缺凭据（附 lastError）。宿主没 mcpManager 面整条卡消失（mcp=null）。
 * 官方 connector（linear/notion 等）本质就是 mcpManager 注册件，这里一屏全收。
 */
function ConnectionsCard({ servers, skills, t }: { servers: McpServerRow[] | null; skills: number | null; t: Translate }) {
  const sorted = (servers ?? []).slice().sort((a, b) => {
    const rank = (s: McpServerRow) => s.state === 'connected' ? 0 : connTone(s.state) === 'paused' ? 2 : 1
    return rank(a) - rank(b) || a.name.localeCompare(b.name)
  })
  return (
    <section className={css.eventsCard} data-client-card="connections">
      <h2 className={css.sectionTitle}>
        {t('section.connections')}
        <span className={css.countNote}> · {t('conn.source')}{skills !== null ? ` · ${t('conn.skills', { count: skills })}` : ''}</span>
      </h2>
      {servers !== null && sorted.length === 0 ? <p className={css.sectionHint}>{t('conn.empty')}</p> : null}
      {sorted.length === 0 ? null : (
        <ul className={css.scheduleList}>
          {sorted.map(s => {
            const tone = connTone(s.state)
            return (
              <li key={s.name} className={css.scheduleRow} data-status={tone === 'ended' ? 'ended' : 'active'}>
                <span className={css.scheduleDot} data-status={tone} />
                <span className={css.scheduleTitle}>{s.name}</span>
                <span className={css.chip} data-tone={tone === 'active' ? 'ok' : tone}>
                  {t(`conn.state.${connStateKey(s.state)}`)}
                </span>
                {s.state === 'connected' && s.tools !== undefined ? (
                  <span className={css.scheduleTime}>{t('conn.tools', { count: s.tools })}</span>
                ) : s.error ? (
                  <span className={css.eventLoc} title={s.error}>{s.error}</span>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

/** 槽位 → 对应批次 kind（与 brief 约定：早= morning_brief，晚= evening_brief）。 */
const BRIEF_KIND: Record<string, string> = { morning: 'morning_brief', evening: 'evening_brief' }

/**
 * 候简报行（Today latestBriefCard 复刻）：该出的简报还没落地时，
 * 上下发丝线之间放「你的简报已在这里等候」+ 取稿 CTA；点击→生成态卡。
 * 数据走 mino-brief 自己的 /api/prefs——插件没装整条消失（slots=null）。
 * 生成态只在 pending 还在时显示：简报落地后 pending 消，行让位给真卡。
 */
function LatestBrief({ t, slots, items, creating, onFetch }: { t: Translate; slots: BriefSlot[]; items: FeedItem[]; creating: boolean; onFetch: () => void }) {
  const now = new Date()
  const nowHM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const today = dayKey(now)
  const pending = slots.find(s =>
    s.enabled && s.hasEntry && s.time <= nowHM &&
    !items.some(i => i.batchKind === BRIEF_KIND[s.slot] && dayKey(new Date(i.at)) === today),
  )
  if (creating && pending) {
    return <div className={css.creatingCard}>{t('brief.fetching')}</div>
  }
  if (!pending) return null
  return (
    <div className={css.latestBrief} data-batch-kind="latest_brief">
      <p className={css.latestBriefText}>{t('brief.waiting')}</p>
      <button type="button" className={css.latestBriefCta} onClick={onFetch}>{t('brief.fetch')}</button>
    </div>
  )
}

function SuggestionChips({ item, t, actions }: { item: FeedItem; t: Translate; actions: LoreActions }) {
  const [sent, setSent] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  if (!item.suggestions?.length) return null
  return (
    <div className={css.suggestRow}>
      {item.suggestions.map((s, i) => (
        <button
          key={i}
          type="button"
          className={css.suggestChip}
          data-primary={i === 0 || undefined}
          disabled={busy || sent === s.label}
          onClick={() => {
            setBusy(true)
            void actions.sendPrompt(item.sessionId, s.prompt)
              .then(ok => { if (ok) setSent(s.label) })
              .finally(() => setBusy(false))
          }}
        >
          {sent === s.label ? t('feed.sent') : s.label}
        </button>
      ))}
    </div>
  )
}

/** 结构化卡体渲染：list 清单 / metric 指标 / progress 进度条。 */
function CardBody({ card }: { card: FeedCardBody }) {
  switch (card.type) {
    case 'list':
      return (
        <ul className={css.cardList}>
          {card.items.map((it, i) => <li key={i}>{it}</li>)}
        </ul>
      )
    case 'metrics': {
      return (
        <div className={css.cardMetrics}>
          {card.items.map((m, i) => (
            <span key={i} className={css.cardMetricsCell}>
              <span className={css.cardMetricsLabel}>{m.label}</span>
              <span className={css.cardMetricsValue}>{m.value}</span>
            </span>
          ))}
        </div>
      )
    }
    case 'metric': {
      const num = metricNumber(card.value)
      return (
        <div className={css.cardMetric}>
          <span className={css.cardMetricValue} style={num !== null ? { color: metricColor(num) } : undefined}>{card.value}</span>
          {card.unit ? <span className={css.cardMetricUnit}>{card.unit}</span> : null}
          {card.delta ? <span className={css.cardMetricDelta}>{card.delta}</span> : null}
        </div>
      )
    }
    case 'progress': {
      const pct = Math.round((card.done / card.total) * 100)
      return (
        <div className={css.cardProgress}>
          <div className={css.cardProgressBar}><span style={{ width: `${pct}%` }} /></div>
          <span className={css.cardProgressText}>{card.label ? `${card.label} ` : ''}{card.done}/{card.total}</span>
        </div>
      )
    }
    case 'bars': {
      // Today bars 行制：名+值一行，整条横杠在下，badge 丸嵌在杠内右端。
      return (
        <div className={css.cardBars}>
          {card.title ? <span className={css.cardBarsTitle}>{card.title}</span> : null}
          {card.items.map((r, i) => (
            <span key={i} className={css.cardBarsRow}>
              <span className={css.cardBarsHead}>
                <span className={css.cardBarsLabel}>{r.label}</span>
                <span className={css.cardBarsValue}>{r.value}</span>
              </span>
              <span className={css.cardBarsTrack}>
                <span className={r.hot ? css.cardBarsFillHot : css.cardBarsFill} style={{ width: `${Math.round(r.ratio * 100)}%` }} />
                {r.badge ? <span className={css.cardBarsBadge}>{r.badge}</span> : null}
              </span>
            </span>
          ))}
        </div>
      )
    }
    case 'grid': {
      return (
        <div className={css.cardGrid}>
          {card.items.map((c, i) => (
            <span key={i} className={css.cardGridCell}>
              <span className={css.cardGridTitle}>{c.title}</span>
              <span className={css.cardGridText}>{c.text}</span>
            </span>
          ))}
        </div>
      )
    }
    case 'callout': {
      return (
        <div className={css.cardCallout}>
          {card.title ? <span className={css.cardCalloutTitle}>{card.title}</span> : null}
          <span className={css.cardCalloutText}>{card.text}</span>
        </div>
      )
    }
    case 'blocks': {
      // Today 一张卡可叠多段：逐段走同一个块渲染器，块间沿用卡内 gap。
      return <>{card.items.map((b, i) => <CardBody key={i} card={b} />)}</>
    }
  }
}

/**
 * 卡片溢出菜单：Today 的 more 菜单（briefFeedback.more=更多）——
 * 置顶/反馈/不感兴趣/调整/问米洛/打开会话/划掉/删除全部收进一个 ⋯，
 * 外点与 Esc 关闭。「划掉」=划出视野（dismiss），「删除」=真删且两步确认。
 */
function CardMenu({ item, t, actions, onDismiss, onDelete, onFeedback, onPin, onAdjust, openRef }: { item: FeedItem; t: Translate; actions: LoreActions; onDismiss: (id: string) => void; onDelete: (id: string) => void; onFeedback: (id: string, signal: 'up' | 'down' | 'not_interested') => void; onPin: (id: string, pinned: boolean) => void; onAdjust: () => void; openRef?: { current: ((density: 'mouse' | 'touch') => void) | null } }) {
  /** 打开态记触发设备档：长按/触摸进加大密度档（Today 上下文菜单 pointerType 双档）。 */
  const [density, setDensity] = useState<'mouse' | 'touch' | null>(null)
  const [confirming, setConfirming] = useState(false)
  const rootRef = useRef<HTMLSpanElement>(null)
  /** 最近一次的指针类型——onClick 拿的是 MouseEvent 不带 pointerType，从 pointerdown 记。 */
  const lastPointer = useRef<string>('mouse')
  const open = density !== null
  const close = () => { setDensity(null); setConfirming(false) }
  /** 长按/右键从卡上把菜单顶开。 */
  useEffect(() => {
    if (!openRef) return
    openRef.current = d => setDensity(d)
    return () => { openRef.current = null }
  }, [openRef])
  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close()
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  /** 菜单开着锁滚动（Today 上下文菜单同款：window 级 capture preventDefault）。 */
  useEffect(() => {
    if (!open) return
    const stop = (e: Event) => e.preventDefault()
    window.addEventListener('wheel', stop, { capture: true, passive: false })
    window.addEventListener('touchmove', stop, { capture: true, passive: false })
    return () => {
      window.removeEventListener('wheel', stop, { capture: true })
      window.removeEventListener('touchmove', stop, { capture: true })
    }
  }, [open])
  const act = (fn: () => void) => () => { fn(); close() }
  return (
    <span className={css.menuWrap} ref={rootRef}>
      <button
        type="button"
        className={css.iconButton}
        title={t('feed.more')}
        aria-label={t('feed.more')}
        aria-haspopup="menu"
        aria-expanded={open}
        onPointerDown={e => { lastPointer.current = e.pointerType }}
        onClick={() => { setDensity(v => v === null ? (lastPointer.current === 'touch' ? 'touch' : 'mouse') : null); setConfirming(false) }}
      >⋯</button>
      {open ? (
        <span className={css.feedMenu} role="menu" data-density={density}>
          <button type="button" role="menuitem" className={css.menuItem} onClick={act(() => onPin(item.id, !item.pinned))}>
            {item.pinned ? t('feed.unpin') : t('feed.pin')}
          </button>
          <button type="button" role="menuitem" className={css.menuItem} data-active={item.feedback === 'up' || undefined} onClick={act(() => onFeedback(item.id, 'up'))}>
            {t('feed.up')}
          </button>
          <button type="button" role="menuitem" className={css.menuItem} data-active={item.feedback === 'down' || undefined} onClick={act(() => onFeedback(item.id, 'down'))}>
            {t('feed.down')}
          </button>
          <button type="button" role="menuitem" className={css.menuItem} onClick={act(() => onFeedback(item.id, 'not_interested'))}>
            {t('feed.notInterested')}
          </button>
          <button type="button" role="menuitem" className={css.menuItem} onClick={act(onAdjust)}>
            {t('feed.adjust')}
          </button>
          <button type="button" role="menuitem" className={css.menuItem} onClick={act(() => { void actions.sendPrompt(item.sessionId, t('feed.askPrompt', { title: item.title })) })}>
            {t('feed.askAgent')}
          </button>
          {item.sessionId ? (
            <button type="button" role="menuitem" className={css.menuItem} onClick={act(() => actions.openSession(item.sessionId!))}>
              {t('feed.openSession')}
            </button>
          ) : null}
          <button type="button" role="menuitem" className={css.menuItem} onClick={act(() => onDismiss(item.id))}>
            {t('feed.dismiss')}
          </button>
          <button
            type="button"
            role="menuitem"
            className={`${css.menuItem} ${css.menuItemDanger}`}
            onClick={confirming ? act(() => onDelete(item.id)) : () => setConfirming(true)}
          >{confirming ? t('feed.confirmDelete') : t('feed.delete')}</button>
        </span>
      ) : null}
    </span>
  )
}

/** 正文块：段落 / 编号行（`1 xxx` 时间线款）/ 短横条目（`- xxx` 点列款）。 */
type BodyBlock = { type: 'p'; text: string } | { type: 'num' | 'ul'; items: { marker: string; text: string }[] }
const BODY_NUM_RE = /^\s*(\d{1,3})[.、:：]?\s+(\S[\s\S]*)$/
const BODY_DASH_RE = /^\s*[-–—•·*]\s+(\S[\s\S]*)$/
/** 空行分块；整块全是编号行→num、全是短横行→ul，否则保持段落（混排不硬拆）。 */
function parseBody(body: string): BodyBlock[] {
  const out: BodyBlock[] = []
  for (const seg of body.split(/\n\s*\n/)) {
    const lines = seg.split('\n').map(l => l.trim()).filter(Boolean)
    if (!lines.length) continue
    const nums = lines.map(l => l.match(BODY_NUM_RE))
    if (lines.length > 1 && nums.every(Boolean)) {
      out.push({ type: 'num', items: (nums as RegExpMatchArray[]).map(m => ({ marker: m[1] ?? '', text: m[2] ?? '' })) })
      continue
    }
    const dashes = lines.map(l => l.match(BODY_DASH_RE))
    if (dashes.every(Boolean)) {
      out.push({ type: 'ul', items: (dashes as RegExpMatchArray[]).map(m => ({ marker: '', text: m[1] ?? '' })) })
      continue
    }
    out.push({ type: 'p', text: seg.trim() })
  }
  return out
}

/**
 * 卡正文按 Today 信息流卡做紧凑预览（4 行），量出溢出挂「展开/收起」。
 * 仅当 scrollHeight>clientHeight+0.5 才算溢出（F-04 实读阈值）；
 * 截断态底部挂渐隐 mask，ResizeObserver 复测（卡变高/变窄会重判）。
 * 正文先 parseBody 成结构块再渲——编号行出时间线、短横行出点列，纯文本仍是段落。
 */
function FeedBody({ body, t }: { body: string; t: Translate }) {
  const blocks = useMemo(() => parseBody(body), [body])
  const ref = useRef<HTMLDivElement>(null)
  const [overflow, setOverflow] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const el = ref.current
    // 只在截断态量——展开态 scrollHeight==clientHeight 会把 overflow 测丢
    if (!el || open) return
    const measure = () => setOverflow(el.scrollHeight > el.clientHeight + 0.5)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [body, open])
  return (
    <>
      <div
        ref={ref}
        className={`${css.feedBody} ${!open ? css.feedBodyClamped : ''}`}
        data-clipped={!open && overflow ? '' : undefined}
      >{blocks.map((b, i) =>
          b.type === 'p' ? (
            <p key={i} className={css.bodyP}>{b.text}</p>
          ) : b.type === 'num' ? (
            <ol key={i} className={css.bodyNum}>
              {b.items.map((it, j) => (
                <li key={j}><span className={css.bodyNumN}>{it.marker}</span><span className={css.bodyNumText}>{it.text}</span></li>
              ))}
            </ol>
          ) : (
            <ul key={i} className={css.bodyUl}>
              {b.items.map((it, j) => <li key={j}>{it.text}</li>)}
            </ul>
          )
        )}</div>
      {overflow ? (
        <button type="button" className={css.feedExpand} onClick={() => setOpen(v => !v)}>
          {open ? t('feed.collapse') : t('feed.expand')}
        </button>
      ) : null}
    </>
  )
}

/**
 * feed 卡 = 导航卡（对齐 data-today-v3-navigation-card）：点卡标记已读并进来源会话，
 * 正文只做紧凑预览；按钮/划词不误触。
 */
/** 卡头时间用 Today 的 updatedAt 句式：刚刚更新 / N分钟前更新 / 今天HH:mm更新 / 昨天HH:mm更新 / M/D更新。 */
function updatedLabel(iso: string, now: number, t: Translate): string {
  const ms = new Date(iso).getTime()
  if (Number.isNaN(ms)) return ''
  const diff = now - ms
  if (diff < 60_000) return t('feed.updated.now')
  if (diff < 3_600_000) return t('feed.updated.minutes', { count: Math.floor(diff / 60_000) })
  const d = new Date(iso), n = new Date(now)
  const day = (x: Date) => x.getFullYear() * 1000 + x.getMonth() * 40 + x.getDate()
  if (day(d) === day(n)) return t('feed.updated.today', { time: hhmm(iso) })
  if (day(d) === day(n) - 1) return t('feed.updated.yesterday', { time: hhmm(iso) })
  return t('feed.updated.date', { date: `${d.getMonth() + 1}/${d.getDate()}` })
}

/**
 * 实时组件区（Today liveWidgets 复刻）：追踪中的主题卡片 + 悬停刷新/编辑/删除 +
 * 空态建议卡（可关闭）+ 添加入口（经会话让 agent 建 watch）。
 */
function WidgetSection({ t, watches, schedules, actions, hintDismissed, onDismissHint, onChanged }: { t: Translate; watches: Watch[]; schedules: ScheduleCard[]; actions: LoreActions; hintDismissed: boolean; onDismissHint: () => void; onChanged: () => void }) {
  const [adding, setAdding] = useState(false)
  const [topic, setTopic] = useState('')
  const [sending, setSending] = useState(false)
  /** generationState==="creating" 对应物：add 发出后到 watch 落地（或超时）期间的占位卡。 */
  const [pendingTopic, setPendingTopic] = useState<string | null>(null)
  useEffect(() => {
    if (!pendingTopic) return
    if (watches.some(w => w.topic === pendingTopic)) { setPendingTopic(null); return }
    const timer = setTimeout(() => setPendingTopic(null), 90_000)
    return () => clearTimeout(timer)
  }, [watches, pendingTopic])
  /** 行内「让米洛查一下」：返回 prompt 是否发出，调用方做行级瞬时反馈。 */
  const send = (text: string): Promise<boolean> => {
    setSending(true)
    return actions.sendPrompt(undefined, text, { navigate: false }).finally(() => setSending(false))
  }
  const askAdd = () => {
    const v = topic.trim()
    if (!v) return
    void send(t('watch.addPrompt', { topic: v }))
    setPendingTopic(v)
    setAdding(false)
    setTopic('')
  }
  return (
    <section className={css.widgetSection} data-batch-kind="live_widget">
      <h2 className={css.sectionTitle}>
        {t('section.watches')}
        <button type="button" className={css.linkButton} onClick={() => setAdding(v => !v)}>{t('watch.add')} +</button>
      </h2>
      {adding ? (
        <>
          <div className={css.quickAdd}>
            <input
              className={css.quickInput}
              value={topic}
              placeholder={t('watch.addPlaceholder')}
              aria-label={t('watch.addPlaceholder')}
              autoFocus
              onChange={e => setTopic(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) askAdd() }}
            />
            <button type="button" className={css.quickButton} disabled={!topic.trim() || sending} onClick={askAdd}>
              {t('watch.addSend')}
            </button>
          </div>
          <div className={css.watchExamples}>
            <span className={css.watchExamplesLabel}>{t('watch.examples')}</span>
            {(['watch.example.stock', 'watch.example.spending', 'watch.example.competitor'] as const).map(k => (
              <button key={k} type="button" className={css.suggestChip} onClick={() => setTopic(t(k))}>{t(k)}</button>
            ))}
          </div>
        </>
      ) : null}
      {watches.length === 0 && !hintDismissed && !adding ? (
        <div className={css.watchHint}>
          <span className={css.watchHintIcon}>◉</span>
          <div className={css.watchHintText}>
            <div className={css.watchHintTitle}>{t('watch.hintTitle')}</div>
            <p className={css.watchHintBody}>{t('watch.hintBody')}</p>
            <button type="button" className={css.miniButton} onClick={() => setAdding(true)}>{t('watch.add')}</button>
          </div>
          <button type="button" className={css.watchHintClose} title={t('watch.hintDismiss')} onClick={onDismissHint}>✕</button>
        </div>
      ) : null}
      {pendingTopic ? <div className={css.creatingCard}>{t('watch.creating', { topic: pendingTopic })}</div> : null}
      {watches.length ? (
        <ul className={css.watchList}>
          {watches.map(w => <WatchRow key={w.id} w={w} t={t} schedules={schedules} send={send} sending={sending} onChanged={onChanged} />)}
        </ul>
      ) : null}
    </section>
  )
}

/**
 * 单个追踪组件（Today hover-actions 复刻）：行尾悬停动作条——
 * 上次/下次更新时间胶囊 + 刷新（忙时转圈）/编辑/删除圆钮，删除两步确认；
 * 刷新/编辑发出后原地给「已让米洛去查」瞬时反馈。
 */
function WatchRow({ w, t, schedules, send, sending, onChanged }: { w: Watch; t: Translate; schedules: ScheduleCard[]; send: (text: string) => Promise<boolean>; sending: boolean; onChanged: () => void }) {
  const [confirming, setConfirming] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [asked, setAsked] = useState(false)
  const sched = schedules.find(s => s.id === w.scheduleId)
  const now = useNow()
  const ask = (text: string) => {
    void send(text).then(ok => {
      if (!ok) return
      setAsked(true)
      window.setTimeout(() => setAsked(false), 3500)
    })
  }
  return (
    <li className={css.watchCard} data-status={w.enabled ? 'active' : 'paused'}>
      <span className={css.scheduleDot} data-status={w.enabled ? 'active' : 'paused'} />
      <div className={css.watchMain}>
        <div className={css.watchTopic}>
          {w.topic}
          {!w.enabled ? ` · ${t('schedule.status.paused')}` : ''}
        </div>
        <div className={css.watchMeta}>
          {sched?.nextAt ? t('watch.next', { time: nextRunLabel(sched, t) }) : t('watch.manual')}
        </div>
      </div>
      {confirming ? (
        <span className={css.watchHover} style={{ opacity: 1 }}>
          <button type="button" className={css.watchTime} onClick={() => setConfirming(false)}>{t('feed.cancel')}</button>
          <button
            type="button"
            className={css.watchBtn}
            data-danger
            disabled={removing}
            title={t('watch.deleteConfirm')}
            onClick={() => {
              setRemoving(true)
              void api.deleteWatch(w.id).then(onChanged).catch(() => setRemoving(false))
            }}
          >{removing ? '…' : '✓'}</button>
        </span>
      ) : asked ? (
        <span className={css.watchAsked}>{t('watch.asked')}</span>
      ) : (
        <span className={css.watchHover}>
          <span className={css.watchTime}>
            {sched?.lastDeliveredAt ? t('watch.updated', { time: relTime(sched.lastDeliveredAt, now, t) }) : t('watch.manual')}
          </span>
          <button
            type="button"
            className={css.watchBtn}
            title={t('watch.refresh')}
            aria-label={t('watch.refresh')}
            aria-busy={refreshing || undefined}
            disabled={sending || refreshing}
            onClick={() => {
              setRefreshing(true)
              void send(t('watch.refreshPrompt', { topic: w.topic }))
                .then(ok => {
                  if (!ok) return
                  setAsked(true)
                  window.setTimeout(() => setAsked(false), 3500)
                })
                .finally(() => setRefreshing(false))
            }}
          ><span className={refreshing ? css.spinning : undefined}>⟳</span></button>
          <button type="button" className={css.watchBtn} title={t('watch.edit')} aria-label={t('watch.edit')} disabled={sending}
            onClick={() => ask(t('watch.editPrompt', { topic: w.topic }))}>✎</button>
          <button type="button" className={css.watchBtn} data-danger title={t('watch.delete')} aria-label={t('watch.delete')} onClick={() => setConfirming(true)}>✕</button>
        </span>
      )}
    </li>
  )
}

/**
 * 「调整卡片」模态（Today adjust 对话框复刻）：磨砂 scrim + 圆角大卡、
 * 自由文本 textarea（500 字上限 + 计数）、建议 chips 追加文本、
 * 脏关闭先问「放弃未保存的修改？」、Esc/点纱关闭。保存成功 → item.adjustNotes。
 */
function AdjustModal({ item, t, onClose }: { item: FeedItem; t: Translate; onClose: (saved: boolean) => void }) {
  const MAX = 500
  const [note, setNote] = useState('')
  const [state, setState] = useState<'idle' | 'saving' | 'error'>('idle')
  const [discard, setDiscard] = useState(false)
  const dirty = note.trim().length > 0
  const over = note.length > MAX
  const requestClose = () => {
    if (state === 'saving') return
    if (dirty && !discard) { setDiscard(true); return }
    onClose(false)
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') requestClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })
  const save = () => {
    setState('saving')
    void api.adjust(item.id, note.trim())
      .then(() => onClose(true))
      .catch(() => setState('error'))
  }
  return (
    <div className={css.modalScrim} onClick={requestClose}>
      <div
        className={css.modalCard}
        role="dialog"
        aria-modal="true"
        aria-label={t('feed.adjust')}
        onClick={e => e.stopPropagation()}
      >
        <h3 className={css.modalTitle}>{t('feed.adjust')}</h3>
        <textarea
          className={css.modalTextarea}
          value={note}
          placeholder={t('feed.adjustPlaceholder')}
          aria-label={t('feed.adjust')}
          autoFocus
          onChange={e => { setNote(e.target.value); if (discard) setDiscard(false) }}
        />
        <div className={css.suggestRow}>
          {(['feed.adjustTip.1', 'feed.adjustTip.2', 'feed.adjustTip.3'] as const).map(k => (
            <button key={k} type="button" className={css.suggestChip}
              onClick={() => setNote(n => n.trim() ? `${n}；${t(k)}` : t(k))}>{t(k)}</button>
          ))}
        </div>
        {discard ? (
          <div className={css.modalConfirm}>
            {t('feed.adjustDiscard')}
            <span className={css.modalConfirmBtns}>
              <button type="button" className={css.miniButton} onClick={() => setDiscard(false)}>{t('feed.adjustKeep')}</button>
              <button type="button" className={css.miniButton} onClick={() => onClose(false)}>{t('feed.adjustLeave')}</button>
            </span>
          </div>
        ) : (
          <div className={css.modalFoot}>
            <button type="button" className={css.linkButton} onClick={requestClose}>{t('feed.cancel')}</button>
            <span className={css.modalCount} data-over={over || undefined}>{t('feed.adjustCount', { count: note.length, max: MAX })}</span>
            <button
              type="button"
              className={css.quickButton}
              disabled={!dirty || over || state === 'saving'}
              onClick={save}
            >{state === 'saving' ? t('feed.adjustSaving') : state === 'error' ? t('feed.adjustRetry') : t('feed.adjustSave')}</button>
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * 滚动已读改由批次容器统一判定（FeedTab 的 batchIO effect）；
 * 这里的 onSeen 只剩「点开即读」语义。
 */
function FeedCard({ item, t, now, actions, onDismiss, onDelete, onFeedback, onPin, onSeen, read, index, veiled, editing, wsName }: { item: FeedItem; t: Translate; now: number; actions: LoreActions; onDismiss: (id: string) => void; onDelete: (id: string) => void; onFeedback: (id: string, signal: 'up' | 'down' | 'not_interested') => void; onPin: (id: string, pinned: boolean) => void; onSeen: (id: string) => void; read: boolean; index: number; veiled: boolean; editing: boolean; wsName?: string }) {
  const [adjusting, setAdjusting] = useState(false)
  const [adjusted, setAdjusted] = useState(false)
  /** 编辑模式角上 ✕ 的两步确认。 */
  const [delArmed, setDelArmed] = useState(false)
  /** ⋯ 菜单的外部打开口（右键 contextmenu / 300ms 长按共用 Today 上下文菜单）。 */
  const menuOpenRef = useRef<((density: 'mouse' | 'touch') => void) | null>(null)
  /** 手动长按已开火 → 随后到达的原生 contextmenu 只压掉不重复开。 */
  const suppressContext = useRef(false)
  const press = useRef<{ timer: number; x: number; y: number } | null>(null)
  const cancelPress = () => {
    if (press.current) { window.clearTimeout(press.current.timer); press.current = null }
  }
  const open = () => {
    if (!read) onSeen(item.id)
    if (item.sessionId) actions.openSession(item.sessionId)
  }
  /* wiggle 幅度归一（Today 实读 scale=400/max(h,400)）+ 卡 id 派生的稳定错峰。 */
  const cardRef = useRef<HTMLLIElement>(null)
  const [wig, setWig] = useState(1)
  useEffect(() => {
    if (!editing) return
    const h = cardRef.current?.offsetHeight ?? 0
    setWig(400 / Math.max(h, 400))
  }, [editing])
  const wigDelay = Math.abs(item.id.split('').reduce((a, c) => ((a * 31) + c.charCodeAt(0)) | 0, 7)) % 200
  return (
    <li
      ref={cardRef}
      className={css.feedCard}
      data-kind={item.kind}
      data-pinned={item.pinned || undefined}
      data-unread={read ? undefined : true}
      data-nav={editing ? undefined : item.sessionId || undefined}
      style={{ animationDelay: editing ? `${wigDelay}ms` : `${Math.min(index, 10) * REVEAL_STAGGER_MS}ms`, ['--wig' as string]: wig }}
      tabIndex={item.sessionId && !editing ? 0 : undefined}
      onClick={e => {
        if (editing) return
        if ((e.target as HTMLElement).closest('button, input, a, textarea')) return
        if (window.getSelection()?.toString()) return
        open()
      }}
      onKeyDown={e => {
        if (e.key === 'Enter' && !editing && e.target === e.currentTarget) open()
      }}
      onContextMenu={e => {
        e.preventDefault()
        if (editing) return
        if (suppressContext.current) { suppressContext.current = false; return }
        menuOpenRef.current?.('mouse')
      }}
      onPointerDown={e => {
        suppressContext.current = false
        cancelPress()
        if (editing || e.pointerType !== 'touch') return
        press.current = {
          x: e.clientX,
          y: e.clientY,
          // 300ms 长按触发同一 ⋯ 菜单（Today longPressDuration:300）
          timer: window.setTimeout(() => {
            press.current = null
            suppressContext.current = true
            menuOpenRef.current?.('touch')
          }, 300),
        }
      }}
      {...(() => {
        const glow = edgeGlowHandlers<HTMLLIElement>()
        return {
          onPointerMove: (e: ReactPointerEvent<HTMLLIElement>) => {
            const p = press.current
            if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) cancelPress()
            glow.onPointerMove(e)
          },
          onPointerLeave: (e: ReactPointerEvent<HTMLLIElement>) => {
            cancelPress()
            glow.onPointerLeave(e)
          },
        }
      })()}
      onPointerUp={cancelPress}
      onPointerCancel={cancelPress}
    >
      <span className={css.edgeLight} />
      <CardBoundary t={t}>
        <div className={css.feedHead}>
          {!read && !editing ? <span className={css.unreadDot} title={t('feed.unread')} /> : null}
          <span className={css.feedProvider} data-kind={item.kind}>
            <span className={css.feedKindIcon}>{KIND_ICON[item.kind]}</span>
            {item.source ?? t(`feed.kind.${item.kind}`)}
          </span>
          {wsName ? <span className={css.feedWs} title={item.cwd}>{wsName}</span> : null}
          <span className={css.feedTime}>{updatedLabel(item.at, now, t)}</span>
          {!editing ? (
            <CardMenu item={item} t={t} actions={actions} onDismiss={onDismiss} onDelete={onDelete} onFeedback={onFeedback} onPin={onPin} onAdjust={() => setAdjusting(true)} openRef={menuOpenRef} />
          ) : null}
        </div>
        <div className={css.feedContent}>
          <div className={css.feedTitle}>{item.title}</div>
          {item.body ? <FeedBody body={item.body} t={t} /> : null}
          {item.card ? <CardBody card={item.card} /> : null}
          {item.refs?.length ? (
            <div className={css.refRow}>
              {item.refs.map((r, i) => <span key={i} className={css.refChip}>{r}</span>)}
            </div>
          ) : null}
          <SuggestionChips item={item} t={t} actions={actions} />
          {adjusted ? <p className={css.adjustSaved}>{t('feed.adjustSaved')}</p> : null}
        </div>
      </CardBoundary>
      {/* 编辑模式纱层（Today edit-mode 复刻）：角上 ✕ 删除 + 底部渐变压「调整」CTA。
          纱层子元素自收 pointer-events；卡面其余手势在编辑态全关（上面 onClick/contextmenu 守卫）。 */}
      {editing ? (
        <span className={css.editScrim}>
          <button
            type="button"
            className={css.editDelete}
            data-armed={delArmed || undefined}
            title={delArmed ? t('feed.editDeleteConfirm') : t('feed.editDelete')}
            aria-label={delArmed ? t('feed.editDeleteConfirm') : t('feed.editDelete')}
            onClick={() => {
              if (delArmed) onDelete(item.id)
              else { setDelArmed(true); window.setTimeout(() => setDelArmed(false), 2600) }
            }}
          >✕</button>
          <span className={css.editPanel}>
            <button type="button" className={css.editCta} onClick={() => setAdjusting(true)}>
              {t('feed.adjust')}
            </button>
          </span>
        </span>
      ) : null}
      {/* 更新纱层（deepdive §7 UpdatingExistingCard）：回源刷新中旧内容不清空，
          卡面盖半透明白纱 + spinner + 状态文案，新数据原子替换。 */}
      {veiled ? (
        <span className={css.cardVeil} aria-hidden="true">
          <span className={css.veilSpin} />
          {t('feed.updating')}
        </span>
      ) : null}
      {adjusting ? (
        <AdjustModal item={item} t={t} onClose={saved => { setAdjusting(false); if (saved) setAdjusted(true) }} />
      ) : null}
    </li>
  )
}

/** 批次 kind → section-title 氛围类别（Today e7 映射表同款）。 */
const KIND_AMBIENT: Record<string, 'morning' | 'evening' | 'welcome' | 'guidance'> = {
  morning_brief: 'morning',
  evening_brief: 'evening',
  diary: 'evening',
  health_brief: 'evening',
  first_health_report: 'evening',
  weekly_health_report: 'evening',
  welcome: 'welcome',
  feature_intro: 'guidance',
}

/** 批次 kind → 本地化标题键（Today e_ 映射表同款；未知 kind 回落 batchId 原文）。 */
const KIND_TITLE: Record<string, string> = {
  morning_brief: 'batch.title.morning',
  evening_brief: 'batch.title.evening',
  diary: 'batch.title.diary',
  health_brief: 'batch.title.healthBrief',
  first_health_report: 'batch.title.firstHealth',
  weekly_health_report: 'batch.title.weeklyHealth',
  welcome: 'batch.title.welcome',
  feature_intro: 'batch.title.featureIntro',
}

/** 闪光粒子布局（解包 el[] 原值：位置/大小/延迟/时长/不透明度）。 */
const SPARKLES = [
  { left: '-4%', top: '-20%', size: 11, delay: 0.2, dur: 2.6, op: 0.75 },
  { left: '76%', top: '-22%', size: 13, delay: 1.1, dur: 2.8, op: 0.7 },
  { left: '90%', top: '62%', size: 10, delay: 1.9, dur: 2.5, op: 0.7 },
  { left: '18%', top: '82%', size: 9, delay: 2.6, dur: 2.4, op: 0.65 },
]
/** 氛围色组：morning=暖金（解包实值）；evening/guidance 走品牌紫粉（Mino 品牌对应）；welcome 无氛围。 */
const AMBIENT_COLORS: Record<string, string[]> = {
  morning: ['rgba(255,212,120,1)', 'rgba(255,180,90,1)', 'rgba(255,232,160,1)', 'rgba(255,196,110,1)'],
  evening: ['rgba(165,94,232,0.85)', 'rgba(236,111,184,0.8)', 'rgba(200,150,245,0.75)', 'rgba(180,110,220,0.8)'],
  guidance: ['rgba(120,178,255,1)', 'rgba(150,205,255,1)', 'rgba(90,160,255,1)', 'rgba(170,210,250,1)'],
}

/** 批次头闪光粒子（Today today-section-title-sparkle 同款 pop 动效）。 */
function Sparkles({ kind }: { kind: string }) {
  const colors = AMBIENT_COLORS[kind] ?? AMBIENT_COLORS.evening!
  return (
    <span className={css.titleAmbient} aria-hidden="true">
      {SPARKLES.map((p, i) => (
        <svg key={i} className={css.sparkle} viewBox="0 0 21 21" width={p.size} height={p.size}
          style={{ left: p.left, top: p.top, animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s`, ['--sp-op' as string]: p.op }}>
          <path fill={colors[i % colors.length]} d="M10.5 0.8 L11.9 7.2 C12.4 9.6 13.9 11.1 16.3 11.6 L20.2 10.5 L16.3 13 C13.9 13.5 12.4 15 11.9 17.4 L10.5 20.2 L9.1 17.4 C8.6 15 7.1 13.5 4.7 13 L0.8 10.5 L4.7 11.6 C7.1 11.1 8.6 9.6 9.1 7.2 Z" transform="rotate(10 10.5 10.5)" />
        </svg>
      ))}
    </span>
  )
}

/** 晨间太阳氛围（Today morning-bokeh：光晕脉动 + 11 道旋转光线 + 核心，32s 一圈）。 */
function MorningBokeh() {
  const rays = Array.from({ length: 11 }, (_, i) => i * (360 / 11))
  return (
    <span className={css.bokeh} aria-hidden="true">
      <svg viewBox="0 0 96 96" className={css.bokehSpin}>
        {rays.map(a => (
          <line key={a} x1="48" y1="14" x2="48" y2="4" stroke="rgba(255,180,90,.55)" strokeWidth="2.4" strokeLinecap="round" transform={`rotate(${a} 48 48)`} />
        ))}
      </svg>
      <span className={css.bokehHalo} />
      <span className={css.bokehCore} />
    </span>
  )
}

/**
 * 批次区标题（Today section-title 复刻：居中时间小字 + 标题 + 氛围粒子；
 * guidance 用引导标）。氛围动画滚出视口即暂停（Today ambient pause 同款）。
 */
function BatchTitle({ ambient, title, time }: { ambient?: string; title: string; time?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !ambient) return
    const io = new IntersectionObserver(entries => {
      for (const e of entries) el.dataset.paused = e.isIntersecting ? '' : 'true'
    }, { rootMargin: '80px' })
    io.observe(el)
    return () => io.disconnect()
  }, [ambient])
  return (
    <div ref={ref} className={css.batchHead} data-ambient={ambient || undefined}>
      {ambient === 'guidance'
        ? <span className={css.guidanceMark} aria-hidden="true">◈</span>
        : time ? <span className={css.batchHeadTime}>{time}</span> : null}
      <h3 className={css.batchHeadTitle}>
        {title}
        {ambient === 'morning' ? <MorningBokeh /> : ambient && ambient !== 'welcome' ? <Sparkles kind={ambient} /> : null}
      </h3>
    </div>
  )
}

/** 同一批次的卡片一组；label 已是本地化标题或原文；kind 是真实 batchKind（数据面）。 */
interface FeedGroup {
  key: string
  label: string
  kind?: string
  ambient?: 'morning' | 'evening' | 'welcome' | 'guidance'
  time?: string
  items: FeedItem[]
}

/** 渲染块：日期头（date.absolute「M月D日 · 周X」居中发丝标签）或一个批次。 */
type FeedBlock =
  | { type: 'day'; key: string; label: string }
  | { type: 'batch'; key: string; group: FeedGroup }

/**
 * 批次渲染状态机（today-feed-deepdive §1/§2/§8 复刻）：
 *   pending（场外停泊：内容已挂载于 -10000px，可测量不可见，占位锚保留滚动高度）
 *   → active（视口上下 2400px 内 reveal，整批原子进布局流 + 错峰入场动画）
 *   → recycled（批次整体飞出 3× 视口高：DOM 换等高占位，回窗即恢复）。
 * reveal 是单向的；回收可往返。小数据量（<~20 批）下回收基本不触发，机制保留以匹配长 feed。
 */
function BatchSection({ group, revealed, instant, veiled, editing, t, now, actions, readOf, markSeen, act, onNearReveal, registerAnchor, wsTitle }: {
  group: FeedGroup
  /** 已进场（布局流内）；false=场外停泊。 */
  revealed: boolean
  /** forceReveal（深链/胶囊直出）→ 不播入场动画。 */
  instant: boolean
  /** 回源刷新中 → 全卡盖更新纱层。 */
  veiled: boolean
  /** 编辑模式：wiggle + 纱层；导航/菜单手势关。 */
  editing: boolean
  t: Translate
  now: number
  actions: LoreActions
  readOf: (item: FeedItem) => boolean
  markSeen: (id: string) => void
  act: (id: string, patch: Partial<FeedItem> | null, call: () => Promise<unknown>) => void
  onNearReveal: (key: string) => void
  registerAnchor: (key: string, el: HTMLElement | null) => void
  /** cwd canonical path → 工作区显示名（connections 译名表；缺席查不到=不显示）。 */
  wsTitle: (cwd: string) => string | undefined
}) {
  const anchorRef = useRef<HTMLElement | null>(null)
  const contentRef = useRef<HTMLDivElement | null>(null)
  /** 实测高（停泊/激活都量）——占位与回收的基准；未测先用估值。 */
  const [heldH, setHeldH] = useState(BATCH_ESTIMATE_PX)
  const [recycled, setRecycled] = useState(false)
  /** 入场动画只播一遍（回收恢复不重播）。 */
  const [enterDone, setEnterDone] = useState(false)

  // 2400px 激活窗：锚进窗 → 原子 reveal（场外停泊 → 布局流）
  useEffect(() => {
    if (revealed) return
    const el = anchorRef.current
    if (!el) return
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        onNearReveal(group.key)
        io.disconnect()
      }
    }, { rootMargin: ACTIVATE_ROOT_MARGIN })
    io.observe(el)
    return () => io.disconnect()
  }, [revealed, group.key, onNearReveal])

  // ResizeObserver 量真实高（场外停泊态也在真实布局宽度下测量）
  useEffect(() => {
    const el = contentRef.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      const h = el.offsetHeight
      if (h > 0) setHeldH(h)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [revealed, recycled])

  // 卡回收（deepdive §8）：飞出 3× 视口高 → DOM 换等高占位（heldH 保 scrollTop 不抖）
  useEffect(() => {
    if (!revealed) return
    const el = anchorRef.current
    if (!el) return
    const io = new IntersectionObserver(entries => {
      for (const e of entries) setRecycled(!e.isIntersecting)
    }, { rootMargin: RECYCLE_ROOT_MARGIN })
    io.observe(el)
    return () => io.disconnect()
  }, [revealed])

  useEffect(() => {
    if (!revealed || instant || enterDone) return
    const timer = window.setTimeout(() => setEnterDone(true), 300 + group.items.length * REVEAL_STAGGER_MS)
    return () => window.clearTimeout(timer)
  }, [revealed, instant, enterDone, group.items.length])

  const pending = !revealed
  const content = (
    <>
      <BatchTitle ambient={group.ambient} title={group.label} time={group.time} />
      <ul className={css.feedList}>
        {group.items.map((item, i) => (
          <FeedCard
            key={item.id}
            item={item}
            index={i}
            veiled={veiled}
            editing={editing}
            t={t}
            now={now}
            actions={actions}
            read={readOf(item)}
            wsName={item.cwd ? wsTitle(item.cwd) : undefined}
            onSeen={markSeen}
            onDismiss={id => act(id, null, () => api.dismiss(id))}
            onDelete={id => act(id, null, () => api.deleteItem(id))}
            onFeedback={(id, signal) =>
              act(id, signal === 'not_interested' ? null : { feedback: signal }, () => api.feedback(id, signal))}
            onPin={(id, pinned) => act(id, { pinned }, () => api.setPin(id, pinned))}
          />
        ))}
      </ul>
    </>
  )
  return (
    <section
      ref={el => {
        anchorRef.current = el
        registerAnchor(group.key, el)
      }}
      className={css.feedGroup}
      data-batch-id={group.key}
      data-batch-kind={group.kind}
      data-batch-state={pending ? 'pending' : recycled ? 'recycled' : 'active'}
      data-batch-enter={pending ? undefined : instant ? 'instant' : enterDone ? 'done' : 'anim'}
      style={pending || recycled ? { height: heldH } : undefined}
      aria-busy={veiled || undefined}
    >
      {recycled ? null : (
        <div
          ref={el => {
            contentRef.current = el
            if (el) el.inert = pending
          }}
          className={pending ? css.batchPark : undefined}
          aria-hidden={pending || undefined}
        >{content}</div>
      )}
    </section>
  )
}

export function FeedTab({ t, summary, onChanged, onPatchItem, actions, renderSlot, refreshing }: { t: Translate; summary: Summary | null; onChanged: () => void; onPatchItem: (id: string, patch: Partial<FeedItem> | null) => void; actions: LoreActions; renderSlot?: LorePageProps['renderSlot']; refreshing?: boolean }) {
  const [draft, setDraft] = useState('')
  const [posting, setPosting] = useState(false)
  /** 批次状态机：key 进集合 = 已 reveal（单向）；forceReveal 的同时记 instant（不播入场动画）。 */
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(() => new Set())
  const instantReveal = useRef(new Set<string>())
  const [seenIds, setSeenIds] = useState<Set<string>>(new Set())
  const [watches, setWatches] = useState<Watch[]>([])
  /** 卡片编辑模式（Today wiggle）：纱层+角删+调整 CTA，与「自定义」槽位面板分开。 */
  const [editing, setEditing] = useState(false)
  /** 「自定义」偏好槽位面板（lore.page.customize 注入），官方同款模态。 */
  const [customizing, setCustomizing] = useState(false)
  /** 模态开着时 Esc 关闭。 */
  useEffect(() => {
    if (!customizing) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setCustomizing(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [customizing])
  /** null=日历连接器没装（路由 404）——日程进展卡整条隐藏。 */
  const [events, setEvents] = useState<CalEvent[] | null>(null)
  /** null=mino-brief 没装——候简报行整条隐藏。 */
  const [briefSlots, setBriefSlots] = useState<BriefSlot[] | null>(null)
  /** 连接面：各字段独立缺席（mcp=null 无服务器块、skills=null 不显示计数）；workspaces 只作 cwd→名译表。 */
  const [connections, setConnections] = useState<{ mcp: McpServerRow[] | null; workspaces: WorkspaceRow[] | null; skills: number | null } | null>(null)
  /** getLatestBriefPending 对应物：CTA 点到新简报落地（或超时）期间。 */
  const [briefFetching, setBriefFetching] = useState(false)
  const [hintDismissed, setHintDismissed] = useState(() => {
    try { return localStorage.getItem('mino-lore.widgetHint.dismissed') === '1' } catch { return false }
  })
  /** 批次锚（始终在场的 section：占位锚或内容锚）——已读 IO、胶囊位置 IO 都挂它。 */
  const batchRefs = useRef(new Map<string, HTMLElement>())
  /** 批次相对视口位置：未读胶囊按「视口上方未读批次数」计数。 */
  const [posMap, setPosMap] = useState<ReadonlyMap<string, 'above' | 'in' | 'below'>>(new Map())
  const now = useNow()

  /** 静默已读：本地记 seenIds 即时消点，后台标读不拉全量刷新。 */
  const markSeen = (id: string) => {
    setSeenIds(prev => {
      if (prev.has(id)) return prev
      const next = new Set(prev); next.add(id); return next
    })
    void api.markRead(id).catch(() => {})
  }
  const readOf = (item: FeedItem) => !!item.read || seenIds.has(item.id)

  useEffect(() => {
    void api.watches().then(r => setWatches(r.watches)).catch(() => {})
    void api.calendarDay(dayKey(new Date())).then(r => setEvents(r.events)).catch(() => setEvents(null))
    void api.briefPrefs().then(r => setBriefSlots(r.slots)).catch(() => setBriefSlots(null))
    void api.connections().then(r => setConnections({ mcp: r.mcp, workspaces: r.workspaces, skills: r.skills })).catch(() => setConnections(null))
  }, [summary])

  /** cwd（canonical path）→ 工作区显示名；无表/查不到时 undefined → 卡片不显示。 */
  const wsTitle = useMemo(() => {
    const m = new Map((connections?.workspaces ?? []).map(w => [w.path, w.title]))
    return (cwd: string) => m.get(cwd)
  }, [connections])

  /** 取稿等待态：新简报卡落地（对应 kind 出现在今日 items）或 120s 超时后清掉。 */
  useEffect(() => {
    if (!briefFetching) return
    const today = dayKey(new Date())
    if (summary?.items.some(i => i.batchKind && Object.values(BRIEF_KIND).includes(i.batchKind) && dayKey(new Date(i.at)) === today)) {
      setBriefFetching(false)
      return
    }
    const timer = setTimeout(() => setBriefFetching(false), 120_000)
    return () => clearTimeout(timer)
  }, [briefFetching, summary])

  const { blocks, batchList, batchKeys, windowed } = useMemo(() => {
    if (!summary) return { blocks: [] as FeedBlock[], batchList: [] as FeedGroup[], batchKeys: new Set<string>(), windowed: false }
    const cutoff = Date.now() - WINDOW_DAYS * 86_400_000
    const items = summary.items.filter(i => new Date(i.at).getTime() >= cutoff)
    const dayMap = new Map<string, { day: string; label: string; groups: FeedGroup[] }>()
    const groupMap = new Map<string, Map<string, FeedGroup>>()
    for (const item of items) {
      const day = dayKey(new Date(item.at))
      const batch = batchOf(item.at)
      // 分组键：显式 batchKind/batchId 的成批产出优先生成批次组，否则回落时段桶。
      const gkey = item.batchId || item.batchKind ? `批|${item.batchKind ?? ''}|${item.batchId ?? ''}` : batch
      const kindTitle = item.batchKind ? KIND_TITLE[item.batchKind] : undefined
      const label = item.batchKind
        ? (kindTitle ? t(kindTitle) : item.batchKind)
        : item.batchId ?? t(`feed.group.${batch}`)
      const ambient = item.batchKind ? KIND_AMBIENT[item.batchKind] : undefined
      let groups = groupMap.get(day)
      if (!groups) { groups = new Map(); groupMap.set(day, groups) }
      const g = groups.get(gkey) ?? { key: gkey, label, kind: item.batchKind, ambient, items: [] }
      g.items.push(item)
      const at = hhmm(item.at)
      if (!g.time || at > g.time) g.time = at
      groups.set(gkey, g)
    }
    for (const [day, groups] of groupMap) {
      const d = new Date(`${day}T00:00:00`)
      const weekday = t(`date.weekday.${['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][d.getDay()]}`)
      const list = [...groups.values()]
      // 语义批次在前（对齐 Today 批次装配顺序），时段桶在后；同类内按组内最新时间倒序。
      list.sort((a, b) => Number(!!b.ambient) - Number(!!a.ambient) || (b.time ?? '').localeCompare(a.time ?? ''))
      dayMap.set(day, {
        day,
        label: t('date.dayHeader', { month: d.getMonth() + 1, day: d.getDate(), weekday }),
        groups: list,
      })
    }
    const sortedDays = [...dayMap.values()].sort((a, b) => b.day.localeCompare(a.day))
    /* 置顶卡收进合成的首节批次（Today pinned-section：置顶不是组内排序，是独立首节）。 */
    const pinnedItems: FeedItem[] = []
    for (const day of sortedDays) {
      day.groups = day.groups.filter(g => {
        pinnedItems.push(...g.items.filter(i => i.pinned))
        g.items = g.items.filter(i => !i.pinned)
        return g.items.length > 0
      })
    }
    const blocks: FeedBlock[] = []
    const batchList: FeedGroup[] = []
    if (pinnedItems.length) {
      pinnedItems.sort((a, b) => String(b.at).localeCompare(String(a.at)))
      const pg: FeedGroup = { key: '置顶', label: t('feed.group.pinned'), items: pinnedItems, time: hhmm(pinnedItems[0]!.at) }
      blocks.push({ type: 'batch', key: pg.key, group: pg })
      batchList.push(pg)
    }
    for (const day of sortedDays) {
      if (!day.groups.length) continue
      blocks.push({ type: 'day', key: `day|${day.day}`, label: day.label })
      for (const g of day.groups) {
        blocks.push({ type: 'batch', key: g.key, group: g })
        batchList.push(g)
      }
    }
    return {
      blocks,
      batchList,
      batchKeys: new Set(batchList.map(g => g.key)),
      windowed: items.length < summary.items.length,
    }
  }, [summary, t])

  /** 批次锚注册：BatchSection 的 section（占位锚/内容锚同一元素）。 */
  const registerAnchor = useCallback((key: string, el: HTMLElement | null) => {
    if (el) batchRefs.current.set(key, el)
    else batchRefs.current.delete(key)
  }, [])

  /** 批次 reveal：instant=true 为深链/胶囊直出（原子挂载、跳过入场动画）。 */
  const revealBatch = useCallback((key: string, instant: boolean) => {
    if (instant) instantReveal.current.add(key)
    setRevealed(prev => prev.has(key) ? prev : new Set(prev).add(key))
  }, [])
  const onNearReveal = useCallback((key: string) => revealBatch(key, false), [revealBatch])

  /** scrollToSection 的批次激活器（deepdive §4 revealBatch）：目标存在但停泊 → 原子 reveal。 */
  const batchKeysRef = useRef(batchKeys)
  batchKeysRef.current = batchKeys
  useEffect(() => registerBatchActivator(batchId => {
    if (!batchKeysRef.current.has(batchId)) return false
    revealBatch(batchId, true)
    return true
  }), [revealBatch])

  /**
   * 深链入口（deepdive §4 网页兜底）：?batchId= / ?cardId=。
   * batchId 参数先按组 key 直配、再按卡的真实 batchId 解析；cardId 按卡 id 解析。
   * 宿主桥 todayPage.scrollToSection CustomEvent 协议插件侧尚无入口——待宿主协议。
   */
  const deepLinked = useRef(false)
  useEffect(() => {
    if (deepLinked.current || !summary) return
    deepLinked.current = true
    const q = new URLSearchParams(window.location.search)
    const rawBatch = q.get('batchId')
    const cardId = q.get('cardId')
    if (!rawBatch && !cardId) return
    const g = batchList.find(g =>
      g.key === rawBatch
      || (rawBatch ? g.items.some(i => i.batchId === rawBatch) : false)
      || (cardId ? g.items.some(i => i.id === cardId) : false))
    if (g || rawBatch) scrollToSection({ batchId: g?.key ?? rawBatch ?? '' }, 'auto')
  }, [summary, batchList])

  /**
   * 批次级已读（Today scroll-spy 复刻，today-feed-deepdive §2）：粒度=批次不是单卡；
   * 批次容器在扣除顶部 ~100px 浮层后的视口区露出 ≥10% 高度或 ≥100px 即整批算看过。
   * IO 阈值按每批实测高度算 [0, min(0.1, 100/h)]；ResizeObserver 盯高度变化重绑重测。
   * 只盯已进布局流的批次（data-batch-state="active"）——停泊/回收不参与判读。
   */
  useEffect(() => {
    const disposers: (() => void)[] = []
    for (const g of batchList) {
      if (!g.items.some(i => !readOf(i))) continue
      const el = batchRefs.current.get(g.key)
      if (!el || el.dataset.batchState !== 'active') continue
      let io: IntersectionObserver | null = null
      let done = false
      const ro = new ResizeObserver(() => { if (!done) bind() })
      const bind = () => {
        io?.disconnect()
        const h = el.getBoundingClientRect().height
        if (h <= 0) return
        const thr = Math.min(0.1, 100 / h)
        io = new IntersectionObserver(entries => {
          if (done) return
          if (entries.some(e => e.intersectionRatio >= thr)) {
            done = true
            for (const i of g.items) if (!readOf(i)) markSeen(i.id)
            io?.disconnect()
            ro.disconnect()
          }
        }, { rootMargin: '-100px 0px 0px 0px', threshold: [0, thr] })
        io.observe(el)
      }
      bind()
      ro.observe(el)
      disposers.push(() => { done = true; io?.disconnect(); ro.disconnect() })
    }
    return () => { for (const d of disposers) d() }
  }, [batchList, summary, seenIds, revealed])

  /**
   * 批次相对视口位置（above/in/below）——未读胶囊计数 = 视口上方的未读批次数
   * （不是卡片数、不是总未读）。上方判定用 IO 条目的几何：非相交且 bottom 在
   * 观察带上缘（-72px 顶偏，对齐胶囊 72px scrollMargin）之上。
   */
  useEffect(() => {
    const io = new IntersectionObserver(entries => {
      setPosMap(prev => {
        let changed = false
        const next = new Map(prev)
        for (const e of entries) {
          const k = (e.target as HTMLElement).dataset.batchId
          if (!k) continue
          const top = e.rootBounds?.top ?? 0
          const pos = e.isIntersecting ? 'in' : e.boundingClientRect.bottom < top ? 'above' : 'below'
          if (next.get(k) !== pos) { next.set(k, pos); changed = true }
        }
        return changed ? next : prev
      })
    }, { rootMargin: '-72px 0px 0px 0px' })
    for (const el of batchRefs.current.values()) io.observe(el)
    return () => io.disconnect()
  }, [blocks])

  /** 视口上方的未读批次（文档序）；胶囊点击滚到离视口最近的那个。 */
  const aboveUnread = batchList.filter(g => posMap.get(g.key) === 'above' && g.items.some(i => !readOf(i)))
  const nearestUnread = aboveUnread.length > 0 ? aboveUnread[aboveUnread.length - 1] : undefined

  const submit = async () => {
    const title = draft.trim()
    if (!title || posting) return
    setPosting(true)
    try {
      await api.postItem(title)
      setDraft('')
      onChanged()
    } catch { /* 失败保留草稿 */ } finally {
      setPosting(false)
    }
  }

  /** 卡片操作先乐观落本地、再后台回源（Today 即时性同款）；失败靠下一次回源修正。 */
  const act = (id: string, patch: Partial<FeedItem> | null, call: () => Promise<unknown>) => {
    onPatchItem(id, patch)
    void call().finally(onChanged)
  }

  if (!summary) return <Loading label={t('loading.aria')} />
  return (
    <div>
      {events !== null ? <CardBoundary t={t}><EventsCard events={events} t={t} now={now} actions={actions} /></CardBoundary> : null}

      {connections && (connections.mcp !== null || connections.skills !== null) ? (
        <CardBoundary t={t}><ConnectionsCard servers={connections.mcp} skills={connections.skills} t={t} /></CardBoundary>
      ) : null}

      <h2 className={css.sectionTitle} id="lore-schedule">
        {t('section.routines')}
        <button type="button" className={css.linkButton} onClick={actions.openSchedules}>{t('section.scheduleAll')} →</button>
      </h2>
      <ScheduleList cards={summary.schedules} t={t} onChanged={onChanged} limit={3} actions={actions} />

      {briefSlots !== null ? (
        <CardBoundary t={t}>
          <LatestBrief
            t={t}
            slots={briefSlots}
            items={summary.items}
            creating={briefFetching}
            onFetch={() => {
              setBriefFetching(true)
              // 'mino-brief' 是 canonical 会话 id（brief 插件启动即建、定时投递也投它），
              // 不是 preset 名——prefs 200 时它必然存在（路由注册在会话创建之后）。
              void actions.sendPrompt('mino-brief', t('brief.fetchPrompt'))
                .then(ok => { if (!ok) setBriefFetching(false) })
            }}
          />
        </CardBoundary>
      ) : null}

      <CardBoundary t={t}>
        <WidgetSection
          t={t}
          watches={watches}
          schedules={summary.schedules}
          actions={actions}
          hintDismissed={hintDismissed}
          onDismissHint={() => { setHintDismissed(true); try { localStorage.setItem('mino-lore.widgetHint.dismissed', '1') } catch { /* 私密模式写不进就算了 */ } }}
          onChanged={() => { void api.watches().then(r => setWatches(r.watches)).catch(() => {}) }}
        />
      </CardBoundary>

      <div className={css.sectionRow}>
        <h2 className={css.sectionTitle} id="lore-feed">
          {t('section.feed')}
          {summary.items.some(i => !readOf(i)) ? (
            <button
              type="button"
              className={css.linkButton}
              onClick={() => {
                // 乐观全读：本地先消点，后台标读。
                setSeenIds(prev => new Set([...prev, ...summary.items.map(i => i.id)]))
                void api.markRead().then(onChanged).catch(() => {})
              }}
            >
              {t('feed.readAll')}
            </button>
          ) : null}
        </h2>
        <div className={css.quickAdd}>
          <input
            className={css.quickInput}
            value={draft}
            placeholder={t('feed.addPlaceholder')}
            aria-label={t('feed.addPlaceholder')}
            onChange={e => setDraft(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) void submit() }}
          />
          <button type="button" className={css.quickButton} disabled={!draft.trim() || posting} onClick={() => void submit()}>
            {posting ? t('feed.posting') : t('feed.add')}
          </button>
        </div>
      </div>

      {nearestUnread && !editing ? (
        <button
          type="button"
          className={css.unreadPill}
          aria-live="polite"
          onClick={() => {
            // 点击 = 标记视口上方未读批次已读 + 滚到最近的未读批次（Today 先标读后滚，deepdive §3）。
            for (const g of aboveUnread) for (const i of g.items) if (!readOf(i)) markSeen(i.id)
            scrollToSection({ batchId: nearestUnread.key })
          }}
        ><span className={css.unreadPillIcon}>↑</span>{aboveUnread.length > 1
          ? t('feed.newBatches', { count: aboveUnread.length })
          : t('feed.newBatchOf', { label: nearestUnread.label })}</button>
      ) : null}

      <div className={css.customizeRow}>
        <button
          type="button"
          className={css.miniButton}
          data-active={editing || undefined}
          onClick={() => setEditing(v => !v)}
        >{editing ? t('customize.done') : t('feed.editMode')}</button>
        <button
          type="button"
          className={css.miniButton}
          data-active={customizing || undefined}
          onClick={() => setCustomizing(v => !v)}
        >{t('customize.edit')}</button>
      </div>
      {customizing ? (
        /* 「自定义」= Today 编辑早晚报同款模态：scrim + 34px blur 卡 + 右上 ✕ + Esc。 */
        <div className={css.modalScrim} onClick={() => setCustomizing(false)}>
          <div
            className={css.modalCard}
            role="dialog"
            aria-modal="true"
            aria-label={t('customize.edit')}
            onClick={e => e.stopPropagation()}
          >
            <button
              type="button"
              className={css.modalClose}
              aria-label={t('feed.cancel')}
              onClick={() => setCustomizing(false)}
            >✕</button>
            {renderSlot?.('lore.page.customize', {}, {
              fallback: <div className={css.emptyPanel}><p className={css.emptyText}>{t('customize.empty')}</p></div>,
            }) ?? <div className={css.emptyPanel}><p className={css.emptyText}>{t('customize.empty')}</p></div>}
          </div>
        </div>
      ) : null}
      {summary.items.length === 0 ? (
        <div className={css.emptyPanel}>
          {/* Today 空态 = 3 张倾斜 widget 缩影（230px 帧、-8°/0°/+7°） */}
          <div className={css.emptyPreview} aria-hidden="true">
            {[
              { shift: '-164px', tilt: '-8deg', w: ['sm', 'md', 'lg'] },
              { shift: '0px', tilt: '0deg', w: ['md', 'lg', 'sm'] },
              { shift: '164px', tilt: '7deg', w: ['lg', 'sm', 'md'] },
            ].map((m, i) => (
              <div key={i} className={css.emptyMini} style={{ ['--shift' as string]: m.shift, ['--tilt' as string]: m.tilt }}>
                {m.w.map((w, j) => <span key={j} className={css.emptyMiniBar} data-w={w} />)}
              </div>
            ))}
          </div>
          <div className={css.emptyTitle}>{t('feed.empty.title')}</div>
          <p className={css.emptyText}>{t('feed.empty.body')}</p>
          <button type="button" className={css.latestBriefCta} onClick={() => void actions.newChat()}>{t('hero.chat')}</button>
        </div>
      ) : (
        <div className={css.feedBlocks} data-editing={editing || undefined}>
          {blocks.map(block => block.type === 'day' ? (
            <h2 key={block.key} className={css.dayHead}>{block.label}</h2>
          ) : (
            <BatchSection
              key={block.key}
              group={block.group}
              revealed={revealed.has(block.group.key)}
              instant={instantReveal.current.has(block.group.key)}
              veiled={!!refreshing}
              editing={editing}
              t={t}
              now={now}
              actions={actions}
              readOf={readOf}
              markSeen={markSeen}
              act={act}
              onNearReveal={onNearReveal}
              registerAnchor={registerAnchor}
              wsTitle={wsTitle}
            />
          ))}
        </div>
      )}
      {summary.items.length > 0 ? <p className={css.feedEnd}>{t(windowed ? 'feed.window' : 'feed.end')}</p> : null}
    </div>
  )
}
