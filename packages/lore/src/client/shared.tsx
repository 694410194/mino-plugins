/**
 * mino-lore 的共享小组件：时钟 hook、相对时间格式化、骨架屏、滚动落点高亮。
 * 纯展示 —— 数据都从 props 进来。
 */
import { Component, useEffect, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import css from './lore.module.css'

/** 与 LorePage.Translate 同形的本地声明——shared 不反向 import 页面组件。 */
export type TranslateFn = (key: string, params?: Record<string, string | number>) => string

/**
 * 共享相对时间钟（Today 模块 288230 复刻）：全页一个 timer，
 * 按「下一个标签翻转点」唤醒——所有相对时间标签都按分钟粒度翻转，
 * 所以下一个翻转点 = 下一个分钟边界（+80ms 越过计时精度差）；不再是每个组件各挂 30s 轮询。
 */
const nowSubs = new Set<(now: number) => void>()
let nowTimer: number | undefined
function armNowClock(): void {
  if (nowTimer !== undefined || nowSubs.size === 0) return
  const wait = 60_000 - (Date.now() % 60_000) + 80
  nowTimer = window.setTimeout(() => {
    nowTimer = undefined
    const n = Date.now()
    for (const fn of nowSubs) fn(n)
    armNowClock()
  }, wait)
}
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    nowSubs.add(setNow)
    armNowClock()
    return () => {
      nowSubs.delete(setNow)
      if (nowSubs.size === 0 && nowTimer !== undefined) {
        clearTimeout(nowTimer)
        nowTimer = undefined
      }
    }
  }, [])
  return now
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

