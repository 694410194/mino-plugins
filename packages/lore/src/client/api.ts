/** mino-lore 客户端的 API 面：本插件路由 + 兄弟插件各自的公开路由。 */

export interface Suggestion {
  label: string
  prompt: string
}

/** 结构化卡体（自有 schema 枚举）。 */
export type FeedCardBlock =
  | { type: 'list'; items: string[] }
  | { type: 'metric'; value: string; unit?: string; delta?: string }
  | { type: 'metrics'; items: { label: string; value: string }[] }
  | { type: 'progress'; done: number; total: number; label?: string }
  | { type: 'bars'; title?: string; items: { label: string; value: string; ratio: number; badge?: string; hot?: boolean }[] }
  | { type: 'grid'; items: { title: string; text: string }[] }
  | { type: 'callout'; title?: string; text: string }

export type FeedCard = FeedCardBlock | { type: 'blocks'; items: FeedCardBlock[] }

export interface FeedItem {
  id: string
  kind: 'note' | 'result' | 'moment'
  title: string
  body?: string
  at: string
  sessionId?: string
  source?: string
  suggestions?: Suggestion[]
  /** 生成方给的批次标签；同批卡片并成一组显示。 */
  batchId?: string
  /** 批次语义类别（morning_brief/evening_brief/diary…）——有它批次头显示正式标题。 */
  batchKind?: string
  pinned?: boolean
  feedback?: 'up' | 'down' | 'not_interested'
  /** 结构化卡体；缺省就是普通文字卡。 */
  card?: FeedCard
  /** 来源/引用小标签——卡片底部的引用丸。 */
  refs?: string[]
  /** 已读时间；缺省=未读。 */
  read?: string
  /** 来源会话的 cwd（持久化维度）——客户端拿它对照工作区表出显示名。 */
  cwd?: string
}

/** /connections 路由的 MCP 行：宿主 mcpManager.list 的投影。 */
export interface McpServerRow {
  name: string
  configured: boolean
  state: string
  tools?: number
  error?: string
}

/** /connections 路由的工作区行：canonical path → 显示 title。 */
export interface WorkspaceRow {
  path: string
  title: string
}

export interface ScheduleCard {
  id: string
  title: string
  kind: string
  status: 'active' | 'paused' | 'ended'
  nextAt?: string
  running?: boolean
  lastDeliveredAt?: string
}

export interface Summary {
  ok: boolean
  now: string
  today: string
  items: FeedItem[]
  schedules: ScheduleCard[]
  diaries: { count: number; latest: string | null; todayHasDiary: boolean }
  stats?: { feedCount: number; diaryDays: number; oldestAt: string | null }
  /** 专注模式：开着时主动型会话被闸安静。 */
  focus?: { on: boolean; since: string | null }
}

export interface DiaryListRow {
  date: string
  updatedAt: string
  count: number
  preview: string
}

export interface DiaryEntry {
  at: string
  text: string
  sessionId?: string
}

export interface Watch {
  id: string
  topic: string
  prompt?: string
  scheduleId?: string | null
  enabled: boolean
  at: string
}

/** 日历连接器 /api/day 的事件行（mino-connector-calendar 自己的公开面）。 */
export interface CalEvent {
  summary: string
  /** 'YYYY-MM-DD HH:MM' 或 'YYYY-MM-DD'（allDay）。 */
  start: string
  end: string
  location: string
  allDay: boolean
}

/** mino-brief /api/prefs 的槽位行（早晚便条插件自己的公开面）。 */
export interface BriefSlot {
  slot: 'morning' | 'evening' | string
  title: string
  enabled: boolean
  hasEntry: boolean
  time: string
  preference: string
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: 'no-store' })
  if (!res.ok) throw new Error(`${res.status}`)
  return await res.json() as T
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`${res.status}`)
  return await res.json() as T
}

