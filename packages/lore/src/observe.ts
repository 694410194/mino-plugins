/**
 * mino-lore 事件归集层（宿主半边，全部走官方可选缝，缺席即降级）：
 *
 * - `session/event`：主动脉——approval/asked+decided、job/settled、
 *   deliverables/presented、team/member、team/task、session/title、
 *   agent-preset/selected 出卡；turn/step/user/assistant/tool/job/
 *   command/inbox.spliced/llm-retry/workspace 系计数喂摘要；
 *   compaction/summary、goal/change、permission/preset、plan/mode、
 *   command/done(error) 低频出卡。
 * - `schedule/changed`：无载荷通知，每次重拉 catalog 自己 diff
 *   （被拒绝的批量也会发，不能当增量；`schedule/change` 日志事件
 *   是历史 v1 哑件，不接）。
 * - `subagent/end`：后台任务完成卡（start 不出卡——开始不是新闻）。
 * - `workflow/end`：工作流结算卡（同理 start 不出）。
 * - `session/created`：恢复会话也会发——按 header.createdAt 落在今天
 *   过滤后才计入「新开会话数」，只计数不出卡。
 * - `mcp-manager/status`：只在转入 failed 出卡（每服务器 30 分钟冷却）。
 * - `agent/inbox/inserted`：只收非人肉来源出卡；spliced 走主动脉计数。
 *   claimed/discarded 不接——三事件不是完备状态机。
 * - `agent/created`（serial！监听器必须轻）：按会话挂作用域件——
 *   非 subagent 会话挂 systemPrompt.context「小本本近况」注入；
 *   主动型 preset 会话挂 llm/stream 专注闸。mounted 账按 agent 记，
 *   agent/disposed 清实例账，插件卸载时全量清。
 * - `agent/status`：在忙计数（摘要用，不出卡）。
 * - `credentials/reference-updated`：凭据更新卡（同一 ref 10 分钟限一张）。
 * - `workspace-root/change`：会话现行 cwd 账（working-directory/change
 *   已废弃无写方，workspace-root/change 才是活事件）。
 *
 * 归集件全部 emit 模式只读；唯二 waterfall（context 注入、llm/stream）
 * 都按作用域挂在 agent.ctx 上，不全局碰调用路径。
 */
import type { Context } from '@deepseek-ai/cordis'
import { addItem, dayKey, loadStore, saveStore, type FeedItem, type Store } from './store.ts'

interface ScheduleFace {
  catalog(): Promise<{ id: string; title: string; status: string; scheduledAt?: string; lastDelivery?: { deliveredAt?: string }; executionActive?: true }[]>
}

interface SessionLike {
  id: string
  header?: { origin?: string; agentPreset?: string; cwd?: string; createdAt?: number }
}

interface AgentLike {
  session: SessionLike
  ctx: Context
}

interface SystemPromptFace {
  context(c: { name: string; order: number; text: string | (() => string); interpolate?: boolean; required?: boolean }): () => void
}

/** 宿主 agentPresets 服务（可选）：resolve(id) 拿 preset 显示名美化卡片文案。 */
interface AgentPresetsFace {
  resolve(id?: string): Promise<{ name?: string } | undefined>
}

/** 生态内已知的主动型 preset（agentPreset 持久化字段值）——专注闸与摘要注入的判据。 */
const GATE_PRESETS = new Set(['mino-call-router', 'mino-call-worker', 'mino-brief'])
/** 收件箱里算「外部投递」之外的来源种类（人肉/模型/工具/系统提示都不算新闻）。 */
const INBOX_BORING_KINDS = new Set(['user', 'model', 'tool', 'system-prompt', 'developer'])
const MAX_AUTO_TITLE = 120
const MAX_AUTO_BODY = 600
const CRED_CARD_COOLDOWN_MS = 10 * 60_000
const MCP_FAIL_COOLDOWN_MS = 30 * 60_000
const STATE_CARD_COOLDOWN_MS = 10 * 60_000
const DIGEST_TTL_MS = 60_000

