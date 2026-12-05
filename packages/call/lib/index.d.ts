import { z } from "zod";
import { Domain } from "@deepseek-ai/dsh-storage-domain";
import { Context } from "@deepseek-ai/cordis";
import { WorkspaceId } from "@deepseek-ai/dsh-workspace";
import { SessionId } from "@deepseek-ai/dsh-session";
/** Attention urgency bands, mirroring Call's `decide` output. */
declare const MATTER_URGENCIES: readonly ["critical", "high", "ask", "normal", "low"];
type MatterUrgency = (typeof MATTER_URGENCIES)[number];
declare const MATTER_STATUSES: readonly ["open", "snoozed", "waiting", "done"];
type MatterStatus = (typeof MATTER_STATUSES)[number];
declare const TASK_STATUSES: readonly ["open", "working", "needs_review", "done", "failed", "cancelled"];
type TaskStatus = (typeof TASK_STATUSES)[number];
/** A task is the unit of proactive execution: work the router delegated to a worker. */
declare const Task: z.ZodObject<{
  id: z.ZodString;
  title: z.ZodString;
  goal: z.ZodString;
  status: z.ZodEnum<{
    open: "open";
    done: "done";
    working: "working";
    needs_review: "needs_review";
    failed: "failed";
    cancelled: "cancelled";
  }>;
  workerKind: z.ZodEnum<{
    "dsh-session": "dsh-session";
    cli: "cli";
  }>;
  workerSessionId: z.ZodOptional<z.ZodString>;
  question: z.ZodOptional<z.ZodString>;
  result: z.ZodOptional<z.ZodString>;
  failure: z.ZodOptional<z.ZodString>;
  matterId: z.ZodOptional<z.ZodString>;
  rounds: z.ZodNumber;
  createdAt: z.ZodNumber;
  updatedAt: z.ZodNumber;
}, z.core.$strip>;
type Task = z.infer<typeof Task>;
/** A matter is the unit of proactive attention: grouped source items needing a decision. */
declare const Matter: z.ZodObject<{
  id: z.ZodString;
  groupKey: z.ZodString;
  title: z.ZodString;
  urgency: z.ZodEnum<{
    critical: "critical";
    high: "high";
    ask: "ask";
    normal: "normal";
    low: "low";
  }>;
  status: z.ZodEnum<{
    open: "open";
    snoozed: "snoozed";
    waiting: "waiting";
    done: "done";
  }>;
  decision: z.ZodOptional<z.ZodEnum<{
    notify: "notify";
    quiet: "quiet";
    snooze: "snooze";
  }>>;
  decidedAt: z.ZodOptional<z.ZodNumber>;
  notifiedAt: z.ZodOptional<z.ZodNumber>;
  sourceItemIds: z.ZodArray<z.ZodString>;
  createdAt: z.ZodNumber;
  updatedAt: z.ZodNumber;
  snoozedUntil: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
type Matter = z.infer<typeof Matter>;
/** A normalized item collected from a connected source before matter grouping. */
declare const SourceItem: z.ZodObject<{
  id: z.ZodString;
  sourceKind: z.ZodString;
  externalId: z.ZodString;
  groupKey: z.ZodString;
  summary: z.ZodString;
  receivedAt: z.ZodNumber;
  matterId: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type SourceItem = z.infer<typeof SourceItem>;
/** A durable background Loop: a periodic watch that wakes the router Session. */
declare const Loop: z.ZodObject<{
  id: z.ZodString;
  name: z.ZodString;
  everyMinutes: z.ZodNumber;
  prompt: z.ZodString;
  enabled: z.ZodBoolean;
  checkTool: z.ZodOptional<z.ZodString>;
  checkArgs: z.ZodOptional<z.ZodString>;
  lastRunAt: z.ZodOptional<z.ZodNumber>;
  checkpoint: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type Loop = z.infer<typeof Loop>;
/** Small singleton rows: router session id, per-source cursors, budget counters. */
declare const StateRow: z.ZodObject<{
  key: z.ZodString;
  value: z.ZodString;
}, z.core.$strip>;
type StateRow = z.infer<typeof StateRow>;
declare const callDomain: any;
interface NewItem {
  sourceKind: string;
  /** Stable id at the source; combined with sourceKind into the item's dedup key. */
  externalId: string;
  /** Deterministic grouping key: items sharing it land on one matter. */
  groupKey: string;
  summary: string;
}
interface SourceHost {
  readonly logger: Context['logger'];
  /** Persist the item and group it onto an open matter. Idempotent on the item key. */
  emit(item: NewItem): Promise<void>;
  /** Report a pairing blockage once per state change; the host surfaces it on the router session. */
  pairingStatus(status: 'unavailable' | 'none' | 'ambiguous', candidates?: string[]): Promise<void>;
}
/** A source runs until its signal aborts; it owns its retry policy. */
interface Source {
  readonly kind: string;
  run(host: SourceHost, signal: AbortSignal): Promise<void>;
}
/** The streaming slice of the `llm` service this sweep uses. */
interface LlmStream {
  stream(options: {
    provider: string;
    model: string;
    system?: string;
    messages: {
      role: 'user';
      content: {
        type: 'text';
        text: string;
      }[];
    }[];
    maxTokens?: number;
    temperature?: number;
    signal?: AbortSignal;
  }): AsyncIterable<{
    type: string;
    text?: string;
  }>;
}
interface DecideModel {
  provider: string;
  model: string;
}
declare function judgePrompt(matter: Matter, items: SourceItem[]): string;
/** Parse the judge's JSON array into an id→urgency map; unparseable replies drop out. */
declare function parseJudgeResponse(text: string): Map<string, {
  urgency: MatterUrgency;
  title?: string;
}>;
/** Deterministic fallback when no judge model is configured. */
declare function heuristicUrgency(matter: Matter, items: SourceItem[]): MatterUrgency;
/** Cross-sweep context handed to the judge: prior decisions plus feed-muted sources. */
interface JudgeContext {
  /** Recent decided matters, newest first (`[decision] title`). */
  history: string[];
  /** Feed source labels the person muted (e.g. `call:mail`). */
  muted: string[];
  /** Free-text adjustments the person asked for on feed cards, per source. */
  adjustments?: {
    source: string;
    notes: string[];
  }[];
}
/** One batched judge call for the sweep's pending matters; undefined when no model is set. */
declare function judgeMatters(ctx: Context, model: DecideModel, pending: {
  matter: Matter;
  items: SourceItem[];
}[], signal: AbortSignal, context?: JudgeContext): Promise<Map<string, {
  urgency: MatterUrgency;
  title?: string;
}> | undefined>;
/** Urgency bands that hand the matter to the router. */
declare const NOTIFY_URGENCIES: readonly MatterUrgency[];
/** Rolling-day notification budget; persisted as one JSON state row. */
interface NotifyBudget {
  day: string;
  count: number;
  lastAt: number;
}
declare const emptyBudget: () => NotifyBudget;
declare function budgetAllows(budget: NotifyBudget, now: number, perDay: number, minIntervalMinutes: number): boolean;
declare function budgetSpend(budget: NotifyBudget, now: number): NotifyBudget;
/** Render the whole notebook. `items` resolves each matter's latest evidence; `tasks` renders the worker board. */
declare function renderNotebook(matters: Matter[], items: Map<string, SourceItem>, now?: number, tasks?: Task[]): string;
declare const WORKER_PRESET = "mino-call-worker";
declare const WORKER_SESSION_PREFIX = "call-task-";
/** Worker 输出契约：每轮回复末尾的状态块。 */
declare const STATUS_BLOCK_RE: RegExp;
/**
 * Loop 闸的 checkpoint 面：只序列化每次调用的业务结果——ToolBatchResult 封套回显
 * 本次随机 callId，整包比对永不相等（修过的真 bug：确定性闸会永远放行）。
 */
declare function loopCheckpointOf(out: {
  results?: readonly {
    result?: unknown;
  }[];
} | undefined): string;
interface ParsedStatus {
  status: 'done' | 'needs_review' | 'failed';
  detail: string;
}
/** 取最后一个状态块（一轮里只认收尾那条）。 */
declare function parseStatusBlock(text: string): ParsedStatus | undefined;
type WorkerConfig = {
  kind: 'dsh-session' | 'cli';
  command: string;
  timeoutMinutes: number;
};
/** Runtime 提供给任务引擎的宿主面。 */
interface TaskHost {
  readonly ctx: Context;
  readonly logger: Context['logger'];
  readonly signal: AbortSignal;
  callDomain(): CallDomain$1;
  /** Router workspace id——worker 会话开在同一 workspace。 */
  workspaceId(): WorkspaceId;
  /** Router workspace 根目录——cli worker 的 cwd。 */
  workspaceRoot(): string;
  worker(): WorkerConfig;
  /** 给用户递消息（路由会话 + IM + feed 已在外层封装）。 */
  notify(text: string, task: Task): Promise<void>;
  onChanged(): void;
}
type CallDomain$1 = Domain<typeof callDomain>;
/** 任务文本（worker 一轮回复/CLI stdout）→ 状态机。无状态块且仍在 working 才推 needs_review。 */
declare function handleWorkerOutput(host: TaskHost, task: Task, text: string): Promise<void>;
/** 建任务并委派 worker。workerKind 缺省随配置；matterId 记录来源事项。 */
declare function createTask(host: TaskHost, input: {
  title: string;
  goal: string;
  matterId?: string;
}): Promise<Task>;
/** 用户答复 needs_review 任务 → 注回 worker 会话续跑。 */
declare function answerTask(host: TaskHost, taskId: string, answer: string): Promise<{
  ok: boolean;
  error?: string;
}>;
declare function cancelTask(host: TaskHost, taskId: string): Promise<{
  ok: boolean;
  error?: string;
}>;
/**
 * worker 会话的 assistant/message 事件入口：session.id → 任务 → 状态机。
 * 只处理带状态块的收尾消息；中间叙述忽略。
 */
declare function onSessionEvent(host: TaskHost, sessionId: string, eventType: string, data: unknown): Promise<void>;
/**
 * agent/status idle 兜底：worker 转空闲但任务仍 working（事件监听丢块/契约违例）——
 * 读持久层最后一条 assistant 消息重判，仍无状态块则按违例转 needs_review。
 */
declare function onWorkerIdle(host: TaskHost, sessionId: string): Promise<void>;
/** worker 超时巡检：working 超过 worker.timeoutMinutes 无收尾 → needs_review 拍给人。 */
declare function sweepTaskTimeouts(host: TaskHost): Promise<void>;
/**
 * 开机恢复：working 任务的 worker 会话——持久层 stat 确认会话还在 →
 * 经官方 schedule 投递「继续」唤醒（物化冷会话的官方缝）；会话真丢 → needs_review 拍给人。
 */
declare function recoverTasks(host: TaskHost): Promise<void>;
type BotResolution = {
  kind: 'resolved';
  botId: string;
  origin: 'config' | 'state' | 'auto';
} | {
  kind: 'none';
} | {
  kind: 'ambiguous';
  candidates: string[];
};
declare const ROUTER_SESSION_ID: SessionId;
declare const ROUTER_PRESET = "mino-call-router";
type CallDomain = Domain<typeof callDomain>;
interface RuntimeOptions {
  workspaceRoot?: string;
  /** Configured sources.im.botId; empty opts into pairing auto-resolution. */
  sourceBotId: string;
  decideModel?: DecideModel;
  decideIntervalMinutes: number;
  notify: {
    botId: string;
    targetId: string;
  };
  /** Delivered notifications also land on the mino-lore feed (lore_post handoff). */
  postToFeed: boolean;
  notifyBudgetPerDay: number;
  notifyMinIntervalMinutes: number;
  notebookPath?: string;
  briefing: {
    enabled: boolean;
    hour: number;
  };
  worker: WorkerConfig;
  seedLoops: {
    name: string;
    everyMinutes: number;
    prompt: string;
    enabled: boolean;
  }[];
}
declare class Runtime implements SourceHost, TaskHost {
  readonly ctx: Context;
  private readonly options;
  readonly ready: Promise<void>;
  readonly logger: Context['logger'];
  private readonly controller;
  private domain;
  private fibers;
  private readonly disposers;
  private workspaceIdValue;
  private notebookDirty;
  private renderTimer?;
  /** The bot the IM source is bound to once pairing resolves; the notify default falls back to it. */
  private sourceBotId?;
  /** Tool registration disposers keyed by agent id; agent disposal already rolls the scope back. */
  private readonly mountedTools;
  constructor(ctx: Context, sources: Source[], options: RuntimeOptions);
  get signal(): AbortSignal;
  callDomain(): CallDomain;
  workspaceId(): WorkspaceId;
  workspaceRoot(): string;
  worker(): WorkerConfig;
  onChanged(): void;
  /** 任务生命周期消息：路由会话 + IM + feed 卡三通道投递。 */
  notify(text: string, task: {
    id: string;
    title: string;
  }): Promise<void>;
  private start;
  private tickEvery;
  /** Persist the item and group it onto the open matter sharing its groupKey. Idempotent on the item id. */
  emit(item: NewItem): Promise<void>;
  private itemsOf;
  private routerMessage;
  /** Explicit pairing step for the IM source; also records the bot the notify default falls back to. */
  resolveBot(): Promise<BotResolution>;
  /** Surface a pairing blockage on the router session once per state fingerprint. */
  pairingStatus(status: 'unavailable' | 'none' | 'ambiguous', candidates?: string[]): Promise<void>;
  /** Attach the router tool surface to the materialized router agent; idempotent per agent id. */
  decorateRouter(agent: {
    id: SessionId;
    ctx: Context;
  }): void;
  /** Forget a disposed router agent; its scoped registrations rolled back with the agent ctx. */
  dropRouter(agent: {
    id: SessionId;
  }): void;
  /** 任务执行面：router 会话的模型用这些工具把「该干的活」委派成 Task。 */
  private readonly taskOps;
  /** Loop 管理面：模型自写值守程序（可选 checkTool 确定性闸）。 */
  private readonly loopOps;
  private notifyIm;
  /** The feed source label a matter's cards carry in mino-lore (`call:<sourceKind>`). */
  private feedSourceOf;
  /** Feed feedback surface: muted sources plus the person's free-text card adjustments. */
  private feedFeedback;
  /** Hand a delivered notification to the feed so its card can gather feedback (soft dep). */
  private postFeed;
  /** One attention sweep: judge pending matters, deliver owed notifications under budget, render the notebook. */
  private decideSweep;
  private seedLoops;
  /** 确定性前置闸：跑公开工具比对 checkpoint，输出没变则本轮静默（零 LLM token）。 */
  private loopCheckChanged;
  /** Fire due loops into the router session and run the daily briefing check. */
  private loopTick;
  private briefingTick;
  private scheduleRender;
  private renderNotebook;
  stop(): Promise<void>;
}
declare module '@deepseek-ai/dsh-llm' {
  interface MessageSourceMap {
    'mino-call': {
      kind: 'mino-call';
    };
  }
}
declare const name = "mino-call";
declare const inject: string[];
declare const Config: z.ZodPrefault<z.ZodObject<{
  workspaceRoot: z.ZodOptional<z.ZodString>;
  sources: z.ZodPrefault<z.ZodObject<{
    im: z.ZodPrefault<z.ZodObject<{
      enabled: z.ZodDefault<z.ZodBoolean>;
      botId: z.ZodDefault<z.ZodString>;
    }, z.core.$strip>>;
    webwatch: z.ZodPrefault<z.ZodObject<{
      enabled: z.ZodDefault<z.ZodBoolean>;
      intervalMinutes: z.ZodDefault<z.ZodNumber>;
      days: z.ZodDefault<z.ZodNumber>;
    }, z.core.$strip>>;
    mail: z.ZodPrefault<z.ZodObject<{
      enabled: z.ZodDefault<z.ZodBoolean>;
      intervalMinutes: z.ZodDefault<z.ZodNumber>;
      limit: z.ZodDefault<z.ZodNumber>;
      queries: z.ZodDefault<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>>;
    calendar: z.ZodPrefault<z.ZodObject<{
      enabled: z.ZodDefault<z.ZodBoolean>;
      intervalMinutes: z.ZodDefault<z.ZodNumber>;
      days: z.ZodDefault<z.ZodNumber>;
      sync: z.ZodDefault<z.ZodBoolean>;
    }, z.core.$strip>>;
    tasks: z.ZodPrefault<z.ZodObject<{
      enabled: z.ZodDefault<z.ZodBoolean>;
      intervalMinutes: z.ZodDefault<z.ZodNumber>;
      dueSoonMinutes: z.ZodDefault<z.ZodNumber>;
    }, z.core.$strip>>;
  }, z.core.$strip>>;
  proactive: z.ZodPrefault<z.ZodObject<{
    intervalMinutes: z.ZodDefault<z.ZodNumber>;
    decideModel: z.ZodOptional<z.ZodObject<{
      provider: z.ZodString;
      model: z.ZodString;
    }, z.core.$strip>>;
    notifyBudgetPerDay: z.ZodDefault<z.ZodNumber>;
    notifyMinIntervalMinutes: z.ZodDefault<z.ZodNumber>;
  }, z.core.$strip>>;
  notify: z.ZodPrefault<z.ZodObject<{
    botId: z.ZodDefault<z.ZodString>;
    targetId: z.ZodDefault<z.ZodString>;
    postToFeed: z.ZodDefault<z.ZodBoolean>;
  }, z.core.$strip>>;
  notebook: z.ZodPrefault<z.ZodObject<{
    path: z.ZodOptional<z.ZodString>;
  }, z.core.$strip>>;
  briefing: z.ZodPrefault<z.ZodObject<{
    enabled: z.ZodDefault<z.ZodBoolean>;
    hour: z.ZodDefault<z.ZodNumber>;
  }, z.core.$strip>>;
  worker: z.ZodPrefault<z.ZodObject<{
    kind: z.ZodDefault<z.ZodEnum<{
      "dsh-session": "dsh-session";
      cli: "cli";
    }>>;
    command: z.ZodDefault<z.ZodString>;
    timeoutMinutes: z.ZodDefault<z.ZodNumber>;
  }, z.core.$strip>>;
  loops: z.ZodDefault<z.ZodArray<z.ZodObject<{
    name: z.ZodString;
    everyMinutes: z.ZodNumber;
    prompt: z.ZodString;
    enabled: z.ZodDefault<z.ZodBoolean>;
  }, z.core.$strip>>>;
}, z.core.$strip>>;
type CallConfig = z.infer<typeof Config>;
declare function apply(ctx: Context, config: CallConfig): Promise<void>;
export { CallConfig, Config, DecideModel, JudgeContext, LlmStream, Loop, MATTER_STATUSES, MATTER_URGENCIES, Matter, MatterStatus, MatterUrgency, NOTIFY_URGENCIES, NewItem, NotifyBudget, ParsedStatus, ROUTER_PRESET, ROUTER_SESSION_ID, Runtime, type RuntimeOptions, STATUS_BLOCK_RE, Source, SourceHost, SourceItem, StateRow, TASK_STATUSES, Task, TaskHost, TaskStatus, WORKER_PRESET, WORKER_SESSION_PREFIX, WorkerConfig, answerTask, apply, budgetAllows, budgetSpend, callDomain, cancelTask, createTask, emptyBudget, handleWorkerOutput, heuristicUrgency, inject, judgeMatters, judgePrompt, loopCheckpointOf, name, onSessionEvent, onWorkerIdle, parseJudgeResponse, parseStatusBlock, recoverTasks, renderNotebook, sweepTaskTimeouts };