export const api = {
  summary: () => getJson<Summary>('/mino-lore/api/summary'),
  postItem: (title: string, kind: FeedItem['kind'] = 'note') => postJson<{ ok: boolean }>('/mino-lore/api/item', { title, kind }),
  dismiss: (id: string) => postJson<{ ok: boolean }>('/mino-lore/api/dismiss', { id }),
  /** 真删一条动态（dismiss 只是划出视野）。 */
  deleteItem: (id: string) => postJson<{ ok: boolean }>('/mino-lore/api/item/delete', { id }),
  /** 卡片反馈：up/down 留信号；not_interested 顺带划掉。 */
  feedback: (id: string, signal: 'up' | 'down' | 'not_interested') =>
    postJson<{ ok: boolean }>('/mino-lore/api/item/feedback', { id, signal }),
  /** 「调整卡片」自由文本：生成方按 source 取回并折进下次产出。 */
  adjust: (id: string, note: string) => postJson<{ ok: boolean }>('/mino-lore/api/item/adjust', { id, note }),
  /** 置顶开关。 */
  setPin: (id: string, pinned: boolean) => postJson<{ ok: boolean; pinned: boolean }>('/mino-lore/api/item/pin', { id, pinned }),
  /** 标已读：单条或全部。 */
  markRead: (id?: string) => postJson<{ ok: boolean }>('/mino-lore/api/item/read', id ? { id } : { all: true }),
  /** 定时任务暂停/恢复（id + 目标状态）。 */
  setScheduleActive: (id: string, active: boolean) => postJson<{ ok: boolean }>('/mino-lore/api/schedule/edit', { id, active }),
  diaries: () => getJson<{ ok: boolean; dates: DiaryListRow[] }>('/mino-lore/api/diaries'),
  diary: (date: string) => getJson<{ ok: boolean; date: string; entries: DiaryEntry[] }>(`/mino-lore/api/diary?date=${encodeURIComponent(date)}`),
  addDiary: (text: string, date?: string) => postJson<{ ok: boolean; date: string }>('/mino-lore/api/diary', { text, date }),
  deleteDiaryEntry: (date: string, at: string) => postJson<{ ok: boolean }>('/mino-lore/api/diary/delete', { date, at }),
  /** 追踪中的主题（live widget 对应物）。 */
  watches: () => getJson<{ ok: boolean; watches: Watch[] }>('/mino-lore/api/watches'),
  /** 撤掉一条追踪（连它的定时日程一起）。 */
  deleteWatch: (id: string) => postJson<{ ok: boolean }>('/mino-lore/api/watch/delete', { id }),
  /** 语音笔记清单（voice-notes 自己的路由）；插件不在 → 404 由调用方转隐藏态。 */
  voiceNotes: () => getJson<{ notes?: { id: string }[] }>('/mino-voice-notes/api/list'),
  /** 日历连接器自己的路由（日程进展卡数据源）；插件不在 → 404 由调用方转「隐藏」态。 */
  calendarDay: (date: string) => getJson<{ ok: boolean; date: string; events: CalEvent[] }>(`/mino-connector-calendar/api/day?date=${date}`),
  /** mino-brief 自己的路由（候简报行数据源）；插件不在 → 404 由调用方转「隐藏」态。 */
  briefPrefs: () => getJson<{ ok: boolean; slots: BriefSlot[] }>('/mino-brief/api/prefs'),
  /** 连接面：MCP 服务器 + 工作区译名表 + 技能计数；面缺席时字段为 null → 调用方隐藏对应区块。 */
  connections: () => getJson<{ ok: boolean; mcp: McpServerRow[] | null; workspaces: WorkspaceRow[] | null; skills: number | null }>('/mino-lore/api/connections'),
  /** 专注模式开关。 */
  setFocus: (on: boolean) => postJson<{ ok: boolean; focus: { on: boolean; since: string | null } }>('/mino-lore/api/focus', { on }),
}