function clip(s: string, max: number): string {
  return s.length > max ? s.slice(0, max) : s
}

/** 跨天计数器：day 变了先清零再加——计数只活在内存里，重启从 0 起（摘要用，不持久）。 */
interface DayCounter { day: string; count: number }
const mkCounter = (): DayCounter => ({ day: '', count: 0 })
const bump = (c: DayCounter, n = 1): void => {
  const d = dayKey(new Date())
  if (c.day !== d) { c.day = d; c.count = 0 }
  c.count += n
}

/** 低频状态卡的冷却：同 key 在窗口内只出一张（防 A→B→A 抖动刷屏）。 */
function cooled(seen: Map<string, number>, key: string, windowMs: number): boolean {
  const now = Date.now()
  if (now - (seen.get(key) ?? 0) < windowMs) return false
  seen.set(key, now)
  return true
}

/** 会话显示名：session/title 缓存 > preset 显示名 > preset id > id 前 8 位。 */
function sessionLabel(session: SessionLike, labels: Map<string, string>, presets: Map<string, string>, presetNames: Map<string, string>): string {
  return labels.get(session.id) ?? presetNames.get(presets.get(session.id) ?? '') ?? presets.get(session.id) ?? session.id.slice(0, 8)
}

/** 按 linkId 幂等投卡（同键已存在就跳过——事件重放/重叠源不报两次）。 */
function postAutoCard(store: Store, item: Omit<FeedItem, 'id' | 'at'> & { linkId: string }): FeedItem | undefined {
  if (item.linkId && store.items.some(i => i.linkId === item.linkId)) return undefined
  const full = addItem(store, {
    kind: item.kind,
    title: clip(item.title, MAX_AUTO_TITLE),
    body: item.body ? clip(item.body, MAX_AUTO_BODY) : undefined,
    sessionId: item.sessionId,
    source: item.source,
    card: item.card,
    refs: item.refs,
    suggestions: item.suggestions,
  })
  full.linkId = item.linkId
  return full
}

/** 事件监听器的统一包裹：ctx.effect 挂 disposer + 内部 try/catch（宿主会吞，但不刷它的日志）。 */
function safeOn(ctx: Context, name: string, fn: (...args: never[]) => void): void {
  ctx.effect(() =>
    ctx.on(name as never, ((...args: unknown[]) => {
      try {
        ;(fn as (...a: unknown[]) => void)(...args)
      } catch { /* 归集监听器不许往宿主喷异常 */ }
    }) as never),
  )
}

export interface ObserveState {
  /** 专注闸开关（内存旗标 + store.focus 持久化；llm/stream 判一次布尔，不读盘）。 */
  focusOn: boolean
  setFocus(on: boolean): void
}