/** HH:mm 本地时间。 */
export function hhmm(isoOrMs: string | number | undefined): string {
  if (isoOrMs === undefined) return ''
  const d = typeof isoOrMs === 'number' ? new Date(isoOrMs) : new Date(isoOrMs)
  if (Number.isNaN(d.getTime())) return ''
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

/** YYYY-MM-DD 本地日期键（与 host dayKey 一致）。 */
export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

/** 动态卡按 Today 的简报批次分桶：晨间（05-12）/下午（12-18）/晚间（18-05）。 */
export function batchOf(iso: string): 'morning' | 'afternoon' | 'evening' {
  const h = new Date(iso).getHours()
  if (h >= 5 && h < 12) return 'morning'
  if (h >= 12 && h < 18) return 'afternoon'
  return 'evening'
}

/** 相对时间（本地化）：刚刚 / N 分钟前 / N 小时前 / M/D HH:mm（跨天带日期）。 */
export function relTime(iso: string, nowMs: number, t: TranslateFn): string {
  const ms = new Date(iso).getTime()
  if (Number.isNaN(ms)) return ''
  const diff = nowMs - ms
  if (diff < 60_000) return t('rel.now')
  if (diff < 3_600_000) return t('rel.minutes', { count: Math.floor(diff / 60_000) })
  if (diff < 86_400_000) return t('rel.hours', { count: Math.floor(diff / 3_600_000) })
  const d = new Date(iso)
  return `${d.getMonth() + 1}/${d.getDate()} ${hhmm(iso)}`
}

/** 任务时长：Ns / N分Ns / N时N分Ns。 */
export function durationText(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000))
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m${s % 60 ? `${s % 60}s` : ''}`
  const h = Math.floor(m / 60)
  return `${h}h${m % 60 ? `${m % 60}m` : ''}`
}

/** 区块加载骨架屏（Today skeleton 对应物）：role=status + aria-busy + shimmer 行。 */
export function Loading({ label, rows = 3 }: { label: string; rows?: number }) {
  return (
    <div className={css.skeletonWrap} role="status" aria-busy="true" aria-label={label}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={css.skeletonRow} style={{ animationDelay: `${i * 90}ms` }} />
      ))}
      <span className={css.srOnly}>{label}</span>
    </div>
  )
}

/**
 * scrollToSection 深链状态机（Today 复刻，today-feed-deepdive §4）：
 * 32ms tick 找目标——目标在场但停泊（data-batch-state="pending"，场外 -10000px）
 * 就先调批次激活器 forceReveal 原子挂载（跳过入场动画），下个 tick 布局稳定后再滚；
 * 找到 → scrollIntoView → data-lore-section-highlight 置位 1600ms；
 * 任何用户滚动意图（wheel/touchstart/方向键/PageUp/PageDown/Home/End/空格）立即取消。
 * 总预算 25s。数据面无分页游标（api.summary 全量返回），不存在 fetchNextPage 分支。
 */
export interface ScrollTarget {
  id?: string
  batchId?: string
}
const SCROLL_TICK_MS = 32
const SCROLL_BUDGET_MS = 25_000
const HIGHLIGHT_MS = 1_600
const SCROLL_INTENT_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End', ' '])

/**
 * 批次激活器（deepdive §4 revealBatch 对应物）：目标批次存在但还停在场外时调用，
 * 实现方原子 reveal 该批；返回是否认识该批次。FeedTab 注册。
 */
const batchActivators = new Set<(batchId: string) => boolean>()
export function registerBatchActivator(fn: (batchId: string) => boolean): () => void {
  batchActivators.add(fn)
  return () => { batchActivators.delete(fn) }
}

let scrollGen = 0
export function scrollToSection(target: ScrollTarget, behavior: ScrollBehavior = 'smooth'): void {
  const gen = ++scrollGen
  const deadline = Date.now() + SCROLL_BUDGET_MS
  const find = (): HTMLElement | null =>
    (target.id ? document.getElementById(target.id) : null)
    ?? (target.batchId
      ? document.querySelector<HTMLElement>(`[data-batch-id="${CSS.escape(target.batchId)}"]`)
      : null)

  const cleanup = () => {
    window.clearInterval(tick)
    window.removeEventListener('wheel', cancel, true)
    window.removeEventListener('touchstart', cancel, true)
    window.removeEventListener('keydown', onKey, true)
  }
  const cancel = () => { if (gen === scrollGen) cleanup() }
  const onKey = (e: KeyboardEvent) => { if (SCROLL_INTENT_KEYS.has(e.key)) cancel() }

  const tick = window.setInterval(() => {
    if (gen !== scrollGen) { cleanup(); return }
    const el = find()
    if (el) {
      // 目标锚在场但批次还停泊在场外：原子 reveal（跳过入场动画），
      // 下个 tick（≥一帧）布局稳定后再滚。
      if (el.dataset.batchState === 'pending' && target.batchId) {
        for (const activate of batchActivators) activate(target.batchId)
        return
      }
      cleanup()
      el.scrollIntoView({ behavior, block: 'start' })
      el.setAttribute('data-lore-section-highlight', '')
      window.setTimeout(() => el.removeAttribute('data-lore-section-highlight'), HIGHLIGHT_MS)
      return
    }
    // 目标不在列表（不存在）：预算耗尽即放弃——没有可翻的下一页。
    if (Date.now() > deadline) cleanup()
  }, SCROLL_TICK_MS)

  window.addEventListener('wheel', cancel, true)
  window.addEventListener('touchstart', cancel, true)
  window.addEventListener('keydown', onKey, true)
}

/**
 * Today 卡片的指针追光（解包 TOHVBq 协议）：pointer 相对卡心求方位角写
 * --cursor-angle，按到最近边的归一化距离写 --edge-proximity（>0.3 才显光，
 * 离开归零）。事件挂在卡根元素上，CSS 里 .edgeLight 子层消费这两个 var。
 */
export function edgeGlowHandlers<E extends HTMLElement>(): {
  onPointerMove: (e: ReactPointerEvent<E>) => void
  onPointerLeave: (e: ReactPointerEvent<E>) => void
} {
  return {
    onPointerMove(e) {
      const el = e.currentTarget
      const r = el.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      const deg = (Math.atan2(y - r.height / 2, x - r.width / 2) * 180) / Math.PI
      const edge = Math.min(x, r.width - x, y, r.height - y)
      const proximity = Math.max(0, 1 - edge / (0.45 * Math.min(r.width, r.height)))
      el.style.setProperty('--cursor-angle', `${deg}deg`)
      el.style.setProperty('--edge-proximity', String(Math.max(0, (proximity - 0.3) / 0.7)))
    },
    onPointerLeave(e) {
      e.currentTarget.style.setProperty('--edge-proximity', '0')
    },
  }
}

/** 指标色阶（Today F-02 实读值）：<=0或非数 → 灰，<30 → 橙，<=60 → 蓝，>60 → 青。 */
export function metricColor(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '#a8afb7'
  if (value < 30) return '#ff8a00'
  if (value <= 60) return '#2f95ed'
  return '#08bfa5'
}

/** 尝试把 metric 卡 value 解析成数字（「86」/「86.5」/「-3」都算，带单位的返回 null）。 */
export function metricNumber(value: string): number | null {
  const v = Number(value.trim())
  return Number.isFinite(v) && value.trim() !== '' ? v : null
}

/**
 * 卡片级错误边界（Today data-today-card-fallback 对应物）：
 * 单卡渲染挂掉不炸整个信息流，局部显示兜底 + 重试。
 */
interface CardBoundaryProps {
  t: TranslateFn
  children: ReactNode
}
interface CardBoundaryState {
  failed: boolean
}
export class CardBoundary extends Component<CardBoundaryProps, CardBoundaryState> {
  override state: CardBoundaryState = { failed: false }
  static getDerivedStateFromError(): CardBoundaryState {
    return { failed: true }
  }
  override render(): ReactNode {
    if (this.state.failed) {
      return (
        <div className={css.cardFallback} data-lore-card-fallback="error" role="alert">
          <span className={css.cardFallbackTitle}>{this.props.t('card.error')}</span>
          <button
            type="button"
            className={css.miniButton}
            onClick={() => this.setState({ failed: false })}
          >{this.props.t('card.retry')}</button>
        </div>
      )
    }
    return this.props.children
  }
}
