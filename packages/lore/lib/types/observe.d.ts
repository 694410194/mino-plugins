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
import type { Context } from '@deepseek-ai/cordis';
export interface ObserveState {
    /** 专注闸开关（内存旗标 + store.focus 持久化；llm/stream 判一次布尔，不读盘）。 */
    focusOn: boolean;
    setFocus(on: boolean): void;
}
export declare function attachObservers(ctx: Context): ObserveState;