export function attachObservers(ctx: Context): ObserveState {
  const labels = new Map<string, string>()
  const presets = new Map<string, string>()
  /** preset id → 显示名（agentPresets.resolve 惰性回填；面缺席=显示原始 id）。 */
  const presetNames = new Map<string, string>()
  /** agentPresets 面三态缓存：undefined=没探测过，null=宿主没有，对象=有。 */
  let presetsFace: AgentPresetsFace | null | undefined
  const busyAgents = new Set<string>()
  const credSeen = new Map<string, number>()
  /** 在飞的子任务（runId 集合）：subagent/start +1 / end −1，喂摘要不出卡。 */
  const inFlightSubagents = new Set<string>()
  /** 活施工队：team/* 事件记 teamId→Lead 会话，session/disposed 时清。 */
  const liveTeams = new Map<string, string>()
  /** 插件卸载不回滚 agent 作用域注册——按 agent 记的 disposer 账，卸载时全清。 */
  const mounted = new Map<string, Array<() => void>>()
  /** 会话的现行 cwd（workspace-root/change 活的值 > header.cwd 原值）。 */
  const sessionCwds = new Map<string, string>()
  /** 低频状态卡的冷却账（权限档/计划模式等 A→B→A 防抖）。 */
  const stateCardSeen = new Map<string, number>()
  /** MCP 失败卡的冷却账（每服务器名）。 */
  const mcpFailSeen = new Map<string, number>()
  let lastSchedules: Map<string, { status: string; deliveredAt?: string }> | null = null
  let digestCache = { at: 0, text: '' }
  const state: ObserveState = {
    focusOn: loadStore().focus?.on === true,
    setFocus(on) { state.focusOn = on; digestCache.at = 0 },
  }
  /** 今日计数器（全喂摘要不出卡，跨天重置）。 */
  const turnsToday = mkCounter()
  const toolCallsToday = mkCounter()
  const stepsToday = mkCounter()
  const herMessagesToday = mkCounter()
  const tokensToday = mkCounter()
  const failedAttemptsToday = mkCounter()
  const retriesToday = mkCounter()
  const toolErrorsToday = mkCounter()
  const deliveriesToday = mkCounter()
  const jobsEnqueuedToday = mkCounter()
  const commandsToday = mkCounter()
  const workspaceChangesToday = mkCounter()
  const newSessionsToday = mkCounter()

  const post = (item: Omit<FeedItem, 'id' | 'at'> & { linkId: string }, session?: SessionLike) => {
    if (session && !item.cwd) item.cwd = sessionCwds.get(session.id) ?? session.header?.cwd
    const store = loadStore()
    const created = postAutoCard(store, item)
    if (created) saveStore(store)
    digestCache.at = 0
    return created
  }

  const resolveLinkId = (linkId: string) => {
    const store = loadStore()
    const item = store.items.find(i => i.linkId === linkId && !i.dismissed)
    if (!item) return
    item.dismissed = true
    saveStore(store)
    digestCache.at = 0
  }

  /** 「小本本近况」注入文本：60s TTL 缓存（每次 prompt 组装都调，不能现算）。 */
  const digestText = (): string => {
    if (Date.now() - digestCache.at < DIGEST_TTL_MS) return digestCache.text
    const store = loadStore()
    const day = dayKey(new Date())
    const todayItems = store.items.filter(i => !i.dismissed && i.at.slice(0, 10) === day)
    const unread = todayItems.filter(i => !i.read).length
    const pending = store.items.filter(i => !i.dismissed && i.linkId?.startsWith('appr:')).length
    const latest = store.items.filter(i => !i.dismissed).slice(-1)[0]
    const lines: string[] = []
    if (todayItems.length) lines.push(`今日动态 ${todayItems.length} 条（${unread} 条未读）${latest ? `，最新：「${clip(latest.title, 40)}」` : ''}`)
    if (pending) lines.push(`有 ${pending} 条审批在等她拍板`)
    const diary = store.diaries[day]
    lines.push(`今天的日记：${diary?.entries.length ? `已写 ${diary.entries.length} 条` : '还没写'}`)
    if (store.watches.length) lines.push(`长期追踪 ${store.watches.filter(w => w.enabled).length} 个主题`)
    const actParts: string[] = []
    if (turnsToday.count) actParts.push(`对话 ${turnsToday.count} 轮`)
    if (stepsToday.count) actParts.push(`跑了 ${stepsToday.count} 步`)
    if (herMessagesToday.count) actParts.push(`她发了 ${herMessagesToday.count} 条`)
    if (toolCallsToday.count) actParts.push(`调用工具 ${toolCallsToday.count} 次`)
    if (tokensToday.count) actParts.push(`约 ${tokensToday.count} tokens`)
    if (actParts.length) lines.push(`今天已${actParts.join('、')}`)
    const warnParts: string[] = []
    if (failedAttemptsToday.count) warnParts.push(`模型尝试失败/中断 ${failedAttemptsToday.count} 次`)
    if (retriesToday.count) warnParts.push(`模型重试 ${retriesToday.count} 次`)
    if (toolErrorsToday.count) warnParts.push(`工具失败 ${toolErrorsToday.count} 次`)
    if (warnParts.length) lines.push(`异常：${warnParts.join('、')}`)
    const sysParts: string[] = []
    if (deliveriesToday.count) sysParts.push(`外部投递 ${deliveriesToday.count} 条`)
    if (jobsEnqueuedToday.count) sysParts.push(`新排后台任务 ${jobsEnqueuedToday.count} 个`)
    if (commandsToday.count) sysParts.push(`命令 ${commandsToday.count} 个`)
    if (workspaceChangesToday.count) sysParts.push(`工作区变更 ${workspaceChangesToday.count} 次`)
    if (newSessionsToday.count) sysParts.push(`新开会话 ${newSessionsToday.count} 个`)
    if (sysParts.length) lines.push(sysParts.join('、'))
    if (inFlightSubagents.size) lines.push(`${inFlightSubagents.size} 个后台任务还在跑`)
    if (liveTeams.size) lines.push(`${liveTeams.size} 个施工队在干活`)
    if (busyAgents.size) lines.push(`当前 ${busyAgents.size} 个会话在忙`)
    if (state.focusOn) lines.push('她开了「专注模式」：少主动推送，等她来问。')
    digestCache = { at: Date.now(), text: lines.length ? `「小本本」近况（供参考，不用复述）：\n${lines.join('\n')}` : '' }
    return digestCache.text
  }

  // ---- 主动脉：session/event，按类型过滤 ----
  safeOn(ctx, 'session/event', (session: SessionLike, event: { type: string; data?: unknown }) => {
    const data = (event.data ?? {}) as Record<string, unknown>
    switch (event.type) {
      case 'session/title': {
        const title = String(data.title || '').trim()
        if (title) labels.set(session.id, title)
        return
      }
      case 'agent-preset/selected': {
        const preset = String(data.agentPreset || '').trim()
        if (!preset) return
        presets.set(session.id, preset)
        // preset id → 显示名惰性回填（一次探测缓存面三态；缺席/失败=留原始 id）。
        // resolve 拿不到 name 也以 id 回填——负缓存防每次投卡重 resolve。
        if (!presetNames.has(preset)) {
          if (presetsFace === undefined) {
            try { presetsFace = ctx.get('agentPresets') as AgentPresetsFace | undefined ?? null } catch { presetsFace = null }
          }
          void presetsFace?.resolve(preset).then(p => presetNames.set(preset, String(p?.name || preset))).catch(() => {})
        }
        return
      }
      case 'turn/end': {
        bump(turnsToday)
        return
      }
      case 'step/end': {
        bump(stepsToday)
        return
      }
      case 'user/message': {
        // 只数她亲手敲的——agent.inject/goal 续轮等合成 user 消息不计（source 实证可辨）。
        const source = (data.source ?? {}) as Record<string, unknown>
        if (source.kind === 'user') bump(herMessagesToday)
        return
      }
      case 'assistant/message': {
        // usage 可选：适配器没报账就跳过，不按 0 记。
        const usage = data.usage as { totalTokens?: unknown } | undefined
        const total = Number(usage?.totalTokens)
        if (Number.isFinite(total) && total > 0) bump(tokensToday, total)
        return
      }
      case 'assistant/attempt': {
        // 没落盘消息的尝试（失败/中断）——异常健康度，只计数。
        bump(failedAttemptsToday)
        return
      }
      case 'tool/call': {
        bump(toolCallsToday)
        return
      }
      case 'tool/result': {
        // error 字段只在 isError 时出现——存在即工具失败。
        if (data.error) bump(toolErrorsToday)
        return
      }
      case 'agent/inbox/spliced': {
        // 批量投递的完备计数口；取消投递不算，她亲手敲的（kind 在 boring 表）也不算——
        // 那是她的发言不是外部投递（同 inbox/inserted 卡径的过滤口径）。
        if (data.outcome === 'canceled') return
        const inserted = Array.isArray(data.inserted) ? data.inserted : []
        const external = inserted.filter(m => !INBOX_BORING_KINDS.has(String((m as { source?: { kind?: string } })?.source?.kind ?? '')))
        if (external.length > 0) bump(deliveriesToday, external.length)
        return
      }
      case 'job/registered': {
        bump(jobsEnqueuedToday)
        return
      }
      case 'command/done': {
        bump(commandsToday)
        if (data.kind !== 'error') return
        post({
          linkId: `cmderr:${session.id}:${String(data.commandId ?? '')}`,
          kind: 'moment',
          source: '命令',
          sessionId: session.id,
          title: `「${sessionLabel(session, labels, presets, presetNames)}」有个命令跑失败了`,
          body: data.text ? clip(String(data.text), 200) : undefined,
        }, session)
        return
      }
      case 'llm/retry': {
        bump(retriesToday)
        return
      }
      case 'workspace/changes': {
        bump(workspaceChangesToday)
        return
      }
      case 'workspace-root/change': {
        // Host 挪了会话的工作目录——header.cwd 是建会话原值，这里记现行值。
        const cwd = String(data.cwd || '')
        if (cwd) sessionCwds.set(session.id, cwd)
        return
      }
      case 'compaction/summary': {
        const tokens = Number(data.shadowedTokenCount)
        post({
          linkId: `compact:${session.id}:${String(data.compactionId ?? '')}`,
          kind: 'moment',
          source: '上下文',
          sessionId: session.id,
          title: `「${sessionLabel(session, labels, presets, presetNames)}」折叠了${Number.isFinite(tokens) ? ` ${tokens} tokens` : '一段'}上下文`,
          body: [data.provider, data.model].filter(Boolean).map(String).join(' · ') || undefined,
        }, session)
        return
      }
      case 'goal/change': {
        const op = String(data.operation || '')
        if (op === 'clear') {
          post({
            linkId: `goal:${session.id}:clear:${String(data.clearedAt ?? '')}`,
            kind: 'moment',
            source: '目标',
            sessionId: session.id,
            title: `「${sessionLabel(session, labels, presets, presetNames)}」的目标清空了`,
          }, session)
          return
        }
        const goal = (data.goal ?? {}) as Record<string, unknown>
        const objective = String(goal.objective || '').trim()
        if (!objective) return
        post({
          linkId: `goal:${session.id}:${String(data.updatedAt ?? '')}`,
          kind: 'moment',
          source: '目标',
          sessionId: session.id,
          title: `「${sessionLabel(session, labels, presets, presetNames)}」的目标：${clip(objective, 80)}`,
        }, session)
        return
      }
      case 'permission/preset': {
        const preset = String(data.preset || '').trim()
        if (!preset || !cooled(stateCardSeen, `perm:${session.id}:${preset}`, STATE_CARD_COOLDOWN_MS)) return
        post({
          linkId: `perm:${session.id}:${preset}:${Date.now()}`,
          kind: 'moment',
          source: '权限',
          sessionId: session.id,
          title: `「${sessionLabel(session, labels, presets, presetNames)}」权限档切到「${clip(preset, 40)}」`,
        }, session)
        return
      }
      case 'plan/mode': {
        if (data.active !== true) return
        if (!cooled(stateCardSeen, `plan:${session.id}`, STATE_CARD_COOLDOWN_MS)) return
        post({
          linkId: `plan:${session.id}:${Date.now()}`,
          kind: 'moment',
          source: '计划',
          sessionId: session.id,
          title: `「${sessionLabel(session, labels, presets, presetNames)}」进入计划模式`,
        }, session)
        return
      }
      case 'approval/asked': {
        post({
          linkId: `appr:${session.id}:${String(data.id ?? '')}`,
          kind: 'moment',
          source: '审批',
          sessionId: session.id,
          title: `${sessionLabel(session, labels, presets, presetNames)} 等你拍板：${clip(String(data.toolName || '一项操作'), 60)}`,
          body: data.reason ? clip(String(data.reason), 200) : undefined,
          suggestions: [{ label: '去看看', prompt: '刚才那条待审批的操作是什么情况？' }],
        }, session)
        return
      }
      case 'approval/decided': {
        resolveLinkId(`appr:${session.id}:${String(data.id ?? '')}`)
        return
      }
      case 'job/settled': {
        const status = String(data.status || '')
        const label = clip(String(data.label || '后台任务'), 60)
        post({
          linkId: `job:${session.id}:${String(data.jobId ?? '')}`,
          kind: status === 'completed' ? 'result' : 'moment',
          source: '后台任务',
          sessionId: session.id,
          title: status === 'completed' ? `后台任务完成：${label}` : `后台任务结束（${status || '未知'}）：${label}`,
          body: data.detail ? clip(String(data.detail), 200) : undefined,
        }, session)
        return
      }
      case 'deliverables/presented': {
        const files = Array.isArray(data.files) ? data.files : []
        const names = files
          .map(f => String((f as Record<string, unknown>)?.path ?? f).split(/[\\/]/).pop() || '')
          .filter(Boolean)
          .slice(0, 8)
        post({
          linkId: `deliv:${session.id}:${String(data.callId ?? '')}`,
          kind: 'result',
          source: '交付',
          sessionId: session.id,
          title: `${sessionLabel(session, labels, presets, presetNames)} 交付了 ${files.length} 个文件`,
          card: names.length ? { type: 'list', items: names } : undefined,
        }, session)
        return
      }
      case 'team/member': {
        liveTeams.set(String(data.teamId), session.id)
        const member = (data.member ?? {}) as Record<string, unknown>
        const phase = String(member.phase || '')
        if (phase !== 'active' && phase !== 'failed') return
        const name = clip(String(member.name || '成员'), 40)
        post({
          linkId: `team-m:${session.id}:${String(data.teamId)}:${String(member.id)}:${phase}`,
          kind: 'moment',
          source: '施工队',
          sessionId: session.id,
          title: phase === 'active' ? `施工队来了新成员「${name}」` : `施工队成员「${name}」启动失败`,
          body: phase === 'failed' && member.error ? clip(String(member.error), 200) : undefined,
        }, session)
        return
      }
      case 'team/task': {
        liveTeams.set(String(data.teamId), session.id)
        const task = (data.task ?? {}) as Record<string, unknown>
        if (String(task.status) !== 'completed') return
        post({
          linkId: `team-t:${session.id}:${String(data.teamId)}:${String(task.id)}`,
          kind: 'result',
          source: '施工队',
          sessionId: session.id,
          title: `团队任务完成：${clip(String(task.subject || '任务'), 60)}${task.ownerName ? `（${clip(String(task.ownerName), 20)}）` : ''}`,
        }, session)
        return
      }
      default:
        return
    }
  })

  // ---- 定时任务：changed 无载荷，重拉 catalog 自己 diff；首照只建基线不出卡 ----
  safeOn(ctx, 'schedule/changed', () => {
    const sched = ctx.get('schedule') as ScheduleFace | undefined
    if (!sched) return
    void sched.catalog().then(entries => {
      const next = new Map(entries.map(e => [e.id, { status: e.status, deliveredAt: e.lastDelivery?.deliveredAt }]))
      if (lastSchedules === null) {
        lastSchedules = next
        return
      }
      for (const e of entries) {
        const prev = lastSchedules.get(e.id)
        if (!prev) continue
        if (e.status === 'ended' && prev.status !== 'ended') {
          post({ linkId: `sched-end:${e.id}`, kind: 'moment', source: '定时任务', title: `定时任务「${clip(e.title, 50)}」已结束` })
        }
        const delivered = e.lastDelivery?.deliveredAt
        if (delivered && delivered !== prev.deliveredAt) {
          post({ linkId: `sched-run:${e.id}:${delivered}`, kind: 'result', source: '定时任务', title: `定时任务「${clip(e.title, 50)}」跑了一轮` })
        }
      }
      lastSchedules = next
    }).catch(() => { /* catalog 拿不到就本轮跳过 */ })
  })

  // ---- 子任务：start 只计数不出卡（「开始了」不是新闻），end 出卡 ----
  safeOn(ctx, 'subagent/start', (info: { runId: string }) => {
    inFlightSubagents.add(info.runId)
  })
  safeOn(ctx, 'subagent/end', (info: { runId: string; provider: string; parentSessionId: string; id: string; stopReason?: string; lastAssistantMessage?: readonly { type?: string; text?: string }[] }) => {
    inFlightSubagents.delete(info.runId)
    const excerpt = (info.lastAssistantMessage ?? [])
      .map(b => (b && typeof b === 'object' && 'text' in b ? String(b.text ?? '') : ''))
      .filter(Boolean)
      .join(' ')
    post({
      linkId: `subagent:${info.runId}`,
      kind: 'result',
      source: '后台任务',
      sessionId: info.parentSessionId,
      title: `后台任务${info.stopReason === 'completed' ? '完成' : `结束（${String(info.stopReason || '未知')}）`}`,
      body: excerpt ? clip(excerpt.trim(), 300) : undefined,
    })
  })

  // ---- 外部投递（人肉敲进来的不算）----
  safeOn(ctx, 'agent/inbox/inserted', ({ agent, message }: { agent: AgentLike; message: { id?: string; source?: { kind?: string } } }) => {
    const kind = String(message.source?.kind || '')
    if (INBOX_BORING_KINDS.has(kind)) return
    post({
      linkId: `inbox:${agent.session.id}:${String(message.id ?? '')}`,
      kind: 'moment',
      source: '收件',
      sessionId: agent.session.id,
      title: `「${sessionLabel(agent.session, labels, presets, presetNames)}」收到一条外部消息（${kind || '未知来源'}）`,
    }, agent.session)
  })

  // ---- 凭据更新（同 ref 10 分钟一张）----
  safeOn(ctx, 'credentials/reference-updated', (ref: string) => {
    const key = String(ref)
    const now = Date.now()
    if (now - (credSeen.get(key) ?? 0) < CRED_CARD_COOLDOWN_MS) return
    credSeen.set(key, now)
    post({ linkId: `cred:${key}:${now}`, kind: 'note', source: '凭据', title: `凭据 ${clip(key, 60)} 刚更新` })
  })

  // ---- 在忙计数（只喂摘要，不出卡）----
  safeOn(ctx, 'agent/status', ({ agent, status }: { agent: AgentLike; status: string }) => {
    if (status === 'running') busyAgents.add(agent.session.id)
    else busyAgents.delete(agent.session.id)
  })

  // ---- 真·新开会话计数：session/created 恢复会话也会发，
  //      按 header.createdAt 过滤——只有创建时间落在今天的才算「新开的」。----
  safeOn(ctx, 'session/created', (session: SessionLike) => {
    const created = Number(session.header?.createdAt)
    if (!Number.isFinite(created)) return
    if (dayKey(new Date(created)) !== dayKey(new Date())) return
    bump(newSessionsToday)
  })

  // ---- MCP 连接状态：只在「转入 failed」出卡（30 分钟冷却防掉线抖动刷屏）----
  safeOn(ctx, 'mcp-manager/status', (name: string, status: { state?: string; lastError?: string }) => {
    if (status?.state !== 'failed') return
    if (!cooled(mcpFailSeen, String(name), MCP_FAIL_COOLDOWN_MS)) return
    post({
      linkId: `mcp-fail:${String(name)}:${Date.now()}`,
      kind: 'moment',
      source: '连接',
      title: `外部服务「${clip(String(name), 40)}」连接失败`,
      body: status.lastError ? clip(String(status.lastError), 200) : undefined,
      suggestions: [{ label: '看看连接', prompt: '帮我检查一下外部服务连接状态，特别是刚失败的那个。' }],
    })
  })

  // ---- 工作流跑完：start 不出卡（同 subagent 判据），end 按结算态出 ----
  safeOn(ctx, 'workflow/end', (info: { id?: string; meta?: { name?: string } }, result: { stopReason?: string; error?: string }) => {
    const stop = String(result?.stopReason || '')
    const wname = clip(String(info?.meta?.name || '工作流'), 40)
    post({
      linkId: `wf:${String(info?.id ?? '')}`,
      kind: stop === 'completed' ? 'result' : 'moment',
      source: '工作流',
      title: stop === 'completed' ? `工作流「${wname}」跑完了` : `工作流「${wname}」${stop === 'cancelled' ? '被取消' : '出错了'}`,
      body: result?.error ? clip(String(result.error), 200) : undefined,
    })
  })

  // ---- 会话注销：按 session.id 清掉归属它的全部账本（活队、显示名、在忙、cwd）----
  safeOn(ctx, 'session/disposed', (session: SessionLike) => {
    for (const [teamId, ownerId] of liveTeams) {
      if (ownerId === session.id) liveTeams.delete(teamId)
    }
    labels.delete(session.id)
    presets.delete(session.id)
    busyAgents.delete(session.id)
    sessionCwds.delete(session.id)
  })

  // ---- 按会话挂载：摘要注入（非主动型会话）+ 专注闸（主动型会话）----
  const mountFor = (agent: AgentLike): Array<() => void> => {
    const disposers: Array<() => void> = []
    const preset = agent.session.header?.agentPreset ?? ''
    const isSubagent = agent.session.header?.origin === 'subagent'
    const gated = GATE_PRESETS.has(preset)

    if (gated) {
      // 专注闸：llm/stream waterfall——开闸时 yield* next() 原样放行；
      // 专注开着就 yield finish 短路（dsh-bot admission 同款姿势），会话安静收场。
      disposers.push(agent.ctx.on('llm/stream' as never, (async function* (_options: unknown, next: () => AsyncIterable<unknown>) {
        if (!state.focusOn) {
          yield* next()
          return
        }
        yield { type: 'finish', reason: { kind: 'stop' } }
      }) as never))
    }

    if (!isSubagent && !gated) {
      const sp = (agent.ctx as Context & { systemPrompt?: SystemPromptFace }).systemPrompt
      const dispose = sp?.context?.({
        name: 'mino-lore:digest',
        order: 800,
        interpolate: false,
        text: () => digestText(),
      })
      if (dispose) disposers.push(dispose)
    }
    return disposers
  }

  ctx.effect(() =>
    ctx.on('agent/created' as never, (({ agent }: { agent: AgentLike }) => {
      try {
        const stale = mounted.get(agent.session.id)
        mounted.delete(agent.session.id)
        for (const d of stale ?? []) { try { d() } catch { /* 重复挂载先清旧账 */ } }
        const disposers = mountFor(agent)
        if (disposers.length) mounted.set(agent.session.id, disposers)
      } catch { /* 挂载失败不拖会话启动 */ }
    }) as never),
  )
  safeOn(ctx, 'agent/disposed', ({ agent }: { agent: AgentLike }) => {
    const disposers = mounted.get(agent.session.id)
    mounted.delete(agent.session.id)
    for (const d of disposers ?? []) { try { d() } catch { /* 清理失败忽略 */ } }
  })
  // 插件卸载兜底：agent 作用域注册不自回滚，全量清账。
  ctx.effect(() => () => {
    for (const disposers of mounted.values()) {
      for (const d of disposers) { try { d() } catch { /* 卸载清理尽力而为 */ } }
    }
    mounted.clear()
  })

  return state
}
