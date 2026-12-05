import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
// src/store.ts
/**
* mino-lore 的自有存储：`$DSH_HOME/mino-lore/store.json`。
* 只有自己的动态卡片和日记——定时任务实时从宿主 schedule 服务读，
* 记忆系统由 dsh-mnemon 全权管理（它的 Memory System 面板，不经手）。
*/
/** 存留的动态卡片上限；先丢最旧的已划掉卡片，再丢最旧的。 */
const MAX_ITEMS = 200;
/** 单篇日记的条数上限（防 runaway）。 */
const MAX_DIARY_ENTRIES = 200;
const STORE_DIR = join(process.env.DSH_HOME || join(homedir(), ".mino"), "mino-lore");
const STORE_FILE = join(STORE_DIR, "store.json");
function emptyStore() {
	return {
		items: [],
		diaries: {},
		watches: []
	};
}
function loadStore() {
	try {
		const raw = JSON.parse(readFileSync(STORE_FILE, "utf8"));
		const store = emptyStore();
		if (Array.isArray(raw?.items)) store.items = raw.items;
		if (raw && typeof raw.diaries === "object" && raw.diaries !== null) store.diaries = raw.diaries;
		if (Array.isArray(raw?.watches)) store.watches = raw.watches;
		if (raw?.focus && typeof raw.focus === "object") store.focus = {
			on: raw.focus.on === true,
			since: String(raw.focus.since ?? "")
		};
		return store;
	} catch {
		return emptyStore();
	}
}
function saveStore(store) {
	mkdirSync(dirname(STORE_FILE), { recursive: true });
	const tmp = STORE_FILE + ".tmp";
	writeFileSync(tmp, JSON.stringify(store));
	renameSync(tmp, STORE_FILE);
}
/** 本地日期键 YYYY-MM-DD（日记按本地日子归档）。 */
function dayKey(date) {
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
const DAY_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
/** 加一张动态卡片，返回它的 id。 */
function addItem(store, item) {
	const full = {
		id: "lr" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36),
		at: item.at ?? (/* @__PURE__ */ new Date()).toISOString(),
		kind: item.kind,
		title: item.title
	};
	if (item.body) full.body = item.body;
	if (item.sessionId) full.sessionId = item.sessionId;
	if (item.source) full.source = item.source;
	if (item.batchId) full.batchId = item.batchId;
	if (item.batchKind) full.batchKind = item.batchKind;
	if (item.suggestions?.length) full.suggestions = item.suggestions;
	if (item.card) full.card = item.card;
	if (item.refs?.length) full.refs = item.refs;
	if (item.cwd) full.cwd = item.cwd;
	store.items.push(full);
	if (store.items.length > MAX_ITEMS) {
		const dismissed = store.items.filter((i) => i.dismissed);
		const kept = store.items.filter((i) => !i.dismissed);
		const overflow = store.items.length - MAX_ITEMS;
		store.items = dismissed.length >= overflow ? [...dismissed.slice(overflow), ...kept] : kept.slice(-200);
	}
	return full;
}
/** 往某天的日记追加一条。date 缺省/非法时归今天。 */
function addDiaryEntry(store, date, text, sessionId) {
	const key = date && DAY_KEY_RE.test(date) ? date : dayKey(/* @__PURE__ */ new Date());
	const diary = store.diaries[key] ?? {
		entries: [],
		updatedAt: ""
	};
	const entry = {
		at: (/* @__PURE__ */ new Date()).toISOString(),
		text
	};
	if (sessionId) entry.sessionId = sessionId;
	diary.entries.push(entry);
	if (diary.entries.length > MAX_DIARY_ENTRIES) diary.entries = diary.entries.slice(-200);
	diary.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
	store.diaries[key] = diary;
	return {
		date: key,
		entry
	};
}
/** 删掉某天日记里的一条（按 at 精确匹配）。 */
function deleteDiaryEntry(store, date, at) {
	const diary = store.diaries[date];
	if (!diary) return false;
	const before = diary.entries.length;
	diary.entries = diary.entries.filter((e) => e.at !== at);
	if (diary.entries.length === before) return false;
	if (diary.entries.length === 0) delete store.diaries[date];
	else diary.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
	return true;
}
/** 登记一条「关注」追踪，返回它的 id。 */
function addWatch(store, watch) {
	const full = {
		id: "wt" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36),
		at: (/* @__PURE__ */ new Date()).toISOString(),
		...watch
	};
	store.watches.push(full);
	return full;
}
/** 按 id 摘一条 watch（返回被摘的，方便拿 scheduleId 去删宿主条目）。 */
function removeWatch(store, id) {
	const idx = store.watches.findIndex((w) => w.id === id);
	if (idx < 0) return void 0;
	return store.watches.splice(idx, 1)[0];
}
// src/observe.ts
/** 生态内已知的主动型 preset（agentPreset 持久化字段值）——专注闸与摘要注入的判据。 */
const GATE_PRESETS = /* @__PURE__ */ new Set([
	"mino-call-router",
	"mino-call-worker",
	"mino-brief"
]);
/** 收件箱里算「外部投递」之外的来源种类（人肉/模型/工具/系统提示都不算新闻）。 */
const INBOX_BORING_KINDS = /* @__PURE__ */ new Set([
	"user",
	"model",
	"tool",
	"system-prompt",
	"developer"
]);
const MAX_AUTO_TITLE = 120;
const MAX_AUTO_BODY = 600;
const CRED_CARD_COOLDOWN_MS = 6e5;
const MCP_FAIL_COOLDOWN_MS = 18e5;
const STATE_CARD_COOLDOWN_MS = 6e5;
const DIGEST_TTL_MS = 6e4;
function clip$1(s, max) {
	return s.length > max ? s.slice(0, max) : s;
}
const mkCounter = () => ({
	day: "",
	count: 0
});
const bump = (c, n = 1) => {
	const d = dayKey(/* @__PURE__ */ new Date());
	if (c.day !== d) {
		c.day = d;
		c.count = 0;
	}
	c.count += n;
};
/** 低频状态卡的冷却：同 key 在窗口内只出一张（防 A→B→A 抖动刷屏）。 */
function cooled(seen, key, windowMs) {
	const now = Date.now();
	if (now - (seen.get(key) ?? 0) < windowMs) return false;
	seen.set(key, now);
	return true;
}
/** 会话显示名：session/title 缓存 > preset 显示名 > preset id > id 前 8 位。 */
function sessionLabel(session, labels, presets, presetNames) {
	return labels.get(session.id) ?? presetNames.get(presets.get(session.id) ?? "") ?? presets.get(session.id) ?? session.id.slice(0, 8);
}
/** 按 linkId 幂等投卡（同键已存在就跳过——事件重放/重叠源不报两次）。 */
function postAutoCard(store, item) {
	if (item.linkId && store.items.some((i) => i.linkId === item.linkId)) return void 0;
	const full = addItem(store, {
		kind: item.kind,
		title: clip$1(item.title, MAX_AUTO_TITLE),
		body: item.body ? clip$1(item.body, MAX_AUTO_BODY) : void 0,
		sessionId: item.sessionId,
		source: item.source,
		card: item.card,
		refs: item.refs,
		suggestions: item.suggestions
	});
	full.linkId = item.linkId;
	return full;
}
/** 事件监听器的统一包裹：ctx.effect 挂 disposer + 内部 try/catch（宿主会吞，但不刷它的日志）。 */
function safeOn(ctx, name, fn) {
	ctx.effect(() => ctx.on(name, ((...args) => {
		try {
			fn(...args);
		} catch {}
	})));
}
function attachObservers(ctx) {
	const labels = /* @__PURE__ */ new Map();
	const presets = /* @__PURE__ */ new Map();
	/** preset id → 显示名（agentPresets.resolve 惰性回填；面缺席=显示原始 id）。 */
	const presetNames = /* @__PURE__ */ new Map();
	/** agentPresets 面三态缓存：undefined=没探测过，null=宿主没有，对象=有。 */
	let presetsFace;
	const busyAgents = /* @__PURE__ */ new Set();
	const credSeen = /* @__PURE__ */ new Map();
	/** 在飞的子任务（runId 集合）：subagent/start +1 / end −1，喂摘要不出卡。 */
	const inFlightSubagents = /* @__PURE__ */ new Set();
	/** 活施工队：team/* 事件记 teamId→Lead 会话，session/disposed 时清。 */
	const liveTeams = /* @__PURE__ */ new Map();
	/** 插件卸载不回滚 agent 作用域注册——按 agent 记的 disposer 账，卸载时全清。 */
	const mounted = /* @__PURE__ */ new Map();
	/** 会话的现行 cwd（workspace-root/change 活的值 > header.cwd 原值）。 */
	const sessionCwds = /* @__PURE__ */ new Map();
	/** 低频状态卡的冷却账（权限档/计划模式等 A→B→A 防抖）。 */
	const stateCardSeen = /* @__PURE__ */ new Map();
	/** MCP 失败卡的冷却账（每服务器名）。 */
	const mcpFailSeen = /* @__PURE__ */ new Map();
	let lastSchedules = null;
	let digestCache = {
		at: 0,
		text: ""
	};
	const state = {
		focusOn: loadStore().focus?.on === true,
		setFocus(on) {
			state.focusOn = on;
			digestCache.at = 0;
		}
	};
	/** 今日计数器（全喂摘要不出卡，跨天重置）。 */
	const turnsToday = mkCounter();
	const toolCallsToday = mkCounter();
	const stepsToday = mkCounter();
	const herMessagesToday = mkCounter();
	const tokensToday = mkCounter();
	const failedAttemptsToday = mkCounter();
	const retriesToday = mkCounter();
	const toolErrorsToday = mkCounter();
	const deliveriesToday = mkCounter();
	const jobsEnqueuedToday = mkCounter();
	const commandsToday = mkCounter();
	const workspaceChangesToday = mkCounter();
	const newSessionsToday = mkCounter();
	const post = (item, session) => {
		if (session && !item.cwd) item.cwd = sessionCwds.get(session.id) ?? session.header?.cwd;
		const store = loadStore();
		const created = postAutoCard(store, item);
		if (created) saveStore(store);
		digestCache.at = 0;
		return created;
	};
	const resolveLinkId = (linkId) => {
		const store = loadStore();
		const item = store.items.find((i) => i.linkId === linkId && !i.dismissed);
		if (!item) return;
		item.dismissed = true;
		saveStore(store);
		digestCache.at = 0;
	};
	/** 「小本本近况」注入文本：60s TTL 缓存（每次 prompt 组装都调，不能现算）。 */
	const digestText = () => {
		if (Date.now() - digestCache.at < DIGEST_TTL_MS) return digestCache.text;
		const store = loadStore();
		const day = dayKey(/* @__PURE__ */ new Date());
		const todayItems = store.items.filter((i) => !i.dismissed && i.at.slice(0, 10) === day);
		const unread = todayItems.filter((i) => !i.read).length;
		const pending = store.items.filter((i) => !i.dismissed && i.linkId?.startsWith("appr:")).length;
		const latest = store.items.filter((i) => !i.dismissed).slice(-1)[0];
		const lines = [];
		if (todayItems.length) lines.push(`今日动态 ${todayItems.length} 条（${unread} 条未读）${latest ? `，最新：「${clip$1(latest.title, 40)}」` : ""}`);
		if (pending) lines.push(`有 ${pending} 条审批在等她拍板`);
		const diary = store.diaries[day];
		lines.push(`今天的日记：${diary?.entries.length ? `已写 ${diary.entries.length} 条` : "还没写"}`);
		if (store.watches.length) lines.push(`长期追踪 ${store.watches.filter((w) => w.enabled).length} 个主题`);
		const actParts = [];
		if (turnsToday.count) actParts.push(`对话 ${turnsToday.count} 轮`);
		if (stepsToday.count) actParts.push(`跑了 ${stepsToday.count} 步`);
		if (herMessagesToday.count) actParts.push(`她发了 ${herMessagesToday.count} 条`);
		if (toolCallsToday.count) actParts.push(`调用工具 ${toolCallsToday.count} 次`);
		if (tokensToday.count) actParts.push(`约 ${tokensToday.count} tokens`);
		if (actParts.length) lines.push(`今天已${actParts.join("、")}`);
		const warnParts = [];
		if (failedAttemptsToday.count) warnParts.push(`模型尝试失败/中断 ${failedAttemptsToday.count} 次`);
		if (retriesToday.count) warnParts.push(`模型重试 ${retriesToday.count} 次`);
		if (toolErrorsToday.count) warnParts.push(`工具失败 ${toolErrorsToday.count} 次`);
		if (warnParts.length) lines.push(`异常：${warnParts.join("、")}`);
		const sysParts = [];
		if (deliveriesToday.count) sysParts.push(`外部投递 ${deliveriesToday.count} 条`);
		if (jobsEnqueuedToday.count) sysParts.push(`新排后台任务 ${jobsEnqueuedToday.count} 个`);
		if (commandsToday.count) sysParts.push(`命令 ${commandsToday.count} 个`);
		if (workspaceChangesToday.count) sysParts.push(`工作区变更 ${workspaceChangesToday.count} 次`);
		if (newSessionsToday.count) sysParts.push(`新开会话 ${newSessionsToday.count} 个`);
		if (sysParts.length) lines.push(sysParts.join("、"));
		if (inFlightSubagents.size) lines.push(`${inFlightSubagents.size} 个后台任务还在跑`);
		if (liveTeams.size) lines.push(`${liveTeams.size} 个施工队在干活`);
		if (busyAgents.size) lines.push(`当前 ${busyAgents.size} 个会话在忙`);
		if (state.focusOn) lines.push("她开了「专注模式」：少主动推送，等她来问。");
		digestCache = {
			at: Date.now(),
			text: lines.length ? `「小本本」近况（供参考，不用复述）：\n${lines.join("\n")}` : ""
		};
		return digestCache.text;
	};
	safeOn(ctx, "session/event", (session, event) => {
		const data = event.data ?? {};
		switch (event.type) {
			case "session/title": {
				const title = String(data.title || "").trim();
				if (title) labels.set(session.id, title);
				return;
			}
			case "agent-preset/selected": {
				const preset = String(data.agentPreset || "").trim();
				if (!preset) return;
				presets.set(session.id, preset);
				if (!presetNames.has(preset)) {
					if (presetsFace === void 0) try {
						presetsFace = ctx.get("agentPresets") ?? null;
					} catch {
						presetsFace = null;
					}
					presetsFace?.resolve(preset).then((p) => presetNames.set(preset, String(p?.name || preset))).catch(() => {});
				}
				return;
			}
			case "turn/end":
				bump(turnsToday);
				return;
			case "step/end":
				bump(stepsToday);
				return;
			case "user/message":
				if ((data.source ?? {}).kind === "user") bump(herMessagesToday);
				return;
			case "assistant/message": {
				const usage = data.usage;
				const total = Number(usage?.totalTokens);
				if (Number.isFinite(total) && total > 0) bump(tokensToday, total);
				return;
			}
			case "assistant/attempt":
				bump(failedAttemptsToday);
				return;
			case "tool/call":
				bump(toolCallsToday);
				return;
			case "tool/result":
				if (data.error) bump(toolErrorsToday);
				return;
			case "agent/inbox/spliced": {
				if (data.outcome === "canceled") return;
				const external = (Array.isArray(data.inserted) ? data.inserted : []).filter((m) => !INBOX_BORING_KINDS.has(String(m?.source?.kind ?? "")));
				if (external.length > 0) bump(deliveriesToday, external.length);
				return;
			}
			case "job/registered":
				bump(jobsEnqueuedToday);
				return;
			case "command/done":
				bump(commandsToday);
				if (data.kind !== "error") return;
				post({
					linkId: `cmderr:${session.id}:${String(data.commandId ?? "")}`,
					kind: "moment",
					source: "命令",
					sessionId: session.id,
					title: `「${sessionLabel(session, labels, presets, presetNames)}」有个命令跑失败了`,
					body: data.text ? clip$1(String(data.text), 200) : void 0
				}, session);
				return;
			case "llm/retry":
				bump(retriesToday);
				return;
			case "workspace/changes":
				bump(workspaceChangesToday);
				return;
			case "workspace-root/change": {
				const cwd = String(data.cwd || "");
				if (cwd) sessionCwds.set(session.id, cwd);
				return;
			}
			case "compaction/summary": {
				const tokens = Number(data.shadowedTokenCount);
				post({
					linkId: `compact:${session.id}:${String(data.compactionId ?? "")}`,
					kind: "moment",
					source: "上下文",
					sessionId: session.id,
					title: `「${sessionLabel(session, labels, presets, presetNames)}」折叠了${Number.isFinite(tokens) ? ` ${tokens} tokens` : "一段"}上下文`,
					body: [data.provider, data.model].filter(Boolean).map(String).join(" · ") || void 0
				}, session);
				return;
			}
			case "goal/change": {
				if (String(data.operation || "") === "clear") {
					post({
						linkId: `goal:${session.id}:clear:${String(data.clearedAt ?? "")}`,
						kind: "moment",
						source: "目标",
						sessionId: session.id,
						title: `「${sessionLabel(session, labels, presets, presetNames)}」的目标清空了`
					}, session);
					return;
				}
				const goal = data.goal ?? {};
				const objective = String(goal.objective || "").trim();
				if (!objective) return;
				post({
					linkId: `goal:${session.id}:${String(data.updatedAt ?? "")}`,
					kind: "moment",
					source: "目标",
					sessionId: session.id,
					title: `「${sessionLabel(session, labels, presets, presetNames)}」的目标：${clip$1(objective, 80)}`
				}, session);
				return;
			}
			case "permission/preset": {
				const preset = String(data.preset || "").trim();
				if (!preset || !cooled(stateCardSeen, `perm:${session.id}:${preset}`, STATE_CARD_COOLDOWN_MS)) return;
				post({
					linkId: `perm:${session.id}:${preset}:${Date.now()}`,
					kind: "moment",
					source: "权限",
					sessionId: session.id,
					title: `「${sessionLabel(session, labels, presets, presetNames)}」权限档切到「${clip$1(preset, 40)}」`
				}, session);
				return;
			}
			case "plan/mode":
				if (data.active !== true) return;
				if (!cooled(stateCardSeen, `plan:${session.id}`, STATE_CARD_COOLDOWN_MS)) return;
				post({
					linkId: `plan:${session.id}:${Date.now()}`,
					kind: "moment",
					source: "计划",
					sessionId: session.id,
					title: `「${sessionLabel(session, labels, presets, presetNames)}」进入计划模式`
				}, session);
				return;
			case "approval/asked":
				post({
					linkId: `appr:${session.id}:${String(data.id ?? "")}`,
					kind: "moment",
					source: "审批",
					sessionId: session.id,
					title: `${sessionLabel(session, labels, presets, presetNames)} 等你拍板：${clip$1(String(data.toolName || "一项操作"), 60)}`,
					body: data.reason ? clip$1(String(data.reason), 200) : void 0,
					suggestions: [{
						label: "去看看",
						prompt: "刚才那条待审批的操作是什么情况？"
					}]
				}, session);
				return;
			case "approval/decided":
				resolveLinkId(`appr:${session.id}:${String(data.id ?? "")}`);
				return;
			case "job/settled": {
				const status = String(data.status || "");
				const label = clip$1(String(data.label || "后台任务"), 60);
				post({
					linkId: `job:${session.id}:${String(data.jobId ?? "")}`,
					kind: status === "completed" ? "result" : "moment",
					source: "后台任务",
					sessionId: session.id,
					title: status === "completed" ? `后台任务完成：${label}` : `后台任务结束（${status || "未知"}）：${label}`,
					body: data.detail ? clip$1(String(data.detail), 200) : void 0
				}, session);
				return;
			}
			case "deliverables/presented": {
				const files = Array.isArray(data.files) ? data.files : [];
				const names = files.map((f) => String(f?.path ?? f).split(/[\\/]/).pop() || "").filter(Boolean).slice(0, 8);
				post({
					linkId: `deliv:${session.id}:${String(data.callId ?? "")}`,
					kind: "result",
					source: "交付",
					sessionId: session.id,
					title: `${sessionLabel(session, labels, presets, presetNames)} 交付了 ${files.length} 个文件`,
					card: names.length ? {
						type: "list",
						items: names
					} : void 0
				}, session);
				return;
			}
			case "team/member": {
				liveTeams.set(String(data.teamId), session.id);
				const member = data.member ?? {};
				const phase = String(member.phase || "");
				if (phase !== "active" && phase !== "failed") return;
				const name = clip$1(String(member.name || "成员"), 40);
				post({
					linkId: `team-m:${session.id}:${String(data.teamId)}:${String(member.id)}:${phase}`,
					kind: "moment",
					source: "施工队",
					sessionId: session.id,
					title: phase === "active" ? `施工队来了新成员「${name}」` : `施工队成员「${name}」启动失败`,
					body: phase === "failed" && member.error ? clip$1(String(member.error), 200) : void 0
				}, session);
				return;
			}
			case "team/task": {
				liveTeams.set(String(data.teamId), session.id);
				const task = data.task ?? {};
				if (String(task.status) !== "completed") return;
				post({
					linkId: `team-t:${session.id}:${String(data.teamId)}:${String(task.id)}`,
					kind: "result",
					source: "施工队",
					sessionId: session.id,
					title: `团队任务完成：${clip$1(String(task.subject || "任务"), 60)}${task.ownerName ? `（${clip$1(String(task.ownerName), 20)}）` : ""}`
				}, session);
				return;
			}
			default: return;
		}
	});
	safeOn(ctx, "schedule/changed", () => {
		const sched = ctx.get("schedule");
		if (!sched) return;
		sched.catalog().then((entries) => {
			const next = new Map(entries.map((e) => [e.id, {
				status: e.status,
				deliveredAt: e.lastDelivery?.deliveredAt
			}]));
			if (lastSchedules === null) {
				lastSchedules = next;
				return;
			}
			for (const e of entries) {
				const prev = lastSchedules.get(e.id);
				if (!prev) continue;
				if (e.status === "ended" && prev.status !== "ended") post({
					linkId: `sched-end:${e.id}`,
					kind: "moment",
					source: "定时任务",
					title: `定时任务「${clip$1(e.title, 50)}」已结束`
				});
				const delivered = e.lastDelivery?.deliveredAt;
				if (delivered && delivered !== prev.deliveredAt) post({
					linkId: `sched-run:${e.id}:${delivered}`,
					kind: "result",
					source: "定时任务",
					title: `定时任务「${clip$1(e.title, 50)}」跑了一轮`
				});
			}
			lastSchedules = next;
		}).catch(() => {});
	});
	safeOn(ctx, "subagent/start", (info) => {
		inFlightSubagents.add(info.runId);
	});
	safeOn(ctx, "subagent/end", (info) => {
		inFlightSubagents.delete(info.runId);
		const excerpt = (info.lastAssistantMessage ?? []).map((b) => b && typeof b === "object" && "text" in b ? String(b.text ?? "") : "").filter(Boolean).join(" ");
		post({
			linkId: `subagent:${info.runId}`,
			kind: "result",
			source: "后台任务",
			sessionId: info.parentSessionId,
			title: `后台任务${info.stopReason === "completed" ? "完成" : `结束（${String(info.stopReason || "未知")}）`}`,
			body: excerpt ? clip$1(excerpt.trim(), 300) : void 0
		});
	});
	safeOn(ctx, "agent/inbox/inserted", ({ agent, message }) => {
		const kind = String(message.source?.kind || "");
		if (INBOX_BORING_KINDS.has(kind)) return;
		post({
			linkId: `inbox:${agent.session.id}:${String(message.id ?? "")}`,
			kind: "moment",
			source: "收件",
			sessionId: agent.session.id,
			title: `「${sessionLabel(agent.session, labels, presets, presetNames)}」收到一条外部消息（${kind || "未知来源"}）`
		}, agent.session);
	});
	safeOn(ctx, "credentials/reference-updated", (ref) => {
		const key = String(ref);
		const now = Date.now();
		if (now - (credSeen.get(key) ?? 0) < CRED_CARD_COOLDOWN_MS) return;
		credSeen.set(key, now);
		post({
			linkId: `cred:${key}:${now}`,
			kind: "note",
			source: "凭据",
			title: `凭据 ${clip$1(key, 60)} 刚更新`
		});
	});
	safeOn(ctx, "agent/status", ({ agent, status }) => {
		if (status === "running") busyAgents.add(agent.session.id);
		else busyAgents.delete(agent.session.id);
	});
	safeOn(ctx, "session/created", (session) => {
		const created = Number(session.header?.createdAt);
		if (!Number.isFinite(created)) return;
		if (dayKey(new Date(created)) !== dayKey(/* @__PURE__ */ new Date())) return;
		bump(newSessionsToday);
	});
	safeOn(ctx, "mcp-manager/status", (name, status) => {
		if (status?.state !== "failed") return;
		if (!cooled(mcpFailSeen, String(name), MCP_FAIL_COOLDOWN_MS)) return;
		post({
			linkId: `mcp-fail:${String(name)}:${Date.now()}`,
			kind: "moment",
			source: "连接",
			title: `外部服务「${clip$1(String(name), 40)}」连接失败`,
			body: status.lastError ? clip$1(String(status.lastError), 200) : void 0,
			suggestions: [{
				label: "看看连接",
				prompt: "帮我检查一下外部服务连接状态，特别是刚失败的那个。"
			}]
		});
	});
	safeOn(ctx, "workflow/end", (info, result) => {
		const stop = String(result?.stopReason || "");
		const wname = clip$1(String(info?.meta?.name || "工作流"), 40);
		post({
			linkId: `wf:${String(info?.id ?? "")}`,
			kind: stop === "completed" ? "result" : "moment",
			source: "工作流",
			title: stop === "completed" ? `工作流「${wname}」跑完了` : `工作流「${wname}」${stop === "cancelled" ? "被取消" : "出错了"}`,
			body: result?.error ? clip$1(String(result.error), 200) : void 0
		});
	});
	safeOn(ctx, "session/disposed", (session) => {
		for (const [teamId, ownerId] of liveTeams) if (ownerId === session.id) liveTeams.delete(teamId);
		labels.delete(session.id);
		presets.delete(session.id);
		busyAgents.delete(session.id);
		sessionCwds.delete(session.id);
	});
	const mountFor = (agent) => {
		const disposers = [];
		const preset = agent.session.header?.agentPreset ?? "";
		const isSubagent = agent.session.header?.origin === "subagent";
		const gated = GATE_PRESETS.has(preset);
		if (gated) disposers.push(agent.ctx.on("llm/stream", (async function* (_options, next) {
			if (!state.focusOn) {
				yield* next();
				return;
			}
			yield {
				type: "finish",
				reason: { kind: "stop" }
			};
		})));
		if (!isSubagent && !gated) {
			const dispose = agent.ctx.systemPrompt?.context?.({
				name: "mino-lore:digest",
				order: 800,
				interpolate: false,
				text: () => digestText()
			});
			if (dispose) disposers.push(dispose);
		}
		return disposers;
	};
	ctx.effect(() => ctx.on("agent/created", (({ agent }) => {
		try {
			const stale = mounted.get(agent.session.id);
			mounted.delete(agent.session.id);
			for (const d of stale ?? []) try {
				d();
			} catch {}
			const disposers = mountFor(agent);
			if (disposers.length) mounted.set(agent.session.id, disposers);
		} catch {}
	})));
	safeOn(ctx, "agent/disposed", ({ agent }) => {
		const disposers = mounted.get(agent.session.id);
		mounted.delete(agent.session.id);
		for (const d of disposers ?? []) try {
			d();
		} catch {}
	});
	ctx.effect(() => () => {
		for (const disposers of mounted.values()) for (const d of disposers) try {
			d();
		} catch {}
		mounted.clear();
	});
	return state;
}
// src/index.ts
const name = "mino-lore";
const inject = ["webServer", "tools"];
const JSON_HEADERS = {
	"content-type": "application/json; charset=utf-8",
	"cache-control": "no-store"
};
const MAX_TITLE = 120;
const MAX_BODY = 4e3;
const MAX_DIARY_TEXT = 4e3;
const MAX_SOURCE = 40;
const MAX_SUGGESTIONS = 4;
const MAX_SUGGESTION_LABEL = 40;
const MAX_SUGGESTION_PROMPT = 400;
const MAX_BATCH = 24;
const MAX_WATCH_TOPIC = 60;
const MAX_WATCH_PROMPT = 600;
const WATCH_TIME_RE = /^\d{2}:\d{2}(:\d{2})?$/;
const FEEDBACK_SIGNALS = /* @__PURE__ */ new Set([
	"up",
	"down",
	"not_interested"
]);
function sendJson(res, status, body) {
	res.writeHead(status, JSON_HEADERS);
	res.end(JSON.stringify(body));
}
async function readBody(req) {
	let raw = "";
	for await (const chunk of req) raw += String(chunk);
	if (!raw) return {};
	try {
		const parsed = JSON.parse(raw);
		return parsed && typeof parsed === "object" ? parsed : {};
	} catch {
		return {};
	}
}
/** 从工具执行上下文取会话 id（来源字段以宿主为准，取空容忍）。 */
function sessionIdFromExec(exec) {
	try {
		const a = exec?.agent ?? exec?.caller ?? exec?.agentRef;
		if (a && typeof a === "object") {
			const session = a.session;
			if (session && typeof session === "object") {
				const sid = session.id;
				if (typeof sid === "string" && sid) return sid;
			}
			for (const key of ["sessionId", "id"]) {
				const v = a[key];
				if (typeof v === "string" && v) return v;
			}
		}
	} catch {}
	return "";
}
function clip(text, max) {
	return text.length > max ? text.slice(0, max) : text;
}
/** 把模型给的 suggestions 参数钳成 Suggestion[]（超长裁剪，非法条目丢弃）。 */
function clipSuggestions(input) {
	if (!Array.isArray(input)) return void 0;
	const out = [];
	for (const raw of input) {
		if (out.length >= MAX_SUGGESTIONS) break;
		if (!raw || typeof raw !== "object") continue;
		const label = String(raw.label || "").trim();
		const prompt = String(raw.prompt || "").trim();
		if (!label || !prompt) continue;
		out.push({
			label: clip(label, MAX_SUGGESTION_LABEL),
			prompt: clip(prompt, MAX_SUGGESTION_PROMPT)
		});
	}
	return out.length ? out : void 0;
}
/** 把模型给的 card 参数钳成 FeedCard（非法形状整个丢弃，不存半残结构）。 */
function clipCard(input) {
	if (!input || typeof input !== "object") return void 0;
	const c = input;
	if (c.type === "blocks") {
		const items = Array.isArray(c.items) ? c.items.map(clipBlock).filter((b) => b !== void 0).slice(0, 4) : [];
		return items.length ? {
			type: "blocks",
			items
		} : void 0;
	}
	return clipBlock(input);
}
function clipBlock(input) {
	if (!input || typeof input !== "object") return void 0;
	const c = input;
	switch (String(c.type)) {
		case "list": {
			const items = Array.isArray(c.items) ? c.items.map((i) => clip(String(i).trim(), 80)).filter(Boolean).slice(0, 8) : [];
			return items.length ? {
				type: "list",
				items
			} : void 0;
		}
		case "metric": {
			const value = String(c.value || "").trim();
			if (!value) return void 0;
			const out = {
				type: "metric",
				value: clip(value, 40)
			};
			if (c.unit) out.unit = clip(String(c.unit).trim(), 20);
			if (c.delta) out.delta = clip(String(c.delta).trim(), 40);
			return out;
		}
		case "metrics": {
			const items = Array.isArray(c.items) ? c.items.map((i) => {
				if (!i || typeof i !== "object") return null;
				const it = i;
				const label = clip(String(it.label ?? "").trim(), 24);
				const value = clip(String(it.value ?? "").trim(), 40);
				return label && value ? {
					label,
					value
				} : null;
			}).filter((i) => i !== null).slice(0, 4) : [];
			return items.length ? {
				type: "metrics",
				items
			} : void 0;
		}
		case "progress": {
			const done = Number(c.done);
			const total = Number(c.total);
			if (!Number.isFinite(done) || !Number.isFinite(total) || total <= 0) return void 0;
			const out = {
				type: "progress",
				done: Math.max(0, Math.min(done, total)),
				total
			};
			if (c.label) out.label = clip(String(c.label).trim(), 60);
			return out;
		}
		case "bars": {
			const items = Array.isArray(c.items) ? c.items.map((i) => {
				if (!i || typeof i !== "object") return null;
				const it = i;
				const label = clip(String(it.label ?? "").trim(), 40);
				const value = clip(String(it.value ?? "").trim(), 40);
				const ratio = Number(it.ratio);
				if (!label || !value || !Number.isFinite(ratio)) return null;
				const row = {
					label,
					value,
					ratio: Math.max(0, Math.min(1, ratio))
				};
				if (it.badge) row.badge = clip(String(it.badge).trim(), 24);
				if (it.hot === true) row.hot = true;
				return row;
			}).filter((i) => i !== null).slice(0, 6) : [];
			if (!items.length) return void 0;
			const out = {
				type: "bars",
				items
			};
			if (c.title) out.title = clip(String(c.title).trim(), 60);
			return out;
		}
		case "callout": {
			const text = clip(String(c.text ?? "").trim(), 400);
			if (!text) return void 0;
			const out = {
				type: "callout",
				text
			};
			if (c.title) out.title = clip(String(c.title).trim(), 80);
			return out;
		}
		case "grid": {
			const items = Array.isArray(c.items) ? c.items.map((i) => {
				if (!i || typeof i !== "object") return null;
				const it = i;
				const title = clip(String(it.title ?? "").trim(), 40);
				const text = clip(String(it.text ?? "").trim(), 80);
				return title && text ? {
					title,
					text
				} : null;
			}).filter((i) => i !== null).slice(0, 8) : [];
			return items.length ? {
				type: "grid",
				items
			} : void 0;
		}
	}
}
const KINDS = /* @__PURE__ */ new Set([
	"note",
	"result",
	"moment"
]);
/** 生成批次的语义类别（Today 批次 kind 表同款）；未列入的按普通标签处理。 */
const BATCH_KINDS = /* @__PURE__ */ new Set([
	"morning_brief",
	"evening_brief",
	"diary",
	"health_brief",
	"first_health_report",
	"weekly_health_report",
	"welcome",
	"feature_intro"
]);
/** 宿主 schedule 服务（可选，缺席时相关能力降级）。 */
function scheduleOf(ctx) {
	try {
		return ctx.get("schedule");
	} catch {
		return;
	}
}
function makeTools(ctx) {
	return [
		{
			name: "lore_post",
			description: "把一条动态投到用户的「小本本」页面（侧边栏「小本本」图标）。什么时候用：完成了一件值得让她看到结果的事（比如做完了报表、搭好了网页）、发现了值得她留意的事、或者她让你「记在小本本上」。日常闲聊不要投。投了就别在回复里再重复一遍。",
			parameters: {
				type: "object",
				additionalProperties: false,
				required: ["title"],
				properties: {
					title: {
						type: "string",
						description: "一句话标题，说明发生了什么（≤120字）。"
					},
					body: {
						type: "string",
						description: "可选。展开内容：结果摘要、文件位置、下一步建议。"
					},
					kind: {
						type: "string",
						enum: [
							"note",
							"result",
							"moment"
						],
						description: "note=随手记；result=做完的事交付；moment=值得留意。默认 note。"
					},
					source: {
						type: "string",
						description: "可选。这条动态来自哪（≤40字的小标签），比如「会话」「定时任务」「日报」。"
					},
					batch: {
						type: "string",
						description: "可选。批次标签（≤24字）——同一批产出的卡片传同一个标签（如「早便条」「晚便条」），feed 里会并成一组。散件别传。"
					},
					batchKind: {
						type: "string",
						enum: [
							"morning_brief",
							"evening_brief",
							"diary",
							"health_brief",
							"first_health_report",
							"weekly_health_report",
							"welcome",
							"feature_intro"
						],
						description: "可选。这一批的语义类别——早便条用 morning_brief、晚便条用 evening_brief、日记用 diary。传了 feed 批次头会显示对应的正式标题，不是简报类批次别传。"
					},
					card: {
						type: "object",
						additionalProperties: false,
						description: "可选。结构化卡体，标题正文不够用时再传：list（清单：{type,items:[]≤8条}）、metric（单指标：{type,value,unit?,delta?}）、metrics（指标条：{type,items:[{label,value}]≤4格}）、progress（进度：{type,done,total,label?}）、bars（对比图：{type,title?,items:[{label,value,ratio,badge?,hot?}]≤6行}，   ratio 0~1 是条形长度，badge 是行内小标记，hot=true 那行用主色）、grid（要点格：{type,items:[{title,text}]≤8格}，2列点+名+说明）、callout（高亮框：{type,title?,text}，给先例/警示/特别提醒用）、blocks（多段叠加：{type:'blocks',items:[完整块对象…]≤4}——items 里每个元素必须是一个带自己字段的完整块，如 {type:'blocks',items:[{type:'bars',items:[{label,value,ratio}]},{type:'callout',text}]}；一张卡同时放条形图+指标条+要点格+高亮框时用，按阅读顺序排块）。普通文字动态不要传。",
						properties: {
							type: {
								type: "string",
								enum: [
									"list",
									"metric",
									"metrics",
									"progress",
									"bars",
									"grid",
									"callout",
									"blocks"
								]
							},
							items: {
								type: "array",
								description: "list 用：字符串条目每条≤80字；metrics 用：{label,value} 对象 ≤4 格；bars 用：{label,value,ratio,badge?,hot?} ≤6 行；grid 用：{title,text} ≤8 格；blocks 用：每项是完整块对象 {type:…, …该块自己的字段}，如 {type:'grid',items:[{title,text}]}。"
							},
							value: {
								type: "string",
								description: "metric 用：数值文字（≤40字）。"
							},
							unit: {
								type: "string",
								description: "metric 用：单位（≤20字）。"
							},
							delta: {
								type: "string",
								description: "metric 用：变化量说明（≤40字），如「+3 封」。"
							},
							done: {
								type: "number",
								description: "progress 用：已完成数。"
							},
							total: {
								type: "number",
								description: "progress 用：总数（>0）。"
							},
							label: {
								type: "string",
								description: "progress 用：进度说明（≤60字）。"
							}
						}
					},
					refs: {
						type: "array",
						description: "可选。卡片底部的来源/引用小丸（≤4个，每个≤40字）：文件名、出处短标签，比如「.deploy-state」「会议纪要.md」。普通动态别传。",
						items: { type: "string" }
					},
					suggestions: {
						type: "array",
						description: "可选。卡片底部的建议按钮（≤4个）：她点一下就把 prompt 发回来找你。比如「展开说说」→展开讲。",
						items: {
							type: "object",
							additionalProperties: false,
							required: ["label", "prompt"],
							properties: {
								label: {
									type: "string",
									description: "按钮文字（≤40字）。"
								},
								prompt: {
									type: "string",
									description: "点按钮后发给你的话（≤400字）。"
								}
							}
						}
					}
				}
			},
			output: {
				schema: {
					type: "object",
					additionalProperties: false,
					properties: {
						ok: { type: "boolean" },
						message: { type: "string" },
						id: { type: "string" }
					}
				},
				render: (_args, value) => {
					return [{
						type: "text",
						text: value?.ok !== false ? "✓ 已投到小本本页" : "✗ " + String(value?.message || "没投成")
					}];
				}
			},
			async execute(args, exec) {
				const title = String(args?.title || "").trim();
				if (!title) return {
					ok: false,
					message: "标题是空的"
				};
				const store = loadStore();
				const item = addItem(store, {
					kind: KINDS.has(String(args?.kind)) ? args.kind : "note",
					title: clip(title, MAX_TITLE),
					body: args?.body ? clip(String(args.body).trim(), MAX_BODY) : void 0,
					sessionId: sessionIdFromExec(exec) || void 0,
					source: args?.source ? clip(String(args.source).trim(), MAX_SOURCE) : void 0,
					batchId: args?.batch ? clip(String(args.batch).trim(), MAX_BATCH) : void 0,
					batchKind: BATCH_KINDS.has(String(args?.batchKind)) ? String(args.batchKind) : void 0,
					card: clipCard(args?.card),
					refs: (() => {
						const r = Array.isArray(args?.refs) ? args.refs.map((x) => clip(String(x).trim(), 40)).filter(Boolean).slice(0, 4) : [];
						return r.length ? r : void 0;
					})(),
					suggestions: clipSuggestions(args?.suggestions)
				});
				saveStore(store);
				return {
					ok: true,
					id: item.id
				};
			}
		},
		{
			name: "diary_write",
			description: "往用户的日记里写一条（「小本本」页的「日记」标签）。什么时候用：今天发生了值得留下的事——一起做完的决定、她的状态、重要进展；或她让你「记到日记里」。像人写日记一样写，不要写成工作汇报。一天写几条就好，别事无巨细。",
			parameters: {
				type: "object",
				additionalProperties: false,
				required: ["text"],
				properties: {
					text: {
						type: "string",
						description: "日记内容，一两句话。"
					},
					date: {
						type: "string",
						description: "哪天（YYYY-MM-DD），默认今天。"
					}
				}
			},
			output: {
				schema: {
					type: "object",
					additionalProperties: false,
					properties: {
						ok: { type: "boolean" },
						message: { type: "string" },
						date: { type: "string" }
					}
				},
				render: (_args, value) => {
					return [{
						type: "text",
						text: value?.ok !== false ? "✓ 写进日记了" : "✗ " + String(value?.message || "没写成")
					}];
				}
			},
			async execute(args, exec) {
				const text = String(args?.text || "").trim();
				if (!text) return {
					ok: false,
					message: "内容是空的"
				};
				const store = loadStore();
				const { date } = addDiaryEntry(store, args?.date, clip(text, MAX_DIARY_TEXT), sessionIdFromExec(exec) || void 0);
				saveStore(store);
				return {
					ok: true,
					date
				};
			}
		},
		{
			name: "watch_add",
			description: "开始长期追踪一个主题——她说「关注一下 X」「以后帮我盯着 X」时用。会建一条每天定时去查的日程（出现在「定时」里，她可暂停可删），到点查到有新进展就 lore_post 投给她。只追她明确说要长期关注的；一次性的查一下直接查，别建追踪。",
			parameters: {
				type: "object",
				additionalProperties: false,
				required: ["topic"],
				properties: {
					topic: {
						type: "string",
						description: "追什么（≤60字），比如「竞品的定价变化」。"
					},
					prompt: {
						type: "string",
						description: "可选。到点让查者做的事（≤600字）；缺省用「看看这个主题有没有新进展，有就投一条卡到小本本」。"
					},
					time: {
						type: "string",
						description: "可选。每天几点查（HH:mm，本地时区），默认 09:30。"
					},
					preset: {
						type: "string",
						description: "可选。让哪个 preset 会话去查，默认 mino-brief（简报员）。"
					}
				}
			},
			output: {
				schema: {
					type: "object",
					additionalProperties: false,
					properties: {
						ok: { type: "boolean" },
						message: { type: "string" },
						id: { type: "string" }
					}
				},
				render: (_args, value) => {
					const v = value;
					return [{
						type: "text",
						text: v?.ok !== false ? "✓ 已开始追踪" : "✗ " + String(v?.message || "没建成")
					}];
				}
			},
			async execute(args) {
				const topic = String(args?.topic || "").trim();
				if (!topic) return {
					ok: false,
					message: "主题为空"
				};
				const time = WATCH_TIME_RE.test(String(args?.time || "")) ? String(args.time) : "09:30";
				const custom = String(args?.prompt || "").trim();
				const prompt = (custom ? clip(custom, MAX_WATCH_PROMPT) : "") || `追踪主题「${clip(topic, MAX_WATCH_TOPIC)}」：看看有没有值得告诉她的新进展——有就 lore_post 投一条（batch=关注，source=关注·${clip(topic, 20)}），没有就安静结束。`;
				const store = loadStore();
				const watch = addWatch(store, {
					topic: clip(topic, MAX_WATCH_TOPIC),
					prompt,
					enabled: true
				});
				const sched = scheduleOf(ctx);
				if (sched) try {
					watch.scheduleId = (await sched.create({
						title: `关注：${clip(topic, 40)}`,
						prompt,
						timing: {
							kind: "daily",
							daily: {
								time: time.length === 5 ? `${time}:00` : time,
								time_zone: "Asia/Shanghai"
							}
						},
						target: {
							kind: "new",
							create: { agentPreset: args?.preset ? clip(String(args.preset).trim(), 60) : "mino-brief" }
						}
					})).id;
				} catch {}
				saveStore(store);
				return {
					ok: true,
					id: watch.id,
					message: watch.scheduleId ? void 0 : "已记录，但宿主没有调度服务，不会自动跑"
				};
			}
		},
		{
			name: "watch_list",
			description: "列出正在长期追踪的主题（「关注 X」建的那些）。",
			parameters: {
				type: "object",
				additionalProperties: false,
				properties: {}
			},
			output: {
				schema: {
					type: "object",
					additionalProperties: false,
					properties: {
						ok: { type: "boolean" },
						watches: {
							type: "array",
							items: { type: "object" }
						}
					}
				},
				render: (_args, value) => {
					const ws = value?.watches ?? [];
					if (!ws.length) return [{
						type: "text",
						text: "没有在追的主题"
					}];
					const lines = ws.map((w) => `- ${w.topic}（id: ${w.id}${w.enabled ? "" : "，已暂停"}）`);
					return [{
						type: "text",
						text: `在追 ${ws.length} 个主题：\n${lines.join("\n")}`
					}];
				}
			},
			async execute() {
				return {
					ok: true,
					watches: loadStore().watches.map((w) => ({
						id: w.id,
						topic: w.topic,
						enabled: w.enabled,
						scheduled: !!w.scheduleId,
						at: w.at
					}))
				};
			}
		},
		{
			name: "watch_remove",
			description: "停止追踪一个主题（她说「别再看 X 了」时用）；连它的定时日程一起撤。先用 watch_list 拿 id。",
			parameters: {
				type: "object",
				additionalProperties: false,
				required: ["id"],
				properties: { id: {
					type: "string",
					description: "watch_list 里那条的 id；也可以直接给主题原文（唯一匹配才撤）。"
				} }
			},
			output: {
				schema: {
					type: "object",
					additionalProperties: false,
					properties: {
						ok: { type: "boolean" },
						message: { type: "string" }
					}
				},
				render: (_args, value) => {
					const v = value;
					return [{
						type: "text",
						text: v?.ok !== false ? "✓ 已撤掉" : "✗ " + String(v?.message || "没这条")
					}];
				}
			},
			async execute(args) {
				const id = String(args?.id || "").trim();
				const store = loadStore();
				let removed = removeWatch(store, id);
				if (!removed) {
					const hits = store.watches.filter((w) => w.topic === id || w.topic.includes(id));
					if (hits.length === 1 && hits[0]) removed = removeWatch(store, hits[0].id);
					else if (hits.length > 1) return {
						ok: false,
						message: `主题「${id}」对上 ${hits.length} 条，给具体 id：${hits.map((w) => w.id).join("、")}`
					};
				}
				if (!removed) return {
					ok: false,
					message: "没这条追踪，先 watch_list 看有哪些"
				};
				const sched = scheduleOf(ctx);
				if (sched && removed.scheduleId) try {
					await sched.edit({
						id: removed.scheduleId,
						action: "delete"
					});
				} catch {}
				saveStore(store);
				return {
					ok: true,
					message: `已撤「${removed.topic}」`
				};
			}
		}
	];
}
function apply(ctx) {
	const webServer = ctx.get("webServer");
	const tools = ctx.get("tools");
	const observe = attachObservers(ctx);
	const route = (path, handler) => {
		if (!webServer) return;
		ctx.effect(() => webServer.register({
			kind: "exact",
			path,
			handler: async (req, res) => {
				try {
					await handler(req, res);
				} catch (error) {
					sendJson(res, 500, {
						ok: false,
						error: String(error && error.message)
					});
				}
			}
		}));
	};
	route("/mino-lore/api/summary", async (_req, res) => {
		const store = loadStore();
		const items = store.items.filter((i) => !i.dismissed).slice(-100).reverse();
		let schedules = [];
		const schedule = ctx.get("schedule");
		if (schedule) try {
			schedules = (await schedule.catalog()).map((e) => ({
				id: e.id,
				title: e.title,
				kind: e.kind,
				status: e.status,
				nextAt: e.status === "active" ? e.scheduledAt : void 0,
				running: e.executionActive === true,
				lastDeliveredAt: e.lastDelivery?.deliveredAt
			}));
		} catch {}
		const diaryDates = Object.keys(store.diaries).sort().reverse();
		const oldest = [...store.items.map((i) => i.at), ...diaryDates].sort()[0];
		sendJson(res, 200, {
			ok: true,
			now: (/* @__PURE__ */ new Date()).toISOString(),
			today: dayKey(/* @__PURE__ */ new Date()),
			items,
			schedules,
			diaries: {
				count: diaryDates.length,
				latest: diaryDates[0] ?? null,
				todayHasDiary: diaryDates.includes(dayKey(/* @__PURE__ */ new Date()))
			},
			stats: {
				feedCount: store.items.filter((i) => !i.dismissed).length,
				diaryDays: diaryDates.length,
				oldestAt: oldest ?? null
			},
			focus: {
				on: observe.focusOn,
				since: store.focus?.since ?? null
			}
		});
	});
	/** 专注模式开关：GET 读态，POST {on} 写态——写进 store.focus 并同步内存闸旗。 */
	route("/mino-lore/api/focus", async (req, res) => {
		if ((req.method || "GET") === "POST") {
			const on = (await readBody(req)).on === true;
			const store = loadStore();
			store.focus = {
				on,
				since: (/* @__PURE__ */ new Date()).toISOString()
			};
			saveStore(store);
			observe.setFocus(on);
			if (on) {
				addItem(store, {
					kind: "note",
					source: "专注",
					title: "专注模式已开启：主动推送安静下来，等她来问。"
				});
				saveStore(store);
			}
			return sendJson(res, 200, {
				ok: true,
				focus: {
					on,
					since: store.focus.since
				}
			});
		}
		const store = loadStore();
		sendJson(res, 200, {
			ok: true,
			focus: {
				on: observe.focusOn,
				since: store.focus?.since ?? null
			}
		});
	});
	/** 定时任务的暂停/恢复（Today routines 同款操作）。 */
	route("/mino-lore/api/schedule/edit", async (req, res) => {
		const schedule = ctx.get("schedule");
		if (!schedule) return sendJson(res, 503, {
			ok: false,
			error: "没有调度服务"
		});
		const body = await readBody(req);
		const id = String(body.id || "");
		if (!id || typeof body.active !== "boolean") return sendJson(res, 400, {
			ok: false,
			error: "参数不对"
		});
		const result = await schedule.edit({
			id,
			action: "update",
			patch: { active: body.active }
		});
		if (result?.code) return sendJson(res, result.code === "schedule_not_found" ? 404 : 409, {
			ok: false,
			error: result.code
		});
		sendJson(res, 200, {
			ok: true,
			result
		});
	});
	route("/mino-lore/api/item", async (req, res) => {
		const body = await readBody(req);
		const title = String(body.title || "").trim();
		if (!title) return sendJson(res, 400, {
			ok: false,
			error: "标题是空的"
		});
		const store = loadStore();
		const item = addItem(store, {
			kind: KINDS.has(String(body.kind)) ? body.kind : "note",
			title: clip(title, MAX_TITLE),
			body: body.body ? clip(String(body.body).trim(), MAX_BODY) : void 0
		});
		saveStore(store);
		sendJson(res, 200, {
			ok: true,
			item
		});
	});
	route("/mino-lore/api/dismiss", async (req, res) => {
		const body = await readBody(req);
		const id = String(body.id || "");
		const store = loadStore();
		const item = store.items.find((i) => i.id === id);
		if (!item) return sendJson(res, 404, {
			ok: false,
			error: "没这条"
		});
		item.dismissed = true;
		saveStore(store);
		sendJson(res, 200, { ok: true });
	});
	/** 卡片反馈：up/down 留信号；not_interested 顺带划掉（Today「不感兴趣」语义）。 */
	route("/mino-lore/api/item/feedback", async (req, res) => {
		const body = await readBody(req);
		const id = String(body.id || "");
		const signal = String(body.signal || "");
		if (!FEEDBACK_SIGNALS.has(signal)) return sendJson(res, 400, {
			ok: false,
			error: "信号不对"
		});
		const store = loadStore();
		const item = store.items.find((i) => i.id === id);
		if (!item) return sendJson(res, 404, {
			ok: false,
			error: "没这条"
		});
		item.feedback = signal;
		if (signal === "not_interested") item.dismissed = true;
		saveStore(store);
		sendJson(res, 200, { ok: true });
	});
	/** 「调整卡片」自由文本：存进 item.adjustNotes，生成方经 feedbackSummary 按 source 取回。 */
	route("/mino-lore/api/item/adjust", async (req, res) => {
		const body = await readBody(req);
		const id = String(body.id || "");
		const note = clip(String(body.note || "").trim(), 300);
		if (!note) return sendJson(res, 400, {
			ok: false,
			error: "内容是空的"
		});
		const store = loadStore();
		const item = store.items.find((i) => i.id === id);
		if (!item) return sendJson(res, 404, {
			ok: false,
			error: "没这条"
		});
		item.adjustNotes = [...item.adjustNotes ?? [], note].slice(-3);
		saveStore(store);
		sendJson(res, 200, { ok: true });
	});
	/** 已读标记：{id} 单条；{all:true} 全部标已读。 */
	route("/mino-lore/api/item/read", async (req, res) => {
		const body = await readBody(req);
		const store = loadStore();
		const now = (/* @__PURE__ */ new Date()).toISOString();
		if (body.all === true) {
			for (const item of store.items) if (!item.read) item.read = now;
			saveStore(store);
			return sendJson(res, 200, { ok: true });
		}
		const id = String(body.id || "");
		const item = store.items.find((i) => i.id === id);
		if (!item) return sendJson(res, 404, {
			ok: false,
			error: "没这条"
		});
		if (!item.read) {
			item.read = now;
			saveStore(store);
		}
		sendJson(res, 200, { ok: true });
	});
	/** 置顶开关。 */
	route("/mino-lore/api/item/pin", async (req, res) => {
		const body = await readBody(req);
		const id = String(body.id || "");
		const store = loadStore();
		const item = store.items.find((i) => i.id === id);
		if (!item) return sendJson(res, 404, {
			ok: false,
			error: "没这条"
		});
		item.pinned = body.pinned === void 0 ? !item.pinned : body.pinned === true;
		saveStore(store);
		sendJson(res, 200, {
			ok: true,
			pinned: item.pinned
		});
	});
	/** 正在追踪的主题清单。 */
	/** 连接面：MCP 服务器视图（mcpManager.list）+ 工作区译名表（workspaceRegistry.list）。
	两个都是可选面——缺席回 null，客户端对应区块整条隐藏。 */
	route("/mino-lore/api/connections", async (_req, res) => {
		let mcp = null;
		try {
			const manager = ctx.get("mcpManager");
			if (manager) mcp = manager.list().map((s) => ({
				name: s.name,
				configured: s.configured,
				state: String(s.status?.state ?? "unknown"),
				tools: s.status?.state === "connected" ? s.status.toolCount : void 0,
				error: s.status?.lastError ? String(s.status.lastError).slice(0, 200) : void 0
			}));
		} catch {}
		let workspaces = null;
		try {
			const registry = ctx.get("workspaceRegistry");
			if (registry) workspaces = registry.list().map((w) => ({
				path: w.path,
				title: w.title
			}));
		} catch {}
		let skills = null;
		try {
			const registry = ctx.get("skills");
			if (registry) skills = (await registry.list()).length;
		} catch {}
		sendJson(res, 200, {
			ok: true,
			mcp,
			workspaces,
			skills
		});
	});
	route("/mino-lore/api/watches", async (_req, res) => {
		sendJson(res, 200, {
			ok: true,
			watches: loadStore().watches.map((w) => ({
				id: w.id,
				topic: w.topic,
				prompt: w.prompt,
				scheduleId: w.scheduleId ?? null,
				enabled: w.enabled,
				at: w.at
			}))
		});
	});
	/** 撤掉一条追踪：watch_remove 工具的 HTTP 对应物——连定时日程一起撤。 */
	route("/mino-lore/api/watch/delete", async (req, res) => {
		const body = await readBody(req);
		const id = String(body.id || "");
		const store = loadStore();
		const watch = store.watches.find((w) => w.id === id);
		if (!watch) return sendJson(res, 404, {
			ok: false,
			error: "没这条追踪"
		});
		const sched = scheduleOf(ctx);
		if (sched && watch.scheduleId) await sched.edit({
			id: watch.scheduleId,
			action: "delete"
		}).catch(() => {});
		removeWatch(store, id);
		saveStore(store);
		sendJson(res, 200, { ok: true });
	});
	route("/mino-lore/api/item/delete", async (req, res) => {
		const body = await readBody(req);
		const id = String(body.id || "");
		const store = loadStore();
		const before = store.items.length;
		store.items = store.items.filter((i) => i.id !== id);
		if (store.items.length === before) return sendJson(res, 404, {
			ok: false,
			error: "没这条"
		});
		saveStore(store);
		sendJson(res, 200, { ok: true });
	});
	route("/mino-lore/api/diaries", async (_req, res) => {
		const store = loadStore();
		sendJson(res, 200, {
			ok: true,
			dates: Object.entries(store.diaries).map(([date, diary]) => ({
				date,
				updatedAt: diary.updatedAt,
				count: diary.entries.length,
				preview: diary.entries[diary.entries.length - 1]?.text.slice(0, 80) ?? ""
			})).sort((a, b) => b.date.localeCompare(a.date))
		});
	});
	route("/mino-lore/api/diary", async (req, res) => {
		if ((req.method || "GET") === "POST") {
			const body = await readBody(req);
			const text = String(body.text || "").trim();
			if (!text) return sendJson(res, 400, {
				ok: false,
				error: "内容是空的"
			});
			const store = loadStore();
			const { date, entry } = addDiaryEntry(store, typeof body.date === "string" ? body.date : void 0, clip(text, MAX_DIARY_TEXT));
			saveStore(store);
			return sendJson(res, 200, {
				ok: true,
				date,
				entry
			});
		}
		const date = new URL(req.url || "", "http://127.0.0.1").searchParams.get("date") || dayKey(/* @__PURE__ */ new Date());
		const diary = loadStore().diaries[date];
		sendJson(res, 200, {
			ok: true,
			date,
			entries: diary?.entries ?? []
		});
	});
	route("/mino-lore/api/diary/delete", async (req, res) => {
		const body = await readBody(req);
		const store = loadStore();
		if (!deleteDiaryEntry(store, String(body.date || ""), String(body.at || ""))) return sendJson(res, 404, {
			ok: false,
			error: "没这条"
		});
		saveStore(store);
		sendJson(res, 200, { ok: true });
	});
	ctx.provide("mino-lore", { feedbackSummary() {
		const rows = /* @__PURE__ */ new Map();
		for (const item of loadStore().items) {
			if (!item.source) continue;
			const row = rows.get(item.source) ?? {
				source: item.source,
				up: 0,
				down: 0,
				notInterested: 0,
				adjustments: []
			};
			if (item.feedback === "up") row.up++;
			else if (item.feedback === "down") row.down++;
			else if (item.feedback === "not_interested") row.notInterested++;
			if (item.adjustNotes?.length) row.adjustments.push(...item.adjustNotes);
			row.adjustments = row.adjustments.slice(-5);
			rows.set(item.source, row);
		}
		return [...rows.values()].filter((r) => r.up + r.down + r.notInterested + r.adjustments.length > 0);
	} });
	if (tools) for (const tool of makeTools(ctx)) ctx.effect(() => tools.register(tool));
}
export { apply, inject, name };
