window.__ModuleLoader__.load({
	id: "mino-lore",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react_jsx_runtime = require("react/jsx-runtime");
		let react = require("react");
		// src/client/PanelIcon.tsx
		/** 侧栏「小本本」图标：左装订线的横格笔记本字形，壳层给尺寸和选中态。 */
		function PanelIcon({ size }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				"data-dsh-panel-entry": "lore",
				viewBox: "0 0 16 16",
				width: size,
				height: size,
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.3",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: "3.2",
						y: "2.5",
						width: "9.6",
						height: "11",
						rx: "1.6"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M6.3 2.5v11" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8.4 5.8h2.4M8.4 8h2.4M8.4 10.2h1.6" })
				]
			});
		}
		// src/client/api.ts
		async function getJson(url) {
			const res = await fetch(url, { cache: "no-store" });
			if (!res.ok) throw new Error(`${res.status}`);
			return await res.json();
		}
		async function postJson(url, body) {
			const res = await fetch(url, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(body)
			});
			if (!res.ok) throw new Error(`${res.status}`);
			return await res.json();
		}
		const api = {
			summary: () => getJson("/mino-lore/api/summary"),
			postItem: (title, kind = "note") => postJson("/mino-lore/api/item", {
				title,
				kind
			}),
			dismiss: (id) => postJson("/mino-lore/api/dismiss", { id }),
			/** 真删一条动态（dismiss 只是划出视野）。 */
			deleteItem: (id) => postJson("/mino-lore/api/item/delete", { id }),
			/** 卡片反馈：up/down 留信号；not_interested 顺带划掉。 */
			feedback: (id, signal) => postJson("/mino-lore/api/item/feedback", {
				id,
				signal
			}),
			/** 「调整卡片」自由文本：生成方按 source 取回并折进下次产出。 */
			adjust: (id, note) => postJson("/mino-lore/api/item/adjust", {
				id,
				note
			}),
			/** 置顶开关。 */
			setPin: (id, pinned) => postJson("/mino-lore/api/item/pin", {
				id,
				pinned
			}),
			/** 标已读：单条或全部。 */
			markRead: (id) => postJson("/mino-lore/api/item/read", id ? { id } : { all: true }),
			/** 定时任务暂停/恢复（id + 目标状态）。 */
			setScheduleActive: (id, active) => postJson("/mino-lore/api/schedule/edit", {
				id,
				active
			}),
			diaries: () => getJson("/mino-lore/api/diaries"),
			diary: (date) => getJson(`/mino-lore/api/diary?date=${encodeURIComponent(date)}`),
			addDiary: (text, date) => postJson("/mino-lore/api/diary", {
				text,
				date
			}),
			deleteDiaryEntry: (date, at) => postJson("/mino-lore/api/diary/delete", {
				date,
				at
			}),
			/** 追踪中的主题（live widget 对应物）。 */
			watches: () => getJson("/mino-lore/api/watches"),
			/** 撤掉一条追踪（连它的定时日程一起）。 */
			deleteWatch: (id) => postJson("/mino-lore/api/watch/delete", { id }),
			/** 语音笔记清单（voice-notes 自己的路由）；插件不在 → 404 由调用方转隐藏态。 */
			voiceNotes: () => getJson("/mino-voice-notes/api/list"),
			/** 日历连接器自己的路由（日程进展卡数据源）；插件不在 → 404 由调用方转「隐藏」态。 */
			calendarDay: (date) => getJson(`/mino-connector-calendar/api/day?date=${date}`),
			/** mino-brief 自己的路由（候简报行数据源）；插件不在 → 404 由调用方转「隐藏」态。 */
			briefPrefs: () => getJson("/mino-brief/api/prefs"),
			/** 连接面：MCP 服务器 + 工作区译名表 + 技能计数；面缺席时字段为 null → 调用方隐藏对应区块。 */
			connections: () => getJson("/mino-lore/api/connections"),
			/** 专注模式开关。 */
			setFocus: (on) => postJson("/mino-lore/api/focus", { on })
		};
		// \0dsh-css:D:\Projects\mino\tmp\quality-closeout-20261205\mino-plugin-snapshot-VKmN8B\source\packages\lore\src\client\lore.module.css.mjs
		const css = ".CZrLba_page{height:100%;color:var(--dsw-alias-label-primary);font-family:var(--dsw-font-family,var(--dsh-font-family-text));--t-ink:#26262e;--t-ink-2:#26262eb8;--t-ink-3:#26262e73;--t-ink-fill:#26262e14;--t-ink-fill-2:#26262e0a;--lore-accent:#a55ee8;--lore-accent-soft:#a55ee81c;--lore-accent-ink:#8b4ad0;--brand-pink:#ec6fb8;--lore-warn:#b87900;--lore-warn-soft:#ffc53d47;--lore-warn-ink:#8a5d00;--dawn-1:#b7ddfb;--dawn-2:#dfeafd;--dawn-3:#ffe2c3;--glass-bg:#ffffff5c;--glass-border:#fff6;--glass-inset:inset 0 1px 1px #ffffff40;--glass-e-bg:#fffc;--glass-e-border:#0000001a;--glass-e-shadow:-4px 8px 28px #6868680a, 0 2px 8px #6464640f;--card-bg:#fff9;--card-border:#fff6;--card-shadow:0 2px 10px #abacaf1f, inset 0 1px 1px #ffffff40;--card-blur:blur(4px);background:linear-gradient(#dcd9f6 0%,#e9e4f7 32%,#f3ecf4 60%,#f9e3ef 84%,#fadbec 100%);overflow-y:auto}body[data-ds-dark-theme] .CZrLba_page{--t-ink:#e8e8ec;--t-ink-2:#e8e8ecad;--t-ink-3:#e8e8ec6b;--t-ink-fill:#ffffff14;--t-ink-fill-2:#ffffff0a;--lore-accent:#b983f0;--lore-accent-soft:#b983f024;--lore-accent-ink:#cfa5f7;--brand-pink:#f08cc4;--lore-warn:#fbbf24;--lore-warn-soft:#fbbf2426;--lore-warn-ink:#fcd34d;--dawn-1:#16324e;--dawn-2:#20293f;--dawn-3:#3d2b1f;--glass-bg:#ffffff0f;--glass-border:#ffffff1a;--glass-inset:inset 0 1px 1px #ffffff0d;--glass-e-bg:#ffffff12;--glass-e-border:#ffffff14;--glass-e-shadow:-4px 8px 28px #0003, 0 2px 8px #00000026;--card-bg:#0a0a0a8c;--card-border:#ffffff1a;--card-shadow:0 2px 10px #0006, inset 0 1px 1px #ffffff0a;--card-blur:blur(4px);background:linear-gradient(#221f33 0%,#1e1b2c 32%,#1f1a24 60%,#291d29 84%,#2b1c28 100%)}.CZrLba_hero{padding:26px 0 18px;position:relative}.CZrLba_heroMain{z-index:1;position:relative}.CZrLba_heroDate{color:var(--t-ink-2);letter-spacing:.2px;margin-bottom:6px;font-size:13px}.CZrLba_heroGreeting{font-family:var(--font-sentient,\"Sentient\", Georgia, \"Times New Roman\", \"Songti SC\", \"STSong\", serif);letter-spacing:-.3px;background:linear-gradient(100deg, var(--t-ink) 55%, var(--brand-pink) 85%, var(--lore-accent) 100%);color:#0000;-webkit-background-clip:text;background-clip:text;margin:0;font-size:32px;font-weight:500;line-height:1.2}.CZrLba_heroStats{flex-wrap:wrap;gap:8px;margin-top:16px;display:flex}.CZrLba_statChip{background:var(--glass-bg);border:.5px solid var(--glass-border);box-shadow:var(--glass-inset);-webkit-backdrop-filter:blur(40px)saturate(1.4);color:var(--t-ink-2);font-variant-numeric:tabular-nums;border-radius:999px;padding:7px 12px;font-size:12px;line-height:1}button.CZrLba_statChip{cursor:pointer;font-family:inherit;transition:color .16s,border-color .16s}button.CZrLba_statChip:hover{color:var(--t-ink);border-color:var(--t-ink-3)}.CZrLba_heroSide{z-index:1;flex-direction:column;align-items:flex-end;gap:10px;display:flex;position:absolute;top:26px;right:0}.CZrLba_chatButton{cursor:pointer;color:#fff;background:var(--t-ink);border:0;border-radius:999px;padding:10px 20px;font-size:13px;font-weight:500;transition:opacity .14s,transform .14s}.CZrLba_chatButton:hover{opacity:.85;transform:translateY(-1px)}body[data-ds-dark-theme] .CZrLba_chatButton{color:#1a1a1c;background:#e8e8ec}.CZrLba_updatedAt{color:var(--t-ink-2);cursor:pointer;background:0 0;border:0;border-radius:6px;padding:2px 4px;font-size:11px}.CZrLba_updatedAt:hover{background:var(--t-ink-fill)}.CZrLba_workingBar{z-index:1;text-align:left;border:.5px solid var(--glass-border);background:var(--glass-e-bg);width:100%;max-width:860px;box-shadow:var(--glass-e-shadow);-webkit-backdrop-filter:blur(24px)saturate(1.2);color:var(--t-ink);cursor:pointer;border-radius:14px;align-items:center;gap:8px;margin:20px auto 0;padding:10px 14px;font-size:13px;animation:.3s both CZrLba_lore-fade-up;display:flex;position:relative}.CZrLba_workingBar:hover{border-color:var(--lore-accent)}.CZrLba_workingDot{background:var(--lore-accent);border-radius:50%;flex:none;width:8px;height:8px;animation:1.6s ease-in-out infinite CZrLba_lore-pulse}@keyframes CZrLba_lore-pulse{0%,to{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.82)}}@keyframes CZrLba_lore-fade-up{0%{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}.CZrLba_tabs{z-index:6;border:.5px solid var(--glass-border);width:fit-content;max-width:calc(100% - 24px);box-shadow:var(--glass-inset), 0 8px 24px #58688c24;-webkit-backdrop-filter:blur(40px)saturate(1.4);scrollbar-width:none;background:#ffffff6b;border-radius:999px;gap:2px;margin:14px auto 0;padding:5px;display:flex;position:sticky;top:12px;overflow-x:auto}.CZrLba_tabs::-webkit-scrollbar{display:none}.CZrLba_tab{color:var(--t-ink-2);cursor:pointer;white-space:nowrap;background:0 0;border:0;border-radius:999px;flex-shrink:0;align-items:center;gap:6px;height:30px;padding:4px 18px;font-size:14px;line-height:22px;transition:background-color .15s,color .15s,box-shadow .15s;display:inline-flex}.CZrLba_tab:hover{color:var(--t-ink)}.CZrLba_tab[data-active=true]{color:var(--t-ink);background:#ffffffeb;font-weight:500;box-shadow:0 1px 4px #3c3b411f}body[data-ds-dark-theme] .CZrLba_tabs{background:#1c1c228c}body[data-ds-dark-theme] .CZrLba_tab[data-active=true]{color:#ececf0;box-shadow:none;background:#ffffff24}.CZrLba_tabBadge{text-align:center;color:#fff;background:var(--lore-accent);border-radius:999px;min-width:15px;padding:3px 5px;font-size:10px;line-height:1}.CZrLba_body{max-width:773px;margin:0 auto;padding:8px 32px 72px}.CZrLba_page :is(button,input,textarea,[tabindex]):focus-visible{outline:2px solid var(--lore-accent);outline-offset:2px;border-radius:8px}.CZrLba_page .CZrLba_feedCard:focus-visible{border-radius:24px}.CZrLba_sectionTitle{color:var(--t-ink-2);align-items:baseline;gap:8px;margin:26px 0 12px;scroll-margin-top:76px;font-size:14px;font-weight:500;transition:background-color .4s cubic-bezier(.16,1,.3,1);display:flex}.CZrLba_sectionRow{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;display:flex}.CZrLba_sectionHint{color:var(--t-ink-3);margin:4px 0 0;font-size:13px;line-height:1.7}.CZrLba_countNote{color:var(--t-ink-3);font-variant-numeric:tabular-nums;font-size:12px;font-weight:400}.CZrLba_linkButton{color:var(--lore-accent-ink);cursor:pointer;background:0 0;border:0;border-radius:6px;margin-left:auto;padding:2px 4px;font-size:12px}.CZrLba_linkButton:hover{background:var(--lore-accent-soft)}.CZrLba_skeletonWrap{padding:10px 0}.CZrLba_skeletonRow{background:linear-gradient(100deg, var(--t-ink-fill-2) 40%, #ffffff8c 50%, var(--t-ink-fill-2) 60%);background-size:200% 100%;border-radius:24px;height:96px;margin-bottom:10px;animation:1.4s linear infinite CZrLba_lore-shimmer}@keyframes CZrLba_lore-shimmer{to{background-position:-200% 0}}.CZrLba_srOnly{clip:rect(0 0 0 0);white-space:nowrap;width:1px;height:1px;position:absolute;overflow:hidden}[data-lore-section-highlight]{background-color:#ffc75026;border-radius:16px;transition:background-color .4s cubic-bezier(.16,1,.3,1)}.CZrLba_spinning{animation:.9s linear infinite CZrLba_lore-spin;display:inline-block}@keyframes CZrLba_lore-spin{to{transform:rotate(360deg)}}.CZrLba_errorBox{border:.5px solid var(--glass-e-border);background:var(--glass-e-bg);width:100%;box-shadow:var(--glass-e-shadow);color:var(--dsw-alias-state-error-primary);cursor:pointer;text-align:center;border-radius:16px;margin-top:24px;padding:14px;font-size:13px;display:block}.CZrLba_emptyPanel{background:var(--t-ink-fill-2);text-align:center;border-radius:16px;margin-top:20px;padding:44px 28px}.CZrLba_emptyTitle{color:var(--t-ink);margin-bottom:8px;font-size:15px;font-weight:500}.CZrLba_emptyText{color:var(--t-ink-3);margin:0;font-size:13px;line-height:1.7}.CZrLba_eventsCard{margin-top:10px}.CZrLba_eventsCard .CZrLba_sectionTitle{margin-top:0}.CZrLba_eventJoin{background:var(--lore-accent);color:#fff;border-radius:999px;flex:none;align-items:center;padding:2px 8px;font-size:11px;font-weight:600;line-height:1.5;text-decoration:none;display:inline-flex}.CZrLba_eventJoin:hover{background:var(--lore-accent-ink)}.CZrLba_eventLoc{text-overflow:ellipsis;white-space:nowrap;max-width:140px;color:var(--t-ink-3);flex:none;font-size:11.5px;overflow:hidden}.CZrLba_latestBrief{text-align:center;flex-direction:column;align-items:center;gap:10px;margin:26px 0 4px;padding:18px 20px;display:flex}.CZrLba_latestBrief:before,.CZrLba_latestBrief:after{content:\"\";background:var(--t-ink-fill);border-radius:999px;width:min(200px,60%);height:1px}.CZrLba_latestBrief:after{margin-top:8px}.CZrLba_latestBriefText{color:var(--t-ink-2);margin:0;font-size:13px;line-height:1.7}.CZrLba_latestBriefCta{color:var(--lore-accent-ink);background:var(--lore-accent-soft);cursor:pointer;border:0;border-radius:999px;padding:8px 18px;font-size:12.5px;font-weight:600}.CZrLba_latestBriefCta:hover{filter:brightness(1.05)}.CZrLba_creatingCard{border:1px solid var(--card-border);min-height:160px;color:var(--t-ink);text-align:center;contain:layout style paint;border-radius:24px;justify-content:center;align-items:center;margin-top:10px;padding:16px 18px;font-size:13px;font-weight:500;display:flex;position:relative;overflow:hidden}.CZrLba_creatingCard:before{content:\"\";z-index:-1;filter:blur(18px);background:radial-gradient(38% 52% at 22% 34%,#ffc46e8c,#0000 70%),radial-gradient(42% 56% at 74% 26%,#a55ee873,#0000 70%),radial-gradient(46% 60% at 58% 78%,#ec6fb866,#0000 70%),radial-gradient(40% 50% at 30% 82%,#7ab2ff6b,#0000 70%);animation:9s ease-in-out infinite alternate CZrLba_lore-mesh;position:absolute;inset:-30%}@keyframes CZrLba_lore-mesh{0%{transform:translate(-2.5%,-1.5%)scale(1)}to{transform:translate(2.5%,1.5%)scale(1.06)}}body[data-ds-dark-theme] .CZrLba_creatingCard:before{opacity:.55}.CZrLba_feedBlocks .CZrLba_dayHead{margin-top:22px}.CZrLba_feedBlocks .CZrLba_dayHead:first-child{margin-top:10px}.CZrLba_dayHead{font-variant-numeric:tabular-nums;color:color-mix(in srgb, var(--t-ink) 60%, transparent);justify-content:center;align-items:center;gap:8px;margin:0;padding:20px 4px;font-size:12px;font-weight:400;line-height:16px;display:flex}.CZrLba_dayHead:before,.CZrLba_dayHead:after{content:\"\";opacity:.7;background:currentColor;flex:none;width:12px;height:.5px}.CZrLba_feedGroup{border-radius:16px;margin-top:16px;scroll-margin-top:112px;transition:background-color .4s cubic-bezier(.16,1,.3,1);position:relative}.CZrLba_feedGroup[data-batch-state=pending],.CZrLba_feedGroup[data-batch-state=recycled]{min-height:1px}.CZrLba_batchPark{visibility:hidden;pointer-events:none;width:100%;position:absolute;top:0;left:-10000px}.CZrLba_feedGroup[data-batch-enter=anim] .CZrLba_feedCard{animation:.25s both CZrLba_lore-card-in}@keyframes CZrLba_lore-card-in{0%{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}.CZrLba_cardVeil{z-index:4;-webkit-backdrop-filter:blur(2px)saturate(1.1);color:var(--t-ink-2);background:#ffffff80;border-radius:24px;justify-content:center;align-items:center;gap:8px;font-size:12px;animation:.18s .32s both CZrLba_lore-veil-in;display:flex;position:absolute;inset:0}body[data-ds-dark-theme] .CZrLba_cardVeil{background:#1c1c228c}@keyframes CZrLba_lore-veil-in{0%{opacity:0}to{opacity:1}}.CZrLba_veilSpin{border:2px solid var(--t-ink-3);border-top-color:var(--lore-accent);border-radius:50%;width:14px;height:14px;animation:.9s linear infinite CZrLba_lore-spin}.CZrLba_feedGroupHead{align-items:baseline;gap:6px;margin:4px 0 10px;display:flex}.CZrLba_feedGroupKind{color:var(--t-ink-2);font-size:13px;font-weight:500}.CZrLba_feedGroupDivider,.CZrLba_feedGroupCount{color:var(--t-ink-3);font-size:12px}.CZrLba_batchHead{z-index:4;text-align:center;flex-direction:column;align-items:center;padding:8px 4px 10px;display:flex;position:sticky;top:54px}.CZrLba_batchHead:before{content:\"\";z-index:-1;background:linear-gradient(to bottom, var(--page-bg-a,#dcd9f600) 30%, transparent);-webkit-backdrop-filter:blur(14px);position:absolute;inset:0 -30px -6px;-webkit-mask-image:linear-gradient(#000 55%,#0000);mask-image:linear-gradient(#000 55%,#0000)}.CZrLba_batchHeadTime{color:color-mix(in srgb, var(--t-ink) 30%, transparent);font-variant-numeric:tabular-nums;font-size:12px;font-weight:500;line-height:20px}.CZrLba_batchHeadTitle{letter-spacing:0;color:color-mix(in srgb, var(--t-ink) 80%, transparent);margin:0;font-size:14px;font-weight:500;line-height:20px;display:inline-block;position:relative}.CZrLba_titleAmbient{pointer-events:none;position:absolute;inset:-6px}.CZrLba_sparkle{opacity:0;will-change:transform, opacity;animation:ease-in-out infinite CZrLba_lore-sparkle-pop;position:absolute}@keyframes CZrLba_lore-sparkle-pop{0%,to{opacity:0;transform:scale(0)rotate(75deg)}35%,55%{opacity:var(--sp-op,.7);transform:scale(1)rotate(150deg)}}.CZrLba_bokeh{pointer-events:none;width:96px;height:96px;position:absolute;top:50%;left:50%;transform:translate(-50%,-56%)}.CZrLba_bokehSpin{animation:32s linear infinite CZrLba_lore-bokeh-spin;position:absolute;inset:0}.CZrLba_bokehHalo{filter:blur(6px);background:radial-gradient(circle,#ffbe6466,#ffbe6400 70%);border-radius:50%;width:72px;height:72px;animation:4.5s ease-in-out infinite CZrLba_lore-bokeh-halo;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%)}.CZrLba_bokehCore{background:#ffba5ce6;border-radius:50%;width:10px;height:10px;animation:4.5s ease-in-out infinite CZrLba_lore-bokeh-core;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%)}@keyframes CZrLba_lore-bokeh-spin{to{transform:rotate(360deg)}}@keyframes CZrLba_lore-bokeh-halo{0%,to{opacity:.55;transform:translate(-50%,-50%)scale(.92)}50%{opacity:.9;transform:translate(-50%,-50%)scale(1.08)}}@keyframes CZrLba_lore-bokeh-core{0%,to{opacity:.85}50%{opacity:1}}.CZrLba_batchHead[data-paused=true] .CZrLba_sparkle,.CZrLba_batchHead[data-paused=true] .CZrLba_bokehSpin,.CZrLba_batchHead[data-paused=true] .CZrLba_bokehHalo,.CZrLba_batchHead[data-paused=true] .CZrLba_bokehCore{animation-play-state:paused}@media (prefers-reduced-motion:reduce){.CZrLba_page *,.CZrLba_page :before,.CZrLba_page :after{transition-duration:.01ms!important;animation-duration:.01ms!important;animation-iteration-count:1!important}}.CZrLba_guidanceMark{width:20px;height:20px;color:var(--lore-accent);justify-content:center;align-items:center;margin-bottom:2px;font-size:14px;display:inline-flex}.CZrLba_unreadPill{z-index:12;color:#fff;cursor:pointer;background:#000;border:0;border-radius:16px;align-items:center;gap:6px;height:30px;margin:0 auto 10px;padding:0 16px;font-size:13px;font-weight:400;line-height:20px;animation:.22s both CZrLba_lore-fade-up;display:flex;position:sticky;top:54px;box-shadow:0 10px 5.4px #0000000d}.CZrLba_unreadPill:hover{background:#000000d9}body[data-ds-dark-theme] .CZrLba_unreadPill{color:#000;background:#fff}body[data-ds-dark-theme] .CZrLba_unreadPill:hover{background:#ffffffd9}.CZrLba_unreadPillIcon{font-size:12px}.CZrLba_customizeRow{justify-content:flex-end;gap:8px;margin:4px 0 2px;display:flex}.CZrLba_scheduleRow .CZrLba_iconButton{opacity:1}.CZrLba_watchHint{border:1px dashed var(--glass-e-border);background:#ffffff59;border-radius:24px;align-items:flex-start;gap:12px;margin-top:8px;padding:14px 16px;display:flex}.CZrLba_watchHintIcon{color:var(--lore-accent);margin-top:2px;font-size:18px}.CZrLba_watchHintText{flex:1;min-width:0}.CZrLba_watchHintTitle{color:var(--t-ink);font-size:13px;font-weight:600}.CZrLba_watchHintBody{color:var(--t-ink-2);margin:4px 0 10px;font-size:12px;line-height:1.6}.CZrLba_watchHintClose{color:var(--t-ink-3);cursor:pointer;background:0 0;border:0;padding:2px 4px;font-size:12px}.CZrLba_watchExamples{flex-wrap:wrap;align-items:center;gap:8px;margin-top:8px;display:flex}.CZrLba_watchExamplesLabel{color:var(--t-ink-3);font-size:12px}.CZrLba_widgetSection{margin-top:26px}.CZrLba_watchList{flex-direction:column;gap:10px;margin:0;padding:0;list-style:none;display:flex}.CZrLba_watchCard{border:1px solid var(--card-border);background:var(--card-bg);box-shadow:var(--card-shadow);-webkit-backdrop-filter:var(--card-blur);border-radius:24px;align-items:center;gap:10px;padding:14px 16px;display:flex;position:relative}.CZrLba_watchMain{flex:1;min-width:0}.CZrLba_watchTopic{color:var(--t-ink);text-overflow:ellipsis;white-space:nowrap;font-size:13px;font-weight:500;overflow:hidden}.CZrLba_watchCard[data-status=paused] .CZrLba_watchTopic{color:var(--t-ink-3)}.CZrLba_watchMeta{color:var(--t-ink-3);font-variant-numeric:tabular-nums;margin-top:3px;font-size:11px}.CZrLba_watchHover{opacity:0;align-items:center;gap:4px;height:30px;transition:opacity .15s 75ms;display:flex;position:absolute;top:-10px;right:6px}.CZrLba_watchHover:before{content:\"\";position:absolute;inset:-6px -14px}.CZrLba_watchCard:hover .CZrLba_watchHover,.CZrLba_watchCard:focus-within .CZrLba_watchHover{opacity:1;transition-delay:.15s}@media (hover:none){.CZrLba_watchHover{opacity:1}}.CZrLba_watchTime{height:26px;color:var(--t-ink-2);background:var(--glass-e-bg);border:.5px solid var(--glass-e-border);box-shadow:var(--glass-e-shadow);-webkit-backdrop-filter:blur(24px)saturate(1.4);font-variant-numeric:tabular-nums;white-space:nowrap;border-radius:999px;align-items:center;padding:0 12px;font-size:11px;display:inline-flex}.CZrLba_watchBtn{border:.5px solid var(--glass-e-border);background:var(--glass-e-bg);width:26px;height:26px;box-shadow:var(--glass-e-shadow);-webkit-backdrop-filter:blur(24px)saturate(1.4);color:var(--t-ink-2);cursor:pointer;border-radius:50%;justify-content:center;align-items:center;font-size:12px;line-height:1;display:inline-flex;position:relative}.CZrLba_watchBtn:hover{color:var(--t-ink)}.CZrLba_watchBtn[data-danger]:hover{color:var(--dsw-alias-state-error-primary)}.CZrLba_watchAsked{color:var(--lore-accent-ink);background:var(--lore-accent-soft);border-radius:999px;flex:none;padding:5px 10px;font-size:11px}body[data-ds-dark-theme] .CZrLba_watchHint{background:#ffffff0d}.CZrLba_scheduleList{border:.5px solid var(--glass-e-border);background:var(--glass-e-bg);box-shadow:var(--glass-e-shadow);-webkit-backdrop-filter:blur(24px)saturate(1.2);border-radius:16px;margin:0;padding:0;list-style:none;overflow:hidden}.CZrLba_scheduleRow{align-items:center;gap:10px;padding:11px 14px;font-size:13px;display:flex}.CZrLba_scheduleRow+.CZrLba_scheduleRow{border-top:.5px solid var(--glass-e-border)}.CZrLba_scheduleDot{background:var(--t-ink-3);border-radius:50%;flex:none;width:7px;height:7px}.CZrLba_scheduleDot[data-status=active]{background:var(--lore-accent)}.CZrLba_scheduleDot[data-status=paused]{background:var(--lore-warn)}.CZrLba_scheduleDot[data-status=soon]{background:#30a46c}.CZrLba_scheduleDot[data-status=ended]{opacity:.4}.CZrLba_scheduleRow[data-status=paused] .CZrLba_scheduleTitle,.CZrLba_scheduleRow[data-status=ended] .CZrLba_scheduleTitle{color:var(--t-ink-3)}.CZrLba_scheduleTitle{text-overflow:ellipsis;white-space:nowrap;min-width:0;color:var(--t-ink);flex:1;overflow:hidden}.CZrLba_scheduleTime{color:var(--t-ink-3);font-variant-numeric:tabular-nums;flex:none;font-size:12px}.CZrLba_chip{border:.5px solid var(--glass-e-border);color:var(--t-ink-2);border-radius:999px;flex:none;padding:4px 8px;font-size:11px;line-height:1}.CZrLba_chip[data-tone=active],.CZrLba_chip[data-tone=run]{color:var(--lore-accent-ink);background:var(--lore-accent-soft);border-color:#0000}.CZrLba_chip[data-tone=paused]{color:var(--lore-warn-ink);background:var(--lore-warn-soft);border-color:#0000}.CZrLba_chip[data-tone=ended]{opacity:.6}.CZrLba_chip[data-tone=soon]{color:#b0722a;background:#ffc46e3d}body[data-ds-dark-theme] .CZrLba_chip[data-tone=soon]{color:#f0c68a;background:#ffc46e24}.CZrLba_chip[data-tone=kind]{color:var(--t-ink-3)}.CZrLba_chip[data-tone=ok]{color:#1e8a54;background:#30a46c24;border-color:#0000}body[data-ds-dark-theme] .CZrLba_chip[data-tone=ok]{color:#52c98a;background:#4ade8026}.CZrLba_edgeLight{z-index:2;pointer-events:none;border-radius:inherit;mask-image:conic-gradient(from var(--cursor-angle,45deg) at center, black 3%, transparent 12%, transparent 88%, black 97%);-webkit-mask-image:conic-gradient(from var(--cursor-angle,45deg) at center, black 3%, transparent 12%, transparent 88%, black 97%);opacity:var(--edge-proximity,0);transition:opacity .25s cubic-bezier(.8,0,0,1);position:absolute;inset:-30px}.CZrLba_edgeLight:before{content:\"\";border-radius:inherit;position:absolute;inset:30px;box-shadow:inset 0 0 0 1px #f5daa3d9,inset 0 0 2px #f5daa399,inset 0 0 8px #f5daa373,inset 0 0 22px 2px #f5daa347,0 0 2px #f5daa380,0 0 14px #f5daa34d}.CZrLba_menuWrap{flex:none;position:relative}.CZrLba_menuWrap:before{content:\"\";position:absolute;inset:-4px -26px -12px -22px}.CZrLba_feedMenu{z-index:30;overscroll-behavior:contain;border:.5px solid var(--glass-e-border);background:var(--glass-e-bg);min-width:132px;max-height:calc(100dvh - 32px);box-shadow:var(--glass-e-shadow), 0 8px 24px #00000014;-webkit-backdrop-filter:blur(40px)saturate(1.4);transform-origin:100% 0;border-radius:16px;flex-direction:column;padding:6px;animation:.14s both CZrLba_lore-menu-in;display:flex;position:absolute;top:calc(100% + 6px);right:-6px;overflow-y:auto}@keyframes CZrLba_lore-menu-in{0%{opacity:0;transform:scale(.95)}to{opacity:1;transform:scale(1)}}.CZrLba_menuItem{text-align:left;height:36px;color:var(--t-ink-2);cursor:pointer;white-space:nowrap;background:0 0;border:0;border-radius:12px;align-items:center;gap:12px;padding:0 12px;font-size:13px;line-height:18px;display:flex}.CZrLba_menuItem:hover{background:var(--t-ink-fill);color:var(--t-ink)}.CZrLba_menuItem[data-active]{color:var(--lore-accent-ink)}.CZrLba_menuItemDanger{color:#ff3b30}.CZrLba_menuItemDanger:hover,.CZrLba_menuItemDanger:focus-visible{color:#ff3b30;background:#ff3b3014}.CZrLba_feedMenu[data-density=touch]{min-width:176px}.CZrLba_feedMenu[data-density=touch] .CZrLba_menuItem{height:auto;min-height:44px;font-size:16px}.CZrLba_feedEnd{text-align:center;color:var(--t-ink-3);margin:26px 0 0;font-size:12px;line-height:1.7}.CZrLba_feedList{flex-direction:column;gap:12px;margin:0;padding:0;list-style:none;display:flex}.CZrLba_feedCard{border:1px solid var(--card-border);background:var(--card-bg);box-shadow:var(--card-shadow);-webkit-backdrop-filter:var(--card-blur);--fc-accent:var(--lore-accent);--fc-accent-ink:var(--lore-accent-ink);--fc-accent-soft:var(--lore-accent-soft);--fc-accent-strong:#8b4ad0;border-radius:24px;padding:16px;font-size:13px;transition:border-color .14s,transform .14s;position:relative}.CZrLba_feedCard[data-kind=moment]{--fc-accent:var(--lore-warn);--fc-accent-ink:var(--lore-warn-ink);--fc-accent-soft:#b879001f;--fc-accent-strong:#96650a}.CZrLba_feedCard[data-kind=note]{--fc-accent:var(--brand-pink);--fc-accent-ink:#d14f97;--fc-accent-soft:#ec6fb81f;--fc-accent-strong:#d44a99}body[data-ds-dark-theme] .CZrLba_feedCard[data-kind=note]{--fc-accent-ink:#f7b2d8;--fc-accent-strong:#f08cc4}body[data-ds-dark-theme] .CZrLba_feedCard[data-kind=moment]{--fc-accent-soft:#fbbf2426;--fc-accent-strong:#fbbf24}body[data-ds-dark-theme] .CZrLba_feedCard{--fc-accent-strong:var(--lore-accent-ink)}.CZrLba_feedCard:hover{border-color:var(--t-ink-fill);transform:translateY(-1px)}.CZrLba_feedCard[data-nav]{cursor:pointer}.CZrLba_feedCard[data-unread]{border-color:color-mix(in srgb, var(--lore-accent) 38%, var(--glass-e-border))}.CZrLba_feedCard:has(.CZrLba_feedMenu){z-index:10}.CZrLba_feedHead{justify-content:space-between;align-items:center;gap:12px;margin-bottom:8px;display:flex}.CZrLba_feedProvider{letter-spacing:.05em;text-transform:uppercase;color:var(--fc-accent-ink);align-items:center;gap:6px;font-size:11px;font-weight:700;line-height:1.5;display:inline-flex}.CZrLba_feedKindIcon{font-size:11px}.CZrLba_feedWs{color:color-mix(in srgb, var(--t-ink) 50%, transparent);text-overflow:ellipsis;white-space:nowrap;flex:none;max-width:160px;font-size:11px;line-height:16px;overflow:hidden}.CZrLba_feedTime{color:color-mix(in srgb, var(--t-ink) 40%, transparent);font-variant-numeric:tabular-nums;flex:none;margin-left:auto;font-size:11px;line-height:16px}.CZrLba_feedContent{flex-direction:column;gap:14px;display:flex}.CZrLba_feedTitle{letter-spacing:-.02em;color:color-mix(in srgb, var(--t-ink) 82%, transparent);-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:16px;font-weight:700;line-height:1.45;display:-webkit-box;overflow:hidden}.CZrLba_feedBody{color:color-mix(in srgb, var(--t-ink) 60%, transparent);word-break:break-word;font-size:12.5px;line-height:1.625}.CZrLba_bodyP{white-space:pre-wrap;margin:0}.CZrLba_feedBody>*+*{margin-top:8px}.CZrLba_bodyNum{flex-direction:column;gap:6px;margin:0;padding:2px 0;list-style:none;display:flex}.CZrLba_bodyNum li{align-items:flex-start;gap:9px;display:flex;position:relative}.CZrLba_bodyNum li:not(:last-child):after{content:\"\";background:color-mix(in srgb, var(--fc-accent) 15%, transparent);border-radius:1px;width:1.5px;position:absolute;top:22px;bottom:-7px;left:8.5px}.CZrLba_bodyNumN{box-sizing:border-box;background:var(--fc-accent);color:#fff;text-align:center;font-variant-numeric:tabular-nums;border-radius:9px;flex:none;min-width:18px;height:18px;margin-top:1px;padding:0 4px;font-size:10.5px;font-weight:700;line-height:18px}.CZrLba_bodyNumText{flex:1;min-width:0}.CZrLba_bodyUl{flex-direction:column;gap:6px;margin:0;padding:2px 0;list-style:none;display:flex}.CZrLba_bodyUl li{padding-left:15px;position:relative}.CZrLba_bodyUl li:before{content:\"\";background:var(--fc-accent);border-radius:50%;width:6px;height:6px;position:absolute;top:7px;left:1px}.CZrLba_feedBodyClamped{-webkit-line-clamp:4;-webkit-box-orient:vertical;display:-webkit-box;overflow:hidden}.CZrLba_feedBodyClamped[data-clipped]{-webkit-mask-image:linear-gradient(#000 76.03%,#0000);mask-image:linear-gradient(#000 76.03%,#0000)}.CZrLba_feedExpand{color:var(--t-ink-3);cursor:pointer;background:0 0;border:0;margin-top:4px;padding:0;font-size:12px;line-height:1.5}.CZrLba_feedExpand:hover{color:var(--lore-accent)}.CZrLba_scheduleMore{color:var(--t-ink-3);cursor:pointer;background:0 0;border:0;margin:6px auto 0;padding:0;font-size:12px;line-height:1.5;display:block}.CZrLba_scheduleMore:hover{color:var(--lore-accent)}.CZrLba_modalScrim{z-index:200;-webkit-backdrop-filter:blur(2px);background:#080a0e42;justify-content:center;align-items:center;padding:24px;animation:.14s both CZrLba_lore-modal-scrim;display:flex;position:fixed;inset:0}@keyframes CZrLba_lore-modal-scrim{0%{opacity:0}to{opacity:1}}.CZrLba_modalCard{-webkit-backdrop-filter:blur(25px)saturate(1.4);background:#f6f6f6cc;border-radius:34px;flex-direction:column;gap:12px;width:min(556px,100%);max-height:min(760px,100vh - 48px);padding:20px;animation:.16s cubic-bezier(.32,.72,0,1) both CZrLba_lore-modal-in;display:flex;position:relative;overflow-y:auto;box-shadow:0 8px 40px #0000001f}body[data-ds-dark-theme] .CZrLba_modalCard{background:#282a30d9}.CZrLba_modalClose{background:var(--t-ink-fill);width:30px;height:30px;color:var(--t-ink-2);cursor:pointer;border:0;border-radius:50%;justify-content:center;align-items:center;font-size:13px;line-height:1;transition:background .12s;display:flex;position:absolute;top:14px;right:14px}.CZrLba_modalClose:hover{background:var(--t-ink-fill-2)}@keyframes CZrLba_lore-modal-in{0%{opacity:0;transform:scale(.96)translateY(6px)}to{opacity:1;transform:none}}.CZrLba_modalTitle{color:var(--t-ink);margin:0;font-size:18px;font-weight:500;line-height:28px}.CZrLba_modalTextarea{box-sizing:border-box;resize:none;width:100%;min-height:148px;font:inherit;color:var(--t-ink);background:0 0;border:0;outline:none;font-size:14px;line-height:22px}.CZrLba_modalTextarea::placeholder{color:var(--t-ink-3)}.CZrLba_modalFoot{align-items:center;gap:10px;display:flex}.CZrLba_modalCount{color:var(--t-ink-3);font-variant-numeric:tabular-nums;margin-left:auto;font-size:12px}.CZrLba_modalCount[data-over=true]{color:var(--dsw-alias-state-error-primary)}.CZrLba_modalConfirm{color:var(--t-ink-2);justify-content:space-between;align-items:center;gap:10px;font-size:13px;display:flex}.CZrLba_modalConfirmBtns{flex:none;gap:8px;display:flex}.CZrLba_adjustSaved{color:var(--t-ink-3);margin:0;font-size:12px}.CZrLba_suggestRow{flex-wrap:wrap;gap:10px;display:flex}.CZrLba_suggestChip{background:var(--t-ink-fill-2);color:var(--t-ink-2);cursor:pointer;border:none;border-radius:12px;min-width:80px;padding:8px 16px;font-size:14px;font-weight:600;line-height:1.5;transition:background-color .15s,color .15s}.CZrLba_suggestChip:hover:not(:disabled){background:var(--t-ink-fill);transition-duration:30ms}.CZrLba_suggestChip:active:not(:disabled){background:color-mix(in srgb, var(--t-ink) 14%, transparent)}.CZrLba_suggestChip:focus-visible{outline:2px solid color-mix(in srgb, var(--fc-accent) 45%, transparent)}.CZrLba_suggestChip[data-primary]{background:var(--fc-accent);color:#fff}.CZrLba_suggestChip[data-primary]:hover:not(:disabled){background:var(--fc-accent-strong);color:#fff}.CZrLba_suggestChip[data-primary]:active:not(:disabled){filter:brightness(.88)}.CZrLba_suggestChip:disabled{opacity:.45;cursor:not-allowed}.CZrLba_iconButton{color:var(--t-ink-3);cursor:pointer;opacity:0;background:0 0;border:0;border-radius:6px;padding:2px 6px;font-size:15px;line-height:1;transition:opacity .12s 75ms;position:relative}.CZrLba_iconButton:after{content:\"\";position:absolute;inset:-6px}@media (hover:none){.CZrLba_iconButton{opacity:1}}.CZrLba_feedCard:hover .CZrLba_iconButton,.CZrLba_diaryEntry:hover .CZrLba_iconButton,.CZrLba_menuWrap:focus-within .CZrLba_iconButton{opacity:1;transition-delay:.15s}.CZrLba_iconButton:focus-visible{opacity:1}.CZrLba_iconButton:hover{color:var(--t-ink);background:var(--t-ink-fill)}.CZrLba_miniButton{border:.5px solid var(--glass-e-border);color:var(--t-ink-2);cursor:pointer;background:0 0;border-radius:999px;flex:none;padding:5px 10px;font-size:11px;line-height:1}.CZrLba_miniButton:hover:not(:disabled){color:var(--lore-accent-ink);border-color:var(--lore-accent);background:var(--lore-accent-soft)}.CZrLba_miniButton:disabled{opacity:.5;cursor:default}.CZrLba_miniButton[data-active]{color:var(--lore-accent-ink);border-color:var(--lore-accent);background:var(--lore-accent-soft)}.CZrLba_feedCard[data-pinned]{border-color:var(--lore-accent)}.CZrLba_unreadDot{background:var(--lore-accent);border-radius:50%;flex:none;width:7px;height:7px}.CZrLba_cardList{color:color-mix(in srgb, var(--t-ink) 60%, transparent);flex-direction:column;gap:6px;margin:0;padding:0;font-size:12.5px;list-style:none;display:flex}.CZrLba_cardList li{border:1px solid var(--t-ink-fill-2);background:var(--t-ink-fill-2);border-radius:12px;align-items:center;gap:9px;padding:8px 12px;display:flex}.CZrLba_cardList li:before{content:\"\";background:var(--fc-accent);border-radius:50%;flex:none;width:6px;height:6px}.CZrLba_refRow{flex-wrap:wrap;gap:6px;display:flex}.CZrLba_refChip{background:color-mix(in srgb, var(--fc-accent) 9%, transparent);color:var(--fc-accent-ink);text-overflow:ellipsis;white-space:nowrap;border-radius:999px;align-items:center;max-width:100%;padding:4px 10px;font-size:11.5px;font-weight:600;line-height:1.4;display:inline-flex;overflow:hidden}.CZrLba_cardMetrics{border-top:1px solid var(--t-ink-fill-2);grid-auto-columns:1fr;grid-auto-flow:column;gap:0;padding-top:10px;display:grid}.CZrLba_cardMetricsCell{border-left:1px solid var(--t-ink-fill-2);flex-direction:column;gap:2px;min-width:0;padding:0 12px;display:flex}.CZrLba_cardMetricsCell:first-child{border-left:0;padding-left:0}.CZrLba_cardMetricsLabel{letter-spacing:.05em;text-transform:uppercase;color:color-mix(in srgb, var(--t-ink) 40%, transparent);font-size:10px;font-weight:700}.CZrLba_cardMetricsValue{letter-spacing:-.02em;color:color-mix(in srgb, var(--t-ink) 82%, transparent);font-variant-numeric:tabular-nums;text-overflow:ellipsis;white-space:nowrap;font-size:20px;font-weight:700;line-height:1.25;overflow:hidden}.CZrLba_cardMetric{align-items:baseline;gap:6px;display:flex}.CZrLba_cardMetricValue{letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:color-mix(in srgb, var(--t-ink) 85%, transparent);font-size:24px;font-weight:700;line-height:1.2}.CZrLba_cardMetricUnit{color:#0006;font-size:12px}body[data-ds-dark-theme] .CZrLba_cardMetricUnit{color:#fff6}.CZrLba_cardMetricDelta{color:var(--lore-accent-ink);font-size:12px}.CZrLba_cardProgress{align-items:center;gap:8px;display:flex}.CZrLba_cardProgressBar{background:var(--t-ink-fill);border-radius:3px;flex:1;height:6px;overflow:hidden}.CZrLba_cardProgressBar>span{background:var(--lore-accent);border-radius:3px;height:100%;display:block}.CZrLba_cardProgressText{color:var(--t-ink-3);flex:none;font-size:11px}.CZrLba_cardBars{border-top:1px solid var(--t-ink-fill-2);flex-direction:column;gap:8px;padding-top:10px;display:flex}.CZrLba_cardBarsTitle{letter-spacing:.05em;text-transform:uppercase;color:color-mix(in srgb, var(--t-ink) 40%, transparent);font-size:10px;font-weight:700}.CZrLba_cardBarsRow{flex-direction:column;gap:4px;font-size:12.5px;display:flex}.CZrLba_cardBarsHead{justify-content:space-between;align-items:baseline;gap:10px;display:flex}.CZrLba_cardBarsLabel{text-overflow:ellipsis;white-space:nowrap;min-width:0;color:color-mix(in srgb, var(--t-ink) 72%, transparent);font-weight:500;overflow:hidden}.CZrLba_cardBarsTrack{background:var(--t-ink-fill);border-radius:3px;height:5px;display:block;position:relative}.CZrLba_cardBarsFill,.CZrLba_cardBarsFillHot{border-radius:3px;height:100%;display:block}.CZrLba_cardBarsFill{background:color-mix(in srgb, var(--t-ink) 25%, transparent)}.CZrLba_cardBarsFillHot{background:var(--fc-accent)}.CZrLba_cardBarsValue{color:color-mix(in srgb, var(--t-ink) 82%, transparent);font-variant-numeric:tabular-nums;flex:none;font-size:12px;font-weight:600}.CZrLba_cardBarsBadge{background:color-mix(in srgb, var(--fc-accent) 12%, transparent);color:var(--fc-accent-ink);white-space:nowrap;border-radius:999px;padding:1px 7px;font-size:10.5px;font-weight:600;line-height:1.5;position:absolute;top:50%;right:4px;transform:translateY(-50%)}.CZrLba_cardGrid{border-top:1px solid var(--t-ink-fill-2);grid-template-columns:repeat(2,1fr);gap:10px 14px;padding-top:10px;display:grid}.CZrLba_cardGridCell{flex-direction:column;gap:3px;min-width:0;padding-left:14px;display:flex;position:relative}.CZrLba_cardGridCell:before{content:\"\";background:var(--fc-accent);border-radius:50%;width:6px;height:6px;position:absolute;top:5px;left:0}.CZrLba_cardGridTitle{color:color-mix(in srgb, var(--t-ink) 82%, transparent);text-overflow:ellipsis;white-space:nowrap;font-size:12.5px;font-weight:600;overflow:hidden}.CZrLba_cardGridText{color:color-mix(in srgb, var(--t-ink) 55%, transparent);font-size:11.5px;line-height:1.5}.CZrLba_cardCallout{background:color-mix(in srgb, var(--fc-accent) 8%, transparent);border:1px solid color-mix(in srgb, var(--fc-accent) 18%, transparent);border-radius:12px;flex-direction:column;gap:4px;padding:12px 14px;display:flex}.CZrLba_cardCalloutTitle{color:var(--fc-accent-ink);font-size:12px;font-weight:700}.CZrLba_cardCalloutText{color:color-mix(in srgb, var(--t-ink) 72%, transparent);font-size:12.5px;line-height:1.6}.CZrLba_jobList{flex-direction:column;gap:10px;margin:0;padding:0;list-style:none;display:flex}.CZrLba_jobCard{border:1px solid var(--card-border);background:var(--card-bg);box-shadow:var(--card-shadow);-webkit-backdrop-filter:var(--card-blur);border-radius:24px;padding:14px 16px;animation:.26s both CZrLba_lore-fade-up}.CZrLba_jobCard[data-status=running]{border-left:3px solid var(--lore-accent)}.CZrLba_jobCard[data-status=failed],.CZrLba_jobCard[data-status=killed]{border-left:3px solid var(--dsw-alias-state-error-primary)}.CZrLba_jobHead{align-items:center;gap:10px;display:flex}.CZrLba_jobStatus{background:var(--t-ink-3);border-radius:50%;flex:none;width:8px;height:8px}.CZrLba_jobStatus[data-status=running],.CZrLba_jobStatus[data-status=stopping]{background:var(--lore-accent);animation:1.6s ease-in-out infinite CZrLba_lore-pulse}.CZrLba_jobStatus[data-status=completed]{background:#30a46c}.CZrLba_jobStatus[data-status=failed],.CZrLba_jobStatus[data-status=killed]{background:var(--dsw-alias-state-error-primary)}.CZrLba_jobLabel{min-width:0;color:var(--t-ink);text-overflow:ellipsis;white-space:nowrap;flex:1;font-size:13px;font-weight:500;overflow:hidden}.CZrLba_jobTime{color:var(--t-ink-3);font-variant-numeric:tabular-nums;flex:none;font-size:11px}.CZrLba_jobDetail{color:var(--t-ink-3);word-break:break-word;margin-top:6px;font-size:12px;line-height:1.6}.CZrLba_jobFoot{align-items:center;gap:8px;margin-top:10px;display:flex}.CZrLba_quickAdd{gap:8px;display:flex}.CZrLba_quickInput{min-width:160px;height:32px;color:var(--t-ink);background:var(--glass-e-bg);border:.5px solid var(--glass-e-border);border-radius:9px;outline:none;flex:1;padding:0 12px;font-size:13px}.CZrLba_quickInput::placeholder{color:var(--t-ink-3)}.CZrLba_quickInput:focus{border-color:var(--lore-accent)}.CZrLba_quickButton{cursor:pointer;color:#fff;background:var(--t-ink);border:0;border-radius:999px;height:32px;padding:0 14px;font-size:13px}body[data-ds-dark-theme] .CZrLba_quickButton{color:#1a1a1c}.CZrLba_quickButton:disabled{opacity:.45;cursor:default}.CZrLba_aboutCard{border:1px solid var(--card-border);background:linear-gradient(160deg, var(--lore-accent-soft), transparent 70%), var(--card-bg);box-shadow:var(--card-shadow);-webkit-backdrop-filter:var(--card-blur);border-radius:24px;margin-top:18px;padding:18px 20px}.CZrLba_aboutTitle{color:var(--t-ink);margin:0 0 4px;font-size:14px;font-weight:500}.CZrLba_diaryDetail{border:1px solid var(--card-border);background:var(--card-bg);box-shadow:var(--card-shadow);-webkit-backdrop-filter:var(--card-blur);border-radius:24px;min-height:200px;padding:18px 20px}.CZrLba_diaryEntries{margin:0 0 14px;padding:0;list-style:none}.CZrLba_diaryEntry{align-items:baseline;gap:10px;padding:9px 0;display:flex}.CZrLba_diaryEntry+.CZrLba_diaryEntry{border-top:.5px solid var(--glass-e-border)}.CZrLba_diaryTime{color:var(--t-ink-3);font-variant-numeric:tabular-nums;flex:none;padding-top:2px;font-size:12px}.CZrLba_diaryBody{flex:1;min-width:0}.CZrLba_authorBadge{vertical-align:1px;border-radius:999px;margin-right:8px;padding:3px 7px;font-size:10px;line-height:1;display:inline-block}.CZrLba_authorBadge[data-author=agent]{color:var(--lore-accent-ink);background:var(--lore-accent-soft)}.CZrLba_authorBadge[data-author=me]{color:var(--t-ink-3);background:var(--t-ink-fill)}.CZrLba_diaryText{color:var(--t-ink);white-space:pre-wrap;word-break:break-word;font-family:Kaiti SC,STKaiti,KaiTi,楷体,Georgia,serif;font-size:14px;line-height:1.85}.CZrLba_diaryEntry .CZrLba_iconButton{flex:none;align-self:center}.CZrLba_pageTitleRow{justify-content:space-between;align-items:center;gap:12px;margin-top:26px;display:flex}.CZrLba_pageTitle{letter-spacing:-.2px;color:var(--t-ink);margin:0;font-size:22px;font-weight:500}.CZrLba_createButton{cursor:pointer;height:34px;color:var(--t-ink);border:0;border:.5px solid var(--glass-border);background:#ffffffd9;border-radius:999px;padding:0 16px;font-size:13px;font-weight:500;transition:transform .14s,box-shadow .14s;box-shadow:0 1px 4px #3c3b411a}.CZrLba_createButton:hover{transform:translateY(-1px);box-shadow:0 4px 12px #3c3b4129}body[data-ds-dark-theme] .CZrLba_createButton{background:#ffffff1f}.CZrLba_backButton{cursor:pointer;width:34px;height:34px;color:var(--t-ink-2);border:0;border:.5px solid var(--glass-border);background:#ffffffbf;border-radius:50%;flex:none;font-size:20px;line-height:1;box-shadow:0 1px 4px #3c3b411a}.CZrLba_backButton:hover{background:#fffffff2}body[data-ds-dark-theme] .CZrLba_backButton{background:#ffffff1a}.CZrLba_segmented{background:#7676801f;border-radius:999px;gap:4px;margin-top:18px;padding:3px;display:flex;position:relative}.CZrLba_segPill{background:#fff;border-radius:999px;height:40px;transition:transform .3s cubic-bezier(.32,.72,0,1),width .3s cubic-bezier(.32,.72,0,1);position:absolute;top:3px;left:0;box-shadow:0 3px 8px #0000001f,0 3px 1px #0000000a}.CZrLba_seg{z-index:1;height:40px;color:var(--t-ink-2);cursor:pointer;background:0 0;border:0;border-radius:999px;flex:1;justify-content:center;align-items:center;gap:7px;font-size:14px;transition:color .15s;display:flex;position:relative}.CZrLba_seg:hover{color:var(--t-ink)}.CZrLba_seg[data-active=true]{color:var(--t-ink);font-weight:500}.CZrLba_segIcon{font-size:15px;line-height:1}body[data-ds-dark-theme] .CZrLba_segmented{background:#ffffff14}body[data-ds-dark-theme] .CZrLba_segPill{box-shadow:none;background:#ffffff29}body[data-ds-dark-theme] .CZrLba_seg[data-active=true]{color:#ececf0}.CZrLba_recoTitle{color:var(--t-ink);margin:22px 0 12px;font-size:16px;font-weight:500}.CZrLba_recoList{gap:10px;margin:0;padding:0;list-style:none;display:grid}.CZrLba_recoCard{background:var(--card-bg);border:1px solid var(--card-border);box-shadow:var(--card-shadow);-webkit-backdrop-filter:var(--card-blur);border-radius:24px;align-items:center;gap:14px;padding:14px 16px;transition:background-color .15s;display:flex}.CZrLba_recoCard:hover{background:#ffffffb8}body[data-ds-dark-theme] .CZrLba_recoCard{background:#0a0a0a8c}body[data-ds-dark-theme] .CZrLba_recoCard:hover{background:#1e1e2499}.CZrLba_recoIcon{border-radius:10px;flex:none;justify-content:center;align-items:center;width:34px;height:34px;font-size:16px;display:flex}.CZrLba_recoIcon[data-tone=blue]{color:#8b4ad0;background:#a55ee824}.CZrLba_recoIcon[data-tone=violet]{color:#7c4de8;background:#8b5cf621}.CZrLba_recoIcon[data-tone=green]{color:#1e8a54;background:#30a46c21}.CZrLba_recoIcon[data-tone=amber]{color:#8a5d00;background:#ffc53d33}.CZrLba_recoIcon[data-tone=red]{color:#c93a3f;background:#e5484d1c}.CZrLba_recoIcon[data-tone=pink]{color:#d44d82;background:#ec5b8d21}body[data-ds-dark-theme] .CZrLba_recoIcon[data-tone=blue]{color:#cfa5f7}body[data-ds-dark-theme] .CZrLba_recoIcon[data-tone=violet]{color:#b39afb}body[data-ds-dark-theme] .CZrLba_recoIcon[data-tone=green]{color:#52c98a}body[data-ds-dark-theme] .CZrLba_recoIcon[data-tone=amber]{color:#fbbf24}body[data-ds-dark-theme] .CZrLba_recoIcon[data-tone=red]{color:#f07f83}body[data-ds-dark-theme] .CZrLba_recoIcon[data-tone=pink]{color:#f48ab3}.CZrLba_recoText{flex-direction:column;flex:1;gap:3px;min-width:0;display:flex}.CZrLba_recoName{color:var(--t-ink);font-size:14px;font-weight:500}.CZrLba_recoDesc{color:var(--t-ink-3);-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:12px;line-height:1.55;display:-webkit-box;overflow:hidden}.CZrLba_recoAdd{cursor:pointer;width:30px;height:30px;color:var(--t-ink-2);background:#ffffffe6;border:0;border-radius:50%;flex:none;font-size:16px;line-height:1;transition:transform .15s,color .15s;box-shadow:0 1px 4px #3c3b4124}.CZrLba_recoCard:hover .CZrLba_recoAdd,.CZrLba_recoAdd:hover{color:var(--t-ink);transform:scale(1.05)}.CZrLba_recoAdd:disabled{color:var(--lore-accent)}body[data-ds-dark-theme] .CZrLba_recoAdd{background:#ffffff24}.CZrLba_catGrid{grid-template-columns:repeat(3,1fr);gap:12px;margin:10px 0 18px;display:grid}.CZrLba_catCard{text-align:left;cursor:pointer;color:var(--t-ink);background:var(--card-bg);border:0;border:.5px solid var(--card-border);box-shadow:var(--card-shadow);-webkit-backdrop-filter:var(--card-blur);border-radius:16px;flex-direction:column;align-items:flex-start;gap:8px;padding:16px;transition:transform .14s,box-shadow .14s;display:flex}.CZrLba_catCard:hover{transform:translateY(-1px)}.CZrLba_catCard[data-active]{border-color:var(--lore-accent)}body[data-ds-dark-theme] .CZrLba_catCard{color:#ffffffeb}.CZrLba_catIcon{border-radius:10px;justify-content:center;align-items:center;width:34px;height:34px;font-size:16px;display:flex}.CZrLba_catIcon[data-tone=pink]{color:#d44d82;background:#ec5b8d26}.CZrLba_catIcon[data-tone=blue]{color:#8b4ad0;background:#a55ee824}.CZrLba_catIcon[data-tone=amber]{color:#8a5d00;background:#ffc53d33}.CZrLba_catIcon[data-tone=green]{color:#1e8a54;background:#30a46c21}.CZrLba_catIcon[data-tone=violet]{color:#7c4de8;background:#8b5cf621}.CZrLba_catIcon[data-tone=red]{color:#c93a3f;background:#e5484d1c}body[data-ds-dark-theme] .CZrLba_catIcon[data-tone=pink]{color:#f48ab3}body[data-ds-dark-theme] .CZrLba_catIcon[data-tone=blue]{color:#cfa5f7}body[data-ds-dark-theme] .CZrLba_catIcon[data-tone=amber]{color:#fbbf24}body[data-ds-dark-theme] .CZrLba_catIcon[data-tone=green]{color:#52c98a}body[data-ds-dark-theme] .CZrLba_catIcon[data-tone=violet]{color:#b39afb}body[data-ds-dark-theme] .CZrLba_catIcon[data-tone=red]{color:#f07f83}.CZrLba_catName{color:var(--t-ink);text-overflow:ellipsis;white-space:nowrap;max-width:100%;font-size:14px;font-weight:500;overflow:hidden}.CZrLba_catCount{color:var(--t-ink-3);font-size:12px}.CZrLba_plusButton{border:.5px solid var(--glass-border);background:var(--glass-e-bg);width:34px;height:34px;box-shadow:var(--glass-e-shadow);color:var(--t-ink);cursor:pointer;border-radius:50%;justify-content:center;align-items:center;font-size:18px;line-height:1;display:flex}.CZrLba_plusButton:hover{background:var(--glass-bg)}.CZrLba_aboutProse{color:var(--t-ink-2);white-space:pre-wrap;margin-top:8px;font-size:13px;line-height:1.75}.CZrLba_aboutCrown{color:#f5a623;font-size:18px}.CZrLba_aboutLabel{color:var(--t-ink-3);margin-top:14px;font-size:12px;font-weight:500}.CZrLba_cardFallback{border:.5px dashed var(--glass-e-border);min-height:60px;color:var(--t-ink-3);border-radius:16px;align-items:center;gap:10px;padding:14px 16px;font-size:13px;display:flex}.CZrLba_cardFallbackTitle{flex:1;min-width:0}.CZrLba_monthHead{text-align:center;color:var(--t-ink-3);margin:26px 0 14px;font-size:13px;font-weight:500}.CZrLba_diaryGrid{columns:2;column-gap:14px;margin:0;padding:0;list-style:none}.CZrLba_diaryGrid>li{break-inside:avoid;margin-bottom:14px}.CZrLba_diaryCard{text-align:left;cursor:pointer;background:var(--card-bg);border:0;border:1px solid var(--card-border);width:100%;box-shadow:var(--card-shadow);-webkit-backdrop-filter:var(--card-blur);border-radius:24px;flex-direction:column;align-items:flex-start;gap:8px;padding:16px;transition:background-color .15s,transform .15s;display:flex}.CZrLba_diaryCard:hover{background:#ffffffb8;transform:translateY(-1px)}body[data-ds-dark-theme] .CZrLba_diaryCard{background:#0a0a0a8c}body[data-ds-dark-theme] .CZrLba_diaryCard:hover{background:#1e1e2499}.CZrLba_diaryBadge{background:#ffffffd9;border-radius:10px;flex-direction:column;align-items:center;width:40px;display:flex;overflow:hidden;box-shadow:0 1px 3px #3c3b411a}.CZrLba_diaryBadgeWeek{text-align:center;color:#fff;width:100%;padding:4px 0;font-size:10px;line-height:1}.CZrLba_diaryBadge[data-tone=blue] .CZrLba_diaryBadgeWeek{background:#7ea9e8}.CZrLba_diaryBadge[data-tone=peach] .CZrLba_diaryBadgeWeek{background:#f0a869}.CZrLba_diaryBadge[data-tone=violet] .CZrLba_diaryBadgeWeek{background:#a78bfa}.CZrLba_diaryBadge[data-tone=green] .CZrLba_diaryBadgeWeek{background:#6bbf92}.CZrLba_diaryBadge[data-tone=pink] .CZrLba_diaryBadgeWeek{background:#ec8fb4}.CZrLba_diaryBadge[data-tone=amber] .CZrLba_diaryBadgeWeek{background:#dfa94e}.CZrLba_diaryBadgeDay{color:var(--t-ink);padding:6px 0 7px;font-size:17px;font-weight:500;line-height:1}.CZrLba_diaryCardTitle{color:var(--t-ink);-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:15px;font-weight:500;line-height:1.4;display:-webkit-box;overflow:hidden}.CZrLba_diaryCardBody{color:var(--t-ink-3);-webkit-line-clamp:4;-webkit-box-orient:vertical;font-size:13px;line-height:1.6;display:-webkit-box;overflow:hidden}.CZrLba_diaryCardCount{color:var(--t-ink-3);font-size:11px}@media (width<=760px){.CZrLba_hero{padding:20px 0 14px}.CZrLba_heroGreeting{font-size:26px}.CZrLba_heroSide{flex-direction:row;align-items:center;margin-top:16px;position:static}.CZrLba_body{padding:8px 20px 56px}}@media (width<=640px){.CZrLba_diaryGrid{columns:1}.CZrLba_pageTitle{font-size:19px}}.CZrLba_tvRow{border:1px solid var(--dsh-border,#e3e3e3);background:var(--dsh-bg-elevated,#fff);border-radius:10px;max-width:560px;margin:4px 0;padding:10px 14px}.CZrLba_tvRow[data-error]{border-color:var(--dsh-danger,#c0392b)}.CZrLba_tvHead{align-items:center;gap:8px;display:flex}.CZrLba_tvBadge{background:var(--dsh-accent-soft,#eef4ff);color:var(--dsh-accent,#2f6fed);border-radius:4px;flex-shrink:0;padding:1px 6px;font-size:11px}.CZrLba_tvTitle{text-overflow:ellipsis;white-space:nowrap;font-size:13px;font-weight:500;overflow:hidden}.CZrLba_tvBatch{opacity:.55;flex-shrink:0;font-size:11px}.CZrLba_tvState{opacity:.6;flex-shrink:0;margin-left:auto;font-size:11px}.CZrLba_tvSummary{opacity:.8;white-space:pre-wrap;margin-top:6px;font-size:12px}.CZrLba_tvList{margin:6px 0 0;padding-left:18px;font-size:12px}.CZrLba_tvList li{margin:2px 0}.CZrLba_tvMetric{align-items:baseline;gap:8px;margin-top:6px;display:flex}.CZrLba_tvMetricValue{font-size:20px;font-weight:500}.CZrLba_tvMetricLabel{opacity:.7;font-size:12px}.CZrLba_tvProgress{margin-top:8px}.CZrLba_tvProgressBar{background:var(--dsh-border,#e3e3e3);border-radius:3px;height:6px;overflow:hidden}.CZrLba_tvProgressFill{background:var(--dsh-accent,#2f6fed);border-radius:3px;height:100%}.CZrLba_tvProgressText{opacity:.7;font-size:11px}.CZrLba_tvError{color:var(--dsh-danger,#c0392b);margin-top:6px;font-size:12px}.CZrLba_feedBlocks[data-editing=true] .CZrLba_feedCard{animation:.25s ease-in-out infinite CZrLba_lore-wiggle}.CZrLba_feedBlocks[data-editing=true] .CZrLba_feedCard:hover{transform:none}@keyframes CZrLba_lore-wiggle{0%,to{transform:rotate(calc(-.275deg * var(--wig,1))) translateY(-.5px)}50%{transform:rotate(calc(.275deg * var(--wig,1))) translateY(.5px)}}.CZrLba_editScrim{z-index:6;border-radius:inherit;pointer-events:none;position:absolute;inset:0}.CZrLba_editDelete{pointer-events:auto;width:24px;height:24px;color:var(--t-ink-2);cursor:pointer;background:#fff;border:0;border-radius:50%;justify-content:center;align-items:center;padding:0;font-size:13px;line-height:1;display:flex;position:absolute;top:-10px;left:-8px;box-shadow:0 2px 8px #00000029}.CZrLba_editDelete:after{content:\"\";position:absolute;inset:-11px}.CZrLba_editDelete:hover{color:var(--t-ink)}.CZrLba_editDelete[data-armed=true]{background:var(--dsw-alias-state-error-primary);color:#fff}body[data-ds-dark-theme] .CZrLba_editDelete{color:#ececf0;background:#2a2a30}body[data-ds-dark-theme] .CZrLba_editDelete[data-armed=true]{background:var(--dsw-alias-state-error-primary);color:#fff}.CZrLba_editPanel{pointer-events:auto;background:linear-gradient(#f2f3f500,#edf3f7eb 55%,#edf3f7fa);border-radius:0 0 24px 24px;justify-content:center;align-items:flex-end;height:min(140px,62%);padding-bottom:18px;display:flex;position:absolute;bottom:0;left:0;right:0}body[data-ds-dark-theme] .CZrLba_editPanel{background:linear-gradient(#16181c00,#16181ceb 55%,#16181cfa)}.CZrLba_editCta{border:.5px solid var(--glass-e-border);background:var(--glass-e-bg);height:40px;box-shadow:var(--glass-e-shadow);-webkit-backdrop-filter:blur(24px)saturate(1.4);color:var(--t-ink);cursor:pointer;border-radius:16px;padding:0 22px;font-size:14px;font-weight:600}.CZrLba_editCta:hover{background:#ffffffe6}body[data-ds-dark-theme] .CZrLba_editCta:hover{background:#3c3c44b3}.CZrLba_emptyPreview{height:132px;margin:6px 0 16px;position:relative}.CZrLba_emptyMini{border:1px solid var(--card-border);background:var(--card-bg);width:228px;box-shadow:var(--card-shadow);-webkit-backdrop-filter:var(--card-blur);transform:translateX(-50%) translateX(var(--shift,0px)) rotate(var(--tilt,0deg));border-radius:24px;padding:14px 16px;position:absolute;top:4px;left:50%}.CZrLba_emptyMiniBar{background:var(--t-ink-fill);border-radius:4px;height:8px;display:block}.CZrLba_emptyMiniBar+.CZrLba_emptyMiniBar{margin-top:8px}.CZrLba_emptyMiniBar[data-w=sm]{width:38%}.CZrLba_emptyMiniBar[data-w=md]{width:68%}.CZrLba_emptyMiniBar[data-w=lg]{width:88%}@media (pointer:coarse){.CZrLba_feedCard{font-size:16px}.CZrLba_feedBody{font-size:14.5px}.CZrLba_feedTitle{font-size:18px}.CZrLba_feedProvider,.CZrLba_feedTime,.CZrLba_feedExpand,.CZrLba_scheduleMore{font-size:13px}.CZrLba_suggestChip{font-size:16px}.CZrLba_scheduleTitle,.CZrLba_memoryText,.CZrLba_diaryCardBody,.CZrLba_aboutItem{font-size:14px}.CZrLba_menuItem{min-height:44px;font-size:16px}.CZrLba_quickInput{height:38px;font-size:14px}}";
		const tagId = "mino-lore/lore.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "mino-lore";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var lore_module_css_default = {
			"aboutLabel": "CZrLba_aboutLabel",
			"scheduleMore": "CZrLba_scheduleMore",
			"editCta": "CZrLba_editCta",
			"catIcon": "CZrLba_catIcon",
			"watchList": "CZrLba_watchList",
			"modalScrim": "CZrLba_modalScrim",
			"suggestChip": "CZrLba_suggestChip",
			"createButton": "CZrLba_createButton",
			"veilSpin": "CZrLba_veilSpin",
			"cardProgressBar": "CZrLba_cardProgressBar",
			"feedCard": "CZrLba_feedCard",
			"watchAsked": "CZrLba_watchAsked",
			"pageTitleRow": "CZrLba_pageTitleRow",
			"bodyP": "CZrLba_bodyP",
			"quickAdd": "CZrLba_quickAdd",
			"watchExamplesLabel": "CZrLba_watchExamplesLabel",
			"latestBriefText": "CZrLba_latestBriefText",
			"cardBarsFill": "CZrLba_cardBarsFill",
			"heroDate": "CZrLba_heroDate",
			"feedGroupHead": "CZrLba_feedGroupHead",
			"adjustSaved": "CZrLba_adjustSaved",
			"unreadPillIcon": "CZrLba_unreadPillIcon",
			"bodyNumText": "CZrLba_bodyNumText",
			"diaryCardBody": "CZrLba_diaryCardBody",
			"lore-wiggle": "CZrLba_lore-wiggle",
			"cardGrid": "CZrLba_cardGrid",
			"seg": "CZrLba_seg",
			"recoList": "CZrLba_recoList",
			"tvList": "CZrLba_tvList",
			"recoCard": "CZrLba_recoCard",
			"scheduleTitle": "CZrLba_scheduleTitle",
			"bokehCore": "CZrLba_bokehCore",
			"quickButton": "CZrLba_quickButton",
			"tvProgressFill": "CZrLba_tvProgressFill",
			"jobLabel": "CZrLba_jobLabel",
			"linkButton": "CZrLba_linkButton",
			"tvMetric": "CZrLba_tvMetric",
			"modalTextarea": "CZrLba_modalTextarea",
			"diaryCard": "CZrLba_diaryCard",
			"editScrim": "CZrLba_editScrim",
			"cardBarsTitle": "CZrLba_cardBarsTitle",
			"cardBarsRow": "CZrLba_cardBarsRow",
			"lore-pulse": "CZrLba_lore-pulse",
			"guidanceMark": "CZrLba_guidanceMark",
			"cardCallout": "CZrLba_cardCallout",
			"batchHead": "CZrLba_batchHead",
			"statChip": "CZrLba_statChip",
			"diaryText": "CZrLba_diaryText",
			"bokehHalo": "CZrLba_bokehHalo",
			"scheduleRow": "CZrLba_scheduleRow",
			"heroSide": "CZrLba_heroSide",
			"tabs": "CZrLba_tabs",
			"pageTitle": "CZrLba_pageTitle",
			"watchTopic": "CZrLba_watchTopic",
			"cardGridTitle": "CZrLba_cardGridTitle",
			"plusButton": "CZrLba_plusButton",
			"emptyPanel": "CZrLba_emptyPanel",
			"sectionTitle": "CZrLba_sectionTitle",
			"countNote": "CZrLba_countNote",
			"lore-veil-in": "CZrLba_lore-veil-in",
			"cardBarsTrack": "CZrLba_cardBarsTrack",
			"diaryBody": "CZrLba_diaryBody",
			"tvMetricLabel": "CZrLba_tvMetricLabel",
			"aboutCrown": "CZrLba_aboutCrown",
			"diaryCardCount": "CZrLba_diaryCardCount",
			"dayHead": "CZrLba_dayHead",
			"cardVeil": "CZrLba_cardVeil",
			"cardBarsFillHot": "CZrLba_cardBarsFillHot",
			"segPill": "CZrLba_segPill",
			"heroMain": "CZrLba_heroMain",
			"skeletonWrap": "CZrLba_skeletonWrap",
			"tvState": "CZrLba_tvState",
			"tvError": "CZrLba_tvError",
			"feedBody": "CZrLba_feedBody",
			"watchCard": "CZrLba_watchCard",
			"modalConfirm": "CZrLba_modalConfirm",
			"aboutItem": "CZrLba_aboutItem",
			"editPanel": "CZrLba_editPanel",
			"batchHeadTime": "CZrLba_batchHeadTime",
			"scheduleTime": "CZrLba_scheduleTime",
			"watchTime": "CZrLba_watchTime",
			"feedHead": "CZrLba_feedHead",
			"bodyUl": "CZrLba_bodyUl",
			"updatedAt": "CZrLba_updatedAt",
			"modalConfirmBtns": "CZrLba_modalConfirmBtns",
			"lore-modal-in": "CZrLba_lore-modal-in",
			"monthHead": "CZrLba_monthHead",
			"feedKindIcon": "CZrLba_feedKindIcon",
			"recoDesc": "CZrLba_recoDesc",
			"feedContent": "CZrLba_feedContent",
			"jobHead": "CZrLba_jobHead",
			"watchHintText": "CZrLba_watchHintText",
			"watchHintIcon": "CZrLba_watchHintIcon",
			"emptyMiniBar": "CZrLba_emptyMiniBar",
			"body": "CZrLba_body",
			"cardBars": "CZrLba_cardBars",
			"recoName": "CZrLba_recoName",
			"emptyPreview": "CZrLba_emptyPreview",
			"batchPark": "CZrLba_batchPark",
			"modalFoot": "CZrLba_modalFoot",
			"lore-mesh": "CZrLba_lore-mesh",
			"workingBar": "CZrLba_workingBar",
			"recoIcon": "CZrLba_recoIcon",
			"diaryBadgeDay": "CZrLba_diaryBadgeDay",
			"modalCount": "CZrLba_modalCount",
			"feedBodyClamped": "CZrLba_feedBodyClamped",
			"modalClose": "CZrLba_modalClose",
			"lore-bokeh-core": "CZrLba_lore-bokeh-core",
			"cardGridCell": "CZrLba_cardGridCell",
			"latestBriefCta": "CZrLba_latestBriefCta",
			"tvTitle": "CZrLba_tvTitle",
			"feedEnd": "CZrLba_feedEnd",
			"feedWs": "CZrLba_feedWs",
			"diaryBadgeWeek": "CZrLba_diaryBadgeWeek",
			"lore-bokeh-halo": "CZrLba_lore-bokeh-halo",
			"heroGreeting": "CZrLba_heroGreeting",
			"watchMain": "CZrLba_watchMain",
			"suggestRow": "CZrLba_suggestRow",
			"catGrid": "CZrLba_catGrid",
			"feedList": "CZrLba_feedList",
			"menuWrap": "CZrLba_menuWrap",
			"aboutProse": "CZrLba_aboutProse",
			"diaryDetail": "CZrLba_diaryDetail",
			"authorBadge": "CZrLba_authorBadge",
			"diaryCardTitle": "CZrLba_diaryCardTitle",
			"cardMetric": "CZrLba_cardMetric",
			"feedTime": "CZrLba_feedTime",
			"recoAdd": "CZrLba_recoAdd",
			"feedProvider": "CZrLba_feedProvider",
			"feedGroupCount": "CZrLba_feedGroupCount",
			"cardGridText": "CZrLba_cardGridText",
			"eventLoc": "CZrLba_eventLoc",
			"cardList": "CZrLba_cardList",
			"diaryEntries": "CZrLba_diaryEntries",
			"watchMeta": "CZrLba_watchMeta",
			"memoryText": "CZrLba_memoryText",
			"tvSummary": "CZrLba_tvSummary",
			"watchBtn": "CZrLba_watchBtn",
			"bokehSpin": "CZrLba_bokehSpin",
			"customizeRow": "CZrLba_customizeRow",
			"cardCalloutTitle": "CZrLba_cardCalloutTitle",
			"jobDetail": "CZrLba_jobDetail",
			"editDelete": "CZrLba_editDelete",
			"aboutCard": "CZrLba_aboutCard",
			"menuItemDanger": "CZrLba_menuItemDanger",
			"watchHintClose": "CZrLba_watchHintClose",
			"recoTitle": "CZrLba_recoTitle",
			"catName": "CZrLba_catName",
			"cardMetrics": "CZrLba_cardMetrics",
			"cardBarsBadge": "CZrLba_cardBarsBadge",
			"edgeLight": "CZrLba_edgeLight",
			"diaryTime": "CZrLba_diaryTime",
			"lore-spin": "CZrLba_lore-spin",
			"feedMenu": "CZrLba_feedMenu",
			"menuItem": "CZrLba_menuItem",
			"lore-menu-in": "CZrLba_lore-menu-in",
			"tvProgressBar": "CZrLba_tvProgressBar",
			"recoText": "CZrLba_recoText",
			"workingDot": "CZrLba_workingDot",
			"tvBadge": "CZrLba_tvBadge",
			"heroStats": "CZrLba_heroStats",
			"miniButton": "CZrLba_miniButton",
			"watchHint": "CZrLba_watchHint",
			"cardMetricUnit": "CZrLba_cardMetricUnit",
			"jobList": "CZrLba_jobList",
			"tvMetricValue": "CZrLba_tvMetricValue",
			"unreadPill": "CZrLba_unreadPill",
			"bodyNum": "CZrLba_bodyNum",
			"cardBarsValue": "CZrLba_cardBarsValue",
			"cardBarsLabel": "CZrLba_cardBarsLabel",
			"refRow": "CZrLba_refRow",
			"watchExamples": "CZrLba_watchExamples",
			"cardCalloutText": "CZrLba_cardCalloutText",
			"feedExpand": "CZrLba_feedExpand",
			"srOnly": "CZrLba_srOnly",
			"feedGroupKind": "CZrLba_feedGroupKind",
			"scheduleList": "CZrLba_scheduleList",
			"cardMetricDelta": "CZrLba_cardMetricDelta",
			"diaryBadge": "CZrLba_diaryBadge",
			"segmented": "CZrLba_segmented",
			"jobFoot": "CZrLba_jobFoot",
			"chip": "CZrLba_chip",
			"feedTitle": "CZrLba_feedTitle",
			"tab": "CZrLba_tab",
			"feedGroupDivider": "CZrLba_feedGroupDivider",
			"sparkle": "CZrLba_sparkle",
			"watchHintBody": "CZrLba_watchHintBody",
			"jobCard": "CZrLba_jobCard",
			"diaryGrid": "CZrLba_diaryGrid",
			"tvBatch": "CZrLba_tvBatch",
			"skeletonRow": "CZrLba_skeletonRow",
			"cardMetricsValue": "CZrLba_cardMetricsValue",
			"jobStatus": "CZrLba_jobStatus",
			"titleAmbient": "CZrLba_titleAmbient",
			"aboutTitle": "CZrLba_aboutTitle",
			"scheduleDot": "CZrLba_scheduleDot",
			"cardMetricsCell": "CZrLba_cardMetricsCell",
			"cardBarsHead": "CZrLba_cardBarsHead",
			"jobTime": "CZrLba_jobTime",
			"catCount": "CZrLba_catCount",
			"sectionRow": "CZrLba_sectionRow",
			"errorBox": "CZrLba_errorBox",
			"eventsCard": "CZrLba_eventsCard",
			"watchHover": "CZrLba_watchHover",
			"hero": "CZrLba_hero",
			"lore-bokeh-spin": "CZrLba_lore-bokeh-spin",
			"cardMetricsLabel": "CZrLba_cardMetricsLabel",
			"iconButton": "CZrLba_iconButton",
			"feedBlocks": "CZrLba_feedBlocks",
			"page": "CZrLba_page",
			"cardMetricValue": "CZrLba_cardMetricValue",
			"backButton": "CZrLba_backButton",
			"segIcon": "CZrLba_segIcon",
			"creatingCard": "CZrLba_creatingCard",
			"latestBrief": "CZrLba_latestBrief",
			"quickInput": "CZrLba_quickInput",
			"lore-modal-scrim": "CZrLba_lore-modal-scrim",
			"lore-shimmer": "CZrLba_lore-shimmer",
			"cardFallbackTitle": "CZrLba_cardFallbackTitle",
			"spinning": "CZrLba_spinning",
			"feedGroup": "CZrLba_feedGroup",
			"batchHeadTitle": "CZrLba_batchHeadTitle",
			"catCard": "CZrLba_catCard",
			"emptyTitle": "CZrLba_emptyTitle",
			"cardFallback": "CZrLba_cardFallback",
			"cardProgressText": "CZrLba_cardProgressText",
			"tvRow": "CZrLba_tvRow",
			"tvHead": "CZrLba_tvHead",
			"bodyNumN": "CZrLba_bodyNumN",
			"tabBadge": "CZrLba_tabBadge",
			"emptyMini": "CZrLba_emptyMini",
			"emptyText": "CZrLba_emptyText",
			"tvProgress": "CZrLba_tvProgress",
			"refChip": "CZrLba_refChip",
			"watchHintTitle": "CZrLba_watchHintTitle",
			"chatButton": "CZrLba_chatButton",
			"widgetSection": "CZrLba_widgetSection",
			"modalTitle": "CZrLba_modalTitle",
			"bokeh": "CZrLba_bokeh",
			"sectionHint": "CZrLba_sectionHint",
			"diaryEntry": "CZrLba_diaryEntry",
			"unreadDot": "CZrLba_unreadDot",
			"lore-sparkle-pop": "CZrLba_lore-sparkle-pop",
			"cardProgress": "CZrLba_cardProgress",
			"eventJoin": "CZrLba_eventJoin",
			"modalCard": "CZrLba_modalCard",
			"tvProgressText": "CZrLba_tvProgressText",
			"lore-card-in": "CZrLba_lore-card-in",
			"lore-fade-up": "CZrLba_lore-fade-up"
		};
		// src/client/shared.tsx
		/**
		* mino-lore 的共享小组件：时钟 hook、相对时间格式化、骨架屏、滚动落点高亮。
		* 纯展示 —— 数据都从 props 进来。
		*/
		/**
		* 共享相对时间钟（Today 模块 288230 复刻）：全页一个 timer，
		* 按「下一个标签翻转点」唤醒——所有相对时间标签都按分钟粒度翻转，
		* 所以下一个翻转点 = 下一个分钟边界（+80ms 越过计时精度差）；不再是每个组件各挂 30s 轮询。
		*/
		const nowSubs = /* @__PURE__ */ new Set();
		let nowTimer;
		function armNowClock() {
			if (nowTimer !== void 0 || nowSubs.size === 0) return;
			const wait = 6e4 - Date.now() % 6e4 + 80;
			nowTimer = window.setTimeout(() => {
				nowTimer = void 0;
				const n = Date.now();
				for (const fn of nowSubs) fn(n);
				armNowClock();
			}, wait);
		}
		function useNow() {
			const [now, setNow] = (0, react.useState)(() => Date.now());
			(0, react.useEffect)(() => {
				nowSubs.add(setNow);
				armNowClock();
				return () => {
					nowSubs.delete(setNow);
					if (nowSubs.size === 0 && nowTimer !== void 0) {
						clearTimeout(nowTimer);
						nowTimer = void 0;
					}
				};
			}, []);
			return now;
		}
		function pad2(n) {
			return String(n).padStart(2, "0");
		}
		/** HH:mm 本地时间。 */
		function hhmm(isoOrMs) {
			if (isoOrMs === void 0) return "";
			const d = typeof isoOrMs === "number" ? new Date(isoOrMs) : new Date(isoOrMs);
			if (Number.isNaN(d.getTime())) return "";
			return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
		}
		/** YYYY-MM-DD 本地日期键（与 host dayKey 一致）。 */
		function dayKey(d) {
			return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
		}
		/** 动态卡按 Today 的简报批次分桶：晨间（05-12）/下午（12-18）/晚间（18-05）。 */
		function batchOf(iso) {
			const h = new Date(iso).getHours();
			if (h >= 5 && h < 12) return "morning";
			if (h >= 12 && h < 18) return "afternoon";
			return "evening";
		}
		/** 相对时间（本地化）：刚刚 / N 分钟前 / N 小时前 / M/D HH:mm（跨天带日期）。 */
		function relTime(iso, nowMs, t) {
			const ms = new Date(iso).getTime();
			if (Number.isNaN(ms)) return "";
			const diff = nowMs - ms;
			if (diff < 6e4) return t("rel.now");
			if (diff < 36e5) return t("rel.minutes", { count: Math.floor(diff / 6e4) });
			if (diff < 864e5) return t("rel.hours", { count: Math.floor(diff / 36e5) });
			const d = new Date(iso);
			return `${d.getMonth() + 1}/${d.getDate()} ${hhmm(iso)}`;
		}
		/** 任务时长：Ns / N分Ns / N时N分Ns。 */
		function durationText(ms) {
			const s = Math.max(0, Math.floor(ms / 1e3));
			if (s < 60) return `${s}s`;
			const m = Math.floor(s / 60);
			if (m < 60) return `${m}m${s % 60 ? `${s % 60}s` : ""}`;
			return `${Math.floor(m / 60)}h${m % 60 ? `${m % 60}m` : ""}`;
		}
		/** 区块加载骨架屏（Today skeleton 对应物）：role=status + aria-busy + shimmer 行。 */
		function Loading({ label, rows = 3 }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: lore_module_css_default.skeletonWrap,
				role: "status",
				"aria-busy": "true",
				"aria-label": label,
				children: [Array.from({ length: rows }, (_, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: lore_module_css_default.skeletonRow,
					style: { animationDelay: `${i * 90}ms` }
				}, i)), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: lore_module_css_default.srOnly,
					children: label
				})]
			});
		}
		const SCROLL_TICK_MS = 32;
		const SCROLL_BUDGET_MS = 25e3;
		const HIGHLIGHT_MS = 1600;
		const SCROLL_INTENT_KEYS = /* @__PURE__ */ new Set([
			"ArrowUp",
			"ArrowDown",
			"ArrowLeft",
			"ArrowRight",
			"PageUp",
			"PageDown",
			"Home",
			"End",
			" "
		]);
		/**
		* 批次激活器（deepdive §4 revealBatch 对应物）：目标批次存在但还停在场外时调用，
		* 实现方原子 reveal 该批；返回是否认识该批次。FeedTab 注册。
		*/
		const batchActivators = /* @__PURE__ */ new Set();
		function registerBatchActivator(fn) {
			batchActivators.add(fn);
			return () => {
				batchActivators.delete(fn);
			};
		}
		let scrollGen = 0;
		function scrollToSection(target, behavior = "smooth") {
			const gen = ++scrollGen;
			const deadline = Date.now() + SCROLL_BUDGET_MS;
			const find = () => (target.id ? document.getElementById(target.id) : null) ?? (target.batchId ? document.querySelector(`[data-batch-id="${CSS.escape(target.batchId)}"]`) : null);
			const cleanup = () => {
				window.clearInterval(tick);
				window.removeEventListener("wheel", cancel, true);
				window.removeEventListener("touchstart", cancel, true);
				window.removeEventListener("keydown", onKey, true);
			};
			const cancel = () => {
				if (gen === scrollGen) cleanup();
			};
			const onKey = (e) => {
				if (SCROLL_INTENT_KEYS.has(e.key)) cancel();
			};
			const tick = window.setInterval(() => {
				if (gen !== scrollGen) {
					cleanup();
					return;
				}
				const el = find();
				if (el) {
					if (el.dataset.batchState === "pending" && target.batchId) {
						for (const activate of batchActivators) activate(target.batchId);
						return;
					}
					cleanup();
					el.scrollIntoView({
						behavior,
						block: "start"
					});
					el.setAttribute("data-lore-section-highlight", "");
					window.setTimeout(() => el.removeAttribute("data-lore-section-highlight"), HIGHLIGHT_MS);
					return;
				}
				if (Date.now() > deadline) cleanup();
			}, SCROLL_TICK_MS);
			window.addEventListener("wheel", cancel, true);
			window.addEventListener("touchstart", cancel, true);
			window.addEventListener("keydown", onKey, true);
		}
		/**
		* Today 卡片的指针追光（解包 TOHVBq 协议）：pointer 相对卡心求方位角写
		* --cursor-angle，按到最近边的归一化距离写 --edge-proximity（>0.3 才显光，
		* 离开归零）。事件挂在卡根元素上，CSS 里 .edgeLight 子层消费这两个 var。
		*/
		function edgeGlowHandlers() {
			return {
				onPointerMove(e) {
					const el = e.currentTarget;
					const r = el.getBoundingClientRect();
					const x = e.clientX - r.left;
					const y = e.clientY - r.top;
					const deg = Math.atan2(y - r.height / 2, x - r.width / 2) * 180 / Math.PI;
					const edge = Math.min(x, r.width - x, y, r.height - y);
					const proximity = Math.max(0, 1 - edge / (.45 * Math.min(r.width, r.height)));
					el.style.setProperty("--cursor-angle", `${deg}deg`);
					el.style.setProperty("--edge-proximity", String(Math.max(0, (proximity - .3) / .7)));
				},
				onPointerLeave(e) {
					e.currentTarget.style.setProperty("--edge-proximity", "0");
				}
			};
		}
		/** 指标色阶（Today F-02 实读值）：<=0或非数 → 灰，<30 → 橙，<=60 → 蓝，>60 → 青。 */
		function metricColor(value) {
			if (!Number.isFinite(value) || value <= 0) return "#a8afb7";
			if (value < 30) return "#ff8a00";
			if (value <= 60) return "#2f95ed";
			return "#08bfa5";
		}
		/** 尝试把 metric 卡 value 解析成数字（「86」/「86.5」/「-3」都算，带单位的返回 null）。 */
		function metricNumber(value) {
			const v = Number(value.trim());
			return Number.isFinite(v) && value.trim() !== "" ? v : null;
		}
		var CardBoundary = class extends react.Component {
			state = { failed: false };
			static getDerivedStateFromError() {
				return { failed: true };
			}
			render() {
				if (this.state.failed) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: lore_module_css_default.cardFallback,
					"data-lore-card-fallback": "error",
					role: "alert",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: lore_module_css_default.cardFallbackTitle,
						children: this.props.t("card.error")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: lore_module_css_default.miniButton,
						onClick: () => this.setState({ failed: false }),
						children: this.props.t("card.retry")
					})]
				});
				return this.props.children;
			}
		};
		// src/client/DiaryTab.tsx
		/**
		* 「日记」视图：按月分组的双列瀑布卡（周几+日号徽章 + 标题 + 摘要，
		* 对齐 Today 的日记页）；点卡进当天详情（回退圆钮 + 条目列表 + 写入框）。
		* 条目的作者徽标区分米洛写的（带 sessionId）和我写的。
		*/
		/** 徽章顶部条的淡彩轮转（视觉，不是文案）。 */
		const BADGE_TONES = [
			"blue",
			"peach",
			"violet",
			"green",
			"pink",
			"amber"
		];
		function weekdayShort(dateKey) {
			return (/* @__PURE__ */ new Date(`${dateKey}T00:00:00`)).toLocaleDateString(void 0, { weekday: "short" });
		}
		function monthLabel(dateKey) {
			const [y = 0, m = 1] = dateKey.split("-").map(Number);
			return new Date(y, m - 1).toLocaleDateString(void 0, {
				year: "numeric",
				month: "long"
			});
		}
		/** 预览文本拆「标题 + 摘要」：第一处分句前当标题，余下当摘要。 */
		function splitPreview(preview) {
			const text = preview.trim();
			const cut = text.search(/[。！？!?\n]/);
			if (cut <= 0 || cut > 24) return {
				title: text.slice(0, 24),
				body: text.slice(24).trim()
			};
			return {
				title: text.slice(0, cut),
				body: text.slice(cut + 1).trim()
			};
		}
		/** 日记条目删除：两步确认（Today irreversible-delete 语义）——失焦回第一步。 */
		function EntryDelete({ t, onDelete }) {
			const [confirming, setConfirming] = (0, react.useState)(false);
			if (confirming) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: lore_module_css_default.miniButton,
				onClick: onDelete,
				onBlur: () => setConfirming(false),
				autoFocus: true,
				children: t("diary.confirmDelete")
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: lore_module_css_default.iconButton,
				title: t("diary.delete"),
				"aria-label": t("diary.delete"),
				onClick: () => setConfirming(true),
				children: "×"
			});
		}
		function DiaryGrid({ dates, t, onOpen }) {
			const months = (0, react.useMemo)(() => {
				const map = /* @__PURE__ */ new Map();
				for (const row of dates) {
					const key = row.date.slice(0, 7);
					const list = map.get(key) ?? [];
					list.push(row);
					map.set(key, list);
				}
				return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
			}, [dates]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react_jsx_runtime.Fragment, { children: months.map(([month, rows]) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
				className: lore_module_css_default.monthHead,
				children: monthLabel(`${month}-01`)
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
				className: lore_module_css_default.diaryGrid,
				children: [...rows].sort((a, b) => b.date.localeCompare(a.date)).map((row, i) => {
					const { title, body } = splitPreview(row.preview);
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						className: lore_module_css_default.diaryCard,
						onClick: () => onOpen(row.date),
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: lore_module_css_default.diaryBadge,
								"data-tone": BADGE_TONES[i % BADGE_TONES.length],
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.diaryBadgeWeek,
									children: weekdayShort(row.date)
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.diaryBadgeDay,
									children: Number(row.date.slice(8, 10))
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.diaryCardTitle,
								children: row.date === dayKey(/* @__PURE__ */ new Date()) ? t("diary.today") : title
							}),
							body ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.diaryCardBody,
								children: body
							}) : null,
							row.count > 1 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.diaryCardCount,
								children: t("diary.entries", { count: row.count })
							}) : null
						]
					}) }, row.date);
				})
			})] }, month)) });
		}
		function DiaryTab({ t }) {
			const [dates, setDates] = (0, react.useState)(null);
			const [failed, setFailed] = (0, react.useState)(false);
			const [selected, setSelected] = (0, react.useState)(null);
			const [entries, setEntries] = (0, react.useState)(null);
			const [draft, setDraft] = (0, react.useState)("");
			const [posting, setPosting] = (0, react.useState)(false);
			const loadDates = (0, react.useCallback)(() => {
				setFailed(false);
				api.diaries().then((res) => {
					setDates(res.dates);
				}).catch(() => setFailed(true));
			}, []);
			(0, react.useEffect)(loadDates, [loadDates]);
			(0, react.useEffect)(() => {
				if (!selected) {
					setEntries(null);
					return;
				}
				setEntries(null);
				api.diary(selected).then((res) => setEntries(res.entries)).catch(() => setEntries([]));
			}, [selected]);
			const submit = async () => {
				const text = draft.trim();
				if (!text || posting) return;
				setPosting(true);
				try {
					const res = await api.addDiary(text, selected ?? void 0);
					setDraft("");
					setSelected(res.date);
					loadDates();
					const detail = await api.diary(res.date);
					setEntries(detail.entries);
				} catch {} finally {
					setPosting(false);
				}
			};
			const composer = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: lore_module_css_default.quickAdd,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
					className: lore_module_css_default.quickInput,
					value: draft,
					placeholder: t("diary.addPlaceholder"),
					"aria-label": t("diary.addPlaceholder"),
					onChange: (e) => setDraft(e.target.value),
					onKeyDown: (e) => {
						if (e.key === "Enter" && !e.nativeEvent.isComposing) submit();
					}
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: lore_module_css_default.quickButton,
					disabled: !draft.trim() || posting,
					onClick: () => void submit(),
					children: posting ? t("diary.posting") : t("diary.add")
				})]
			});
			if (failed) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: lore_module_css_default.errorBox,
				onClick: loadDates,
				children: t("error.load")
			});
			if (!dates) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Loading, {
				label: t("loading.aria"),
				rows: 4
			});
			if (dates.length === 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: lore_module_css_default.emptyPanel,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: lore_module_css_default.emptyTitle,
						children: t("diary.empty.title")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: lore_module_css_default.emptyText,
						children: t("diary.empty.body")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: { marginTop: 12 },
						children: composer
					})
				]
			});
			if (selected) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: lore_module_css_default.pageTitleRow,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: lore_module_css_default.backButton,
					"aria-label": t("diary.back"),
					onClick: () => setSelected(null),
					children: "‹"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
					className: lore_module_css_default.pageTitle,
					children: monthLabel(`${selected.slice(0, 7)}-01`)
				})]
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: lore_module_css_default.diaryDetail,
				children: entries === null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Loading, {
					label: t("loading.aria"),
					rows: 3
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [entries.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: lore_module_css_default.sectionHint,
					children: t("diary.empty.body")
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
					className: lore_module_css_default.diaryEntries,
					children: entries.map((entry) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
						className: lore_module_css_default.diaryEntry,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.diaryTime,
								children: hhmm(entry.at)
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: lore_module_css_default.diaryBody,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.authorBadge,
									"data-author": entry.sessionId ? "agent" : "me",
									children: entry.sessionId ? t("diary.author.agent") : t("diary.author.me")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.diaryText,
									children: entry.text
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(EntryDelete, {
								t,
								onDelete: () => {
									if (!selected) return;
									api.deleteDiaryEntry(selected, entry.at).then(() => {
										setEntries((cur) => cur ? cur.filter((e) => e.at !== entry.at) : cur);
										loadDates();
									}).catch(() => {});
								}
							})
						]
					}, entry.at))
				}), composer] })
			})] });
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: lore_module_css_default.pageTitleRow,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
					className: lore_module_css_default.pageTitle,
					children: t("tab.diary")
				})
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DiaryGrid, {
				dates,
				t,
				onOpen: setSelected
			})] });
		}
		// src/client/FeedTab.tsx
		/**
		* 「今日」视图：接下来的安排（定时任务，可暂停/恢复）+ 批次分组的动态卡。
		* 卡片带类型左条、来源 chip、建议 chips（点了把 prompt 发回给写卡片的会话）、
		* 会话跳转和划掉。
		*/
		/** 对齐 todayV3.feed.window「这里只展示最近 14 天的内容」。 */
		const WINDOW_DAYS = 14;
		/**
		* 批次激活窗（deepdive §1.1 渐进激活）：批次锚进入视口上下 2400px 即 reveal 进布局流。
		* 2400 是 Today 尾部哨兵实读值（cj.Q=2400），在那里驱动 fetchNextPage；
		* api.summary 无游标分页，这里复用同一数值做 reveal 窗。
		* 口径差异：Today 原文是计数窗（批次 initial=2 步进 +3、卡 initial=8 步进 +8），
		* 本实现按任务允许的最小正确语义「2400px 内激活、其余停泊」——近端批次数按实测高度自适应。
		*/
		const ACTIVATE_ROOT_MARGIN = "2400px 0px";
		/** 卡回收窗（deepdive §8 实读 rootMargin:"300% 0px"）：批次飞出 3× 视口高 → DOM 换等高占位。 */
		const RECYCLE_ROOT_MARGIN = "300% 0px";
		/** 停泊/回收占位的未测估值（任务口径 160）；RO 实测后立即纠正。 */
		const BATCH_ESTIMATE_PX = 160;
		/** 入场错峰 40ms/卡（估值——deepdive 未给入场参数；卡内 opacity+translateY(8px) 250ms ease 在 CSS）。 */
		const REVEAL_STAGGER_MS = 40;
		const KIND_ICON = {
			note: "✎",
			result: "✓",
			moment: "◆"
		};
		/** 定时任务行的「下次」标签。 */
		function nextRunLabel(card, t) {
			if (!card.nextAt) return "";
			const d = new Date(card.nextAt);
			const now = /* @__PURE__ */ new Date();
			const startOfDay = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
			const days = Math.round((startOfDay(d) - startOfDay(now)) / 864e5);
			if (days <= 0) return t("schedule.nextToday", { time: hhmm(card.nextAt) });
			if (days === 1) return t("schedule.nextTomorrow", { time: hhmm(card.nextAt) });
			return `${d.getMonth() + 1}/${d.getDate()} ${hhmm(card.nextAt)}`;
		}
		function kindLabel(card, t) {
			switch (card.kind) {
				case "daily": return t("schedule.daily", { time: card.nextAt ? hhmm(card.nextAt) : "—" });
				case "weekly": return t("schedule.weekly", { time: card.nextAt ? `${new Date(card.nextAt).getMonth() + 1}/${new Date(card.nextAt).getDate()}` : "—" });
				case "after":
				case "at": return t("schedule.once");
				default: return t("schedule.repeating");
			}
		}
		/** dayInProgress.startingSoon：active 且下次运行在未来 30 分钟内。 */
		function startingSoon(card) {
			if (!card.nextAt || card.running || card.status !== "active") return false;
			const diff = new Date(card.nextAt).getTime() - Date.now();
			return diff > 0 && diff <= 18e5;
		}
		function ScheduleRow({ card, t, onToggle, actions }) {
			/** 「对话调整」发出后的 ✓ 瞬时态（Today routines 的 chat-edit 兜底同款）。 */
			const [asked, setAsked] = (0, react.useState)(false);
			const now = useNow();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
				className: lore_module_css_default.scheduleRow,
				"data-status": card.status,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: lore_module_css_default.scheduleDot,
						"data-status": card.status
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: lore_module_css_default.scheduleTitle,
						children: card.title
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: lore_module_css_default.chip,
						"data-tone": "kind",
						children: kindLabel(card, t)
					}),
					card.running ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: lore_module_css_default.chip,
						"data-tone": "run",
						children: t("schedule.running")
					}) : null,
					startingSoon(card) ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: lore_module_css_default.chip,
						"data-tone": "soon",
						children: t("schedule.startingSoon")
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: lore_module_css_default.chip,
						"data-tone": card.status,
						children: t(`schedule.status.${card.status}`)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: lore_module_css_default.scheduleTime,
						children: card.status === "active" && card.nextAt ? nextRunLabel(card, t) : card.lastDeliveredAt ? t("schedule.lastRun", { time: relTime(card.lastDeliveredAt, now, t) }) : ""
					}),
					asked ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: lore_module_css_default.chip,
						"data-tone": "active",
						children: t("feed.sent")
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: lore_module_css_default.iconButton,
						title: t("schedule.adjust"),
						"aria-label": t("schedule.adjust"),
						onClick: () => {
							actions.sendPrompt(void 0, t("schedule.adjustPrompt", { title: card.title }));
							setAsked(true);
							window.setTimeout(() => setAsked(false), 3500);
						},
						children: "✎"
					}),
					card.status !== "ended" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: lore_module_css_default.miniButton,
						onClick: () => onToggle(card),
						children: card.status === "active" ? t("schedule.pause") : t("schedule.resume")
					}) : null
				]
			});
		}
		/** 定时任务列表：小本本页 strip 与任务页「定时任务」段共用。limit=预览条数（对齐 day-in-progress 的 3+more）。 */
		function ScheduleList({ cards, t, onChanged, limit, actions }) {
			const [showAll, setShowAll] = (0, react.useState)(false);
			const toggle = (card) => {
				api.setScheduleActive(card.id, card.status !== "active").then(onChanged).catch(() => {});
			};
			if (cards.length === 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: lore_module_css_default.sectionHint,
				children: t("schedule.empty")
			});
			const sorted = [...cards].sort((a, b) => ({
				active: 0,
				paused: 1,
				ended: 2
			})[a.status] - {
				active: 0,
				paused: 1,
				ended: 2
			}[b.status]);
			const hidden = limit && !showAll ? Math.max(0, sorted.length - limit) : 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
				className: lore_module_css_default.scheduleList,
				children: (hidden ? sorted.slice(0, limit) : sorted).map((card) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ScheduleRow, {
					card,
					t,
					onToggle: toggle,
					actions
				}, card.id))
			}), limit && sorted.length > limit ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: lore_module_css_default.scheduleMore,
				onClick: () => setShowAll((v) => !v),
				children: showAll ? t("schedule.showLess") : t("schedule.showMore", { count: sorted.length - limit })
			}) : null] });
		}
		/** 'YYYY-MM-DD HH:MM' → 当日分钟数；全日返回 null。 */
		function minutesOf(start) {
			const m = start.match(/\d{4}-\d{2}-\d{2} (\d{2}):(\d{2})/);
			return m ? Number(m[1]) * 60 + Number(m[2]) : null;
		}
		/**
		* 日程进展卡（Today day_in_progress@1 复刻）：今日日历事件按时间列，
		* 状态 = 已过去/进行中/即将开始(10min，Q-06 soon 阈值 600_000ms)/未到；
		* 「N 分钟后结束」只在剩余 <10min 显示；3 条起步 + 「还有 N 条」。
		* 数据走日历连接器自己的 /api/day——插件没装整条卡消失（events=null）。
		*/
		function EventsCard({ events, t, now, actions }) {
			const [showAll, setShowAll] = (0, react.useState)(false);
			const statusOf = (e) => {
				if (e.allDay) return "allDay";
				const start = minutesOf(e.start);
				const end = minutesOf(e.end) ?? (start !== null ? start + 60 : null);
				const cur = new Date(now).getHours() * 60 + new Date(now).getMinutes();
				if (start === null) return "later";
				if (end !== null && cur >= end) return "past";
				if (cur >= start && (end === null || cur < end)) return "now";
				return start - cur <= 10 ? "soon" : "later";
			};
			const list = showAll ? events : events.slice(0, 3);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: lore_module_css_default.eventsCard,
				"data-client-card": "day_in_progress",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("h2", {
						className: lore_module_css_default.sectionTitle,
						children: [
							t("section.schedule"),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: lore_module_css_default.countNote,
								children: [" · ", t("events.source")]
							}),
							events.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: lore_module_css_default.linkButton,
								onClick: () => void actions.sendPrompt(void 0, t("events.askPrompt", { events: events.map((e) => e.summary).join(", ") })),
								children: t("events.ask")
							}) : null
						]
					}),
					events.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: lore_module_css_default.sectionHint,
						children: t("events.empty")
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: lore_module_css_default.scheduleList,
						children: list.map((e, i) => {
							const st = statusOf(e);
							const endMin = minutesOf(e.end);
							const cur = new Date(now).getHours() * 60 + new Date(now).getMinutes();
							return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
								className: lore_module_css_default.scheduleRow,
								"data-status": st === "past" ? "ended" : "active",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: lore_module_css_default.scheduleDot,
										"data-status": st === "past" ? "ended" : st === "now" ? "active" : st === "soon" ? "soon" : void 0
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: lore_module_css_default.scheduleTitle,
										children: e.summary
									}),
									st === "allDay" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: lore_module_css_default.chip,
										"data-tone": "kind",
										children: t("events.allDay")
									}) : null,
									st === "past" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: lore_module_css_default.chip,
										"data-tone": "ended",
										children: t("events.past")
									}) : null,
									st === "now" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: lore_module_css_default.chip,
										"data-tone": "run",
										children: [t("events.now"), endMin !== null && endMin - cur < 10 && endMin - cur > 0 ? ` · ${t("events.endsIn", { count: endMin - cur })}` : ""]
									}) : null,
									st === "soon" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: lore_module_css_default.chip,
										"data-tone": "ok",
										children: t("schedule.startingSoon")
									}) : null,
									e.location && /^https?:\/\//i.test(e.location.trim()) ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
										className: lore_module_css_default.eventJoin,
										href: e.location.trim(),
										target: "_blank",
										rel: "noreferrer",
										onClick: (ev) => ev.stopPropagation(),
										children: t("events.join")
									}) : e.location ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: lore_module_css_default.eventLoc,
										children: e.location
									}) : null,
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: lore_module_css_default.scheduleTime,
										children: e.allDay ? "" : `${e.start.slice(11)}${e.end ? `–${e.end.slice(11) || "…"}` : ""}`
									})
								]
							}, i);
						})
					}),
					events.length > 3 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: lore_module_css_default.scheduleMore,
						onClick: () => setShowAll((v) => !v),
						children: showAll ? t("schedule.showLess") : t("schedule.showMore", { count: events.length - 3 })
					}) : null
				]
			});
		}
		/** MCP 状态白名单：未在文案表的新状态落 unknown 而非裸键。 */
		const CONN_STATES = /* @__PURE__ */ new Set([
			"connected",
			"connecting",
			"reconnecting",
			"waiting-credentials",
			"waiting-authorization",
			"failed",
			"disabled",
			"closed"
		]);
		const connStateKey = (state) => CONN_STATES.has(state) ? state : "unknown";
		/** MCP 状态 → 现有视觉档（无红色档：failed/缺料走 paused 琥珀=需她处理，闲置走 ended 灰）。 */
		function connTone(state) {
			if (state === "connected") return "active";
			if (state === "connecting" || state === "reconnecting") return "soon";
			if (state === "failed" || state === "waiting-credentials" || state === "waiting-authorization") return "paused";
			return "ended";
		}
		/**
		* 连接区（mcpManager.list 投影）：MCP 服务器按状态列——已连（工具数）、
		* 行进中、失败/缺凭据（附 lastError）。宿主没 mcpManager 面整条卡消失（mcp=null）。
		* 官方 connector（linear/notion 等）本质就是 mcpManager 注册件，这里一屏全收。
		*/
		function ConnectionsCard({ servers, skills, t }) {
			const sorted = (servers ?? []).slice().sort((a, b) => {
				const rank = (s) => s.state === "connected" ? 0 : connTone(s.state) === "paused" ? 2 : 1;
				return rank(a) - rank(b) || a.name.localeCompare(b.name);
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: lore_module_css_default.eventsCard,
				"data-client-card": "connections",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("h2", {
						className: lore_module_css_default.sectionTitle,
						children: [t("section.connections"), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: lore_module_css_default.countNote,
							children: [
								" · ",
								t("conn.source"),
								skills !== null ? ` · ${t("conn.skills", { count: skills })}` : ""
							]
						})]
					}),
					servers !== null && sorted.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: lore_module_css_default.sectionHint,
						children: t("conn.empty")
					}) : null,
					sorted.length === 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: lore_module_css_default.scheduleList,
						children: sorted.map((s) => {
							const tone = connTone(s.state);
							return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
								className: lore_module_css_default.scheduleRow,
								"data-status": tone === "ended" ? "ended" : "active",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: lore_module_css_default.scheduleDot,
										"data-status": tone
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: lore_module_css_default.scheduleTitle,
										children: s.name
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: lore_module_css_default.chip,
										"data-tone": tone === "active" ? "ok" : tone,
										children: t(`conn.state.${connStateKey(s.state)}`)
									}),
									s.state === "connected" && s.tools !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: lore_module_css_default.scheduleTime,
										children: t("conn.tools", { count: s.tools })
									}) : s.error ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: lore_module_css_default.eventLoc,
										title: s.error,
										children: s.error
									}) : null
								]
							}, s.name);
						})
					})
				]
			});
		}
		/** 槽位 → 对应批次 kind（与 brief 约定：早= morning_brief，晚= evening_brief）。 */
		const BRIEF_KIND = {
			morning: "morning_brief",
			evening: "evening_brief"
		};
		/**
		* 候简报行（Today latestBriefCard 复刻）：该出的简报还没落地时，
		* 上下发丝线之间放「你的简报已在这里等候」+ 取稿 CTA；点击→生成态卡。
		* 数据走 mino-brief 自己的 /api/prefs——插件没装整条消失（slots=null）。
		* 生成态只在 pending 还在时显示：简报落地后 pending 消，行让位给真卡。
		*/
		function LatestBrief({ t, slots, items, creating, onFetch }) {
			const now = /* @__PURE__ */ new Date();
			const nowHM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
			const today = dayKey(now);
			const pending = slots.find((s) => s.enabled && s.hasEntry && s.time <= nowHM && !items.some((i) => i.batchKind === BRIEF_KIND[s.slot] && dayKey(new Date(i.at)) === today));
			if (creating && pending) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: lore_module_css_default.creatingCard,
				children: t("brief.fetching")
			});
			if (!pending) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: lore_module_css_default.latestBrief,
				"data-batch-kind": "latest_brief",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: lore_module_css_default.latestBriefText,
					children: t("brief.waiting")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: lore_module_css_default.latestBriefCta,
					onClick: onFetch,
					children: t("brief.fetch")
				})]
			});
		}
		function SuggestionChips({ item, t, actions }) {
			const [sent, setSent] = (0, react.useState)(null);
			const [busy, setBusy] = (0, react.useState)(false);
			if (!item.suggestions?.length) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: lore_module_css_default.suggestRow,
				children: item.suggestions.map((s, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: lore_module_css_default.suggestChip,
					"data-primary": i === 0 || void 0,
					disabled: busy || sent === s.label,
					onClick: () => {
						setBusy(true);
						actions.sendPrompt(item.sessionId, s.prompt).then((ok) => {
							if (ok) setSent(s.label);
						}).finally(() => setBusy(false));
					},
					children: sent === s.label ? t("feed.sent") : s.label
				}, i))
			});
		}
		/** 结构化卡体渲染：list 清单 / metric 指标 / progress 进度条。 */
		function CardBody$1({ card }) {
			switch (card.type) {
				case "list": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
					className: lore_module_css_default.cardList,
					children: card.items.map((it, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: it }, i))
				});
				case "metrics": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: lore_module_css_default.cardMetrics,
					children: card.items.map((m, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: lore_module_css_default.cardMetricsCell,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: lore_module_css_default.cardMetricsLabel,
							children: m.label
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: lore_module_css_default.cardMetricsValue,
							children: m.value
						})]
					}, i))
				});
				case "metric": {
					const num = metricNumber(card.value);
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: lore_module_css_default.cardMetric,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.cardMetricValue,
								style: num !== null ? { color: metricColor(num) } : void 0,
								children: card.value
							}),
							card.unit ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.cardMetricUnit,
								children: card.unit
							}) : null,
							card.delta ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.cardMetricDelta,
								children: card.delta
							}) : null
						]
					});
				}
				case "progress": {
					const pct = Math.round(card.done / card.total * 100);
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: lore_module_css_default.cardProgress,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: lore_module_css_default.cardProgressBar,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { style: { width: `${pct}%` } })
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: lore_module_css_default.cardProgressText,
							children: [
								card.label ? `${card.label} ` : "",
								card.done,
								"/",
								card.total
							]
						})]
					});
				}
				case "bars": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: lore_module_css_default.cardBars,
					children: [card.title ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: lore_module_css_default.cardBarsTitle,
						children: card.title
					}) : null, card.items.map((r, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: lore_module_css_default.cardBarsRow,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: lore_module_css_default.cardBarsHead,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.cardBarsLabel,
								children: r.label
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.cardBarsValue,
								children: r.value
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: lore_module_css_default.cardBarsTrack,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: r.hot ? lore_module_css_default.cardBarsFillHot : lore_module_css_default.cardBarsFill,
								style: { width: `${Math.round(r.ratio * 100)}%` }
							}), r.badge ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.cardBarsBadge,
								children: r.badge
							}) : null]
						})]
					}, i))]
				});
				case "grid": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: lore_module_css_default.cardGrid,
					children: card.items.map((c, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: lore_module_css_default.cardGridCell,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: lore_module_css_default.cardGridTitle,
							children: c.title
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: lore_module_css_default.cardGridText,
							children: c.text
						})]
					}, i))
				});
				case "callout": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: lore_module_css_default.cardCallout,
					children: [card.title ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: lore_module_css_default.cardCalloutTitle,
						children: card.title
					}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: lore_module_css_default.cardCalloutText,
						children: card.text
					})]
				});
				case "blocks": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react_jsx_runtime.Fragment, { children: card.items.map((b, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CardBody$1, { card: b }, i)) });
			}
		}
		/**
		* 卡片溢出菜单：Today 的 more 菜单（briefFeedback.more=更多）——
		* 置顶/反馈/不感兴趣/调整/问米洛/打开会话/划掉/删除全部收进一个 ⋯，
		* 外点与 Esc 关闭。「划掉」=划出视野（dismiss），「删除」=真删且两步确认。
		*/
		function CardMenu({ item, t, actions, onDismiss, onDelete, onFeedback, onPin, onAdjust, openRef }) {
			/** 打开态记触发设备档：长按/触摸进加大密度档（Today 上下文菜单 pointerType 双档）。 */
			const [density, setDensity] = (0, react.useState)(null);
			const [confirming, setConfirming] = (0, react.useState)(false);
			const rootRef = (0, react.useRef)(null);
			/** 最近一次的指针类型——onClick 拿的是 MouseEvent 不带 pointerType，从 pointerdown 记。 */
			const lastPointer = (0, react.useRef)("mouse");
			const open = density !== null;
			const close = () => {
				setDensity(null);
				setConfirming(false);
			};
			/** 长按/右键从卡上把菜单顶开。 */
			(0, react.useEffect)(() => {
				if (!openRef) return;
				openRef.current = (d) => setDensity(d);
				return () => {
					openRef.current = null;
				};
			}, [openRef]);
			(0, react.useEffect)(() => {
				if (!open) return;
				const onPointerDown = (e) => {
					if (!rootRef.current?.contains(e.target)) close();
				};
				const onKey = (e) => {
					if (e.key === "Escape") close();
				};
				document.addEventListener("pointerdown", onPointerDown);
				document.addEventListener("keydown", onKey);
				return () => {
					document.removeEventListener("pointerdown", onPointerDown);
					document.removeEventListener("keydown", onKey);
				};
			}, [open]);
			/** 菜单开着锁滚动（Today 上下文菜单同款：window 级 capture preventDefault）。 */
			(0, react.useEffect)(() => {
				if (!open) return;
				const stop = (e) => e.preventDefault();
				window.addEventListener("wheel", stop, {
					capture: true,
					passive: false
				});
				window.addEventListener("touchmove", stop, {
					capture: true,
					passive: false
				});
				return () => {
					window.removeEventListener("wheel", stop, { capture: true });
					window.removeEventListener("touchmove", stop, { capture: true });
				};
			}, [open]);
			const act = (fn) => () => {
				fn();
				close();
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: lore_module_css_default.menuWrap,
				ref: rootRef,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: lore_module_css_default.iconButton,
					title: t("feed.more"),
					"aria-label": t("feed.more"),
					"aria-haspopup": "menu",
					"aria-expanded": open,
					onPointerDown: (e) => {
						lastPointer.current = e.pointerType;
					},
					onClick: () => {
						setDensity((v) => v === null ? lastPointer.current === "touch" ? "touch" : "mouse" : null);
						setConfirming(false);
					},
					children: "⋯"
				}), open ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					className: lore_module_css_default.feedMenu,
					role: "menu",
					"data-density": density,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							role: "menuitem",
							className: lore_module_css_default.menuItem,
							onClick: act(() => onPin(item.id, !item.pinned)),
							children: item.pinned ? t("feed.unpin") : t("feed.pin")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							role: "menuitem",
							className: lore_module_css_default.menuItem,
							"data-active": item.feedback === "up" || void 0,
							onClick: act(() => onFeedback(item.id, "up")),
							children: t("feed.up")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							role: "menuitem",
							className: lore_module_css_default.menuItem,
							"data-active": item.feedback === "down" || void 0,
							onClick: act(() => onFeedback(item.id, "down")),
							children: t("feed.down")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							role: "menuitem",
							className: lore_module_css_default.menuItem,
							onClick: act(() => onFeedback(item.id, "not_interested")),
							children: t("feed.notInterested")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							role: "menuitem",
							className: lore_module_css_default.menuItem,
							onClick: act(onAdjust),
							children: t("feed.adjust")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							role: "menuitem",
							className: lore_module_css_default.menuItem,
							onClick: act(() => {
								actions.sendPrompt(item.sessionId, t("feed.askPrompt", { title: item.title }));
							}),
							children: t("feed.askAgent")
						}),
						item.sessionId ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							role: "menuitem",
							className: lore_module_css_default.menuItem,
							onClick: act(() => actions.openSession(item.sessionId)),
							children: t("feed.openSession")
						}) : null,
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							role: "menuitem",
							className: lore_module_css_default.menuItem,
							onClick: act(() => onDismiss(item.id)),
							children: t("feed.dismiss")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							role: "menuitem",
							className: `${lore_module_css_default.menuItem} ${lore_module_css_default.menuItemDanger}`,
							onClick: confirming ? act(() => onDelete(item.id)) : () => setConfirming(true),
							children: confirming ? t("feed.confirmDelete") : t("feed.delete")
						})
					]
				}) : null]
			});
		}
		const BODY_NUM_RE = /^\s*(\d{1,3})[.、:：]?\s+(\S[\s\S]*)$/;
		const BODY_DASH_RE = /^\s*[-–—•·*]\s+(\S[\s\S]*)$/;
		/** 空行分块；整块全是编号行→num、全是短横行→ul，否则保持段落（混排不硬拆）。 */
		function parseBody(body) {
			const out = [];
			for (const seg of body.split(/\n\s*\n/)) {
				const lines = seg.split("\n").map((l) => l.trim()).filter(Boolean);
				if (!lines.length) continue;
				const nums = lines.map((l) => l.match(BODY_NUM_RE));
				if (lines.length > 1 && nums.every(Boolean)) {
					out.push({
						type: "num",
						items: nums.map((m) => ({
							marker: m[1] ?? "",
							text: m[2] ?? ""
						}))
					});
					continue;
				}
				const dashes = lines.map((l) => l.match(BODY_DASH_RE));
				if (dashes.every(Boolean)) {
					out.push({
						type: "ul",
						items: dashes.map((m) => ({
							marker: "",
							text: m[1] ?? ""
						}))
					});
					continue;
				}
				out.push({
					type: "p",
					text: seg.trim()
				});
			}
			return out;
		}
		/**
		* 卡正文按 Today 信息流卡做紧凑预览（4 行），量出溢出挂「展开/收起」。
		* 仅当 scrollHeight>clientHeight+0.5 才算溢出（F-04 实读阈值）；
		* 截断态底部挂渐隐 mask，ResizeObserver 复测（卡变高/变窄会重判）。
		* 正文先 parseBody 成结构块再渲——编号行出时间线、短横行出点列，纯文本仍是段落。
		*/
		function FeedBody({ body, t }) {
			const blocks = (0, react.useMemo)(() => parseBody(body), [body]);
			const ref = (0, react.useRef)(null);
			const [overflow, setOverflow] = (0, react.useState)(false);
			const [open, setOpen] = (0, react.useState)(false);
			(0, react.useEffect)(() => {
				const el = ref.current;
				if (!el || open) return;
				const measure = () => setOverflow(el.scrollHeight > el.clientHeight + .5);
				measure();
				const ro = new ResizeObserver(measure);
				ro.observe(el);
				return () => ro.disconnect();
			}, [body, open]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				ref,
				className: `${lore_module_css_default.feedBody} ${!open ? lore_module_css_default.feedBodyClamped : ""}`,
				"data-clipped": !open && overflow ? "" : void 0,
				children: blocks.map((b, i) => b.type === "p" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: lore_module_css_default.bodyP,
					children: b.text
				}, i) : b.type === "num" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ol", {
					className: lore_module_css_default.bodyNum,
					children: b.items.map((it, j) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: lore_module_css_default.bodyNumN,
						children: it.marker
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: lore_module_css_default.bodyNumText,
						children: it.text
					})] }, j))
				}, i) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
					className: lore_module_css_default.bodyUl,
					children: b.items.map((it, j) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: it.text }, j))
				}, i))
			}), overflow ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: lore_module_css_default.feedExpand,
				onClick: () => setOpen((v) => !v),
				children: open ? t("feed.collapse") : t("feed.expand")
			}) : null] });
		}
		/**
		* feed 卡 = 导航卡（对齐 data-today-v3-navigation-card）：点卡标记已读并进来源会话，
		* 正文只做紧凑预览；按钮/划词不误触。
		*/
		/** 卡头时间用 Today 的 updatedAt 句式：刚刚更新 / N分钟前更新 / 今天HH:mm更新 / 昨天HH:mm更新 / M/D更新。 */
		function updatedLabel(iso, now, t) {
			const ms = new Date(iso).getTime();
			if (Number.isNaN(ms)) return "";
			const diff = now - ms;
			if (diff < 6e4) return t("feed.updated.now");
			if (diff < 36e5) return t("feed.updated.minutes", { count: Math.floor(diff / 6e4) });
			const d = new Date(iso), n = new Date(now);
			const day = (x) => x.getFullYear() * 1e3 + x.getMonth() * 40 + x.getDate();
			if (day(d) === day(n)) return t("feed.updated.today", { time: hhmm(iso) });
			if (day(d) === day(n) - 1) return t("feed.updated.yesterday", { time: hhmm(iso) });
			return t("feed.updated.date", { date: `${d.getMonth() + 1}/${d.getDate()}` });
		}
		/**
		* 实时组件区（Today liveWidgets 复刻）：追踪中的主题卡片 + 悬停刷新/编辑/删除 +
		* 空态建议卡（可关闭）+ 添加入口（经会话让 agent 建 watch）。
		*/
		function WidgetSection({ t, watches, schedules, actions, hintDismissed, onDismissHint, onChanged }) {
			const [adding, setAdding] = (0, react.useState)(false);
			const [topic, setTopic] = (0, react.useState)("");
			const [sending, setSending] = (0, react.useState)(false);
			/** generationState==="creating" 对应物：add 发出后到 watch 落地（或超时）期间的占位卡。 */
			const [pendingTopic, setPendingTopic] = (0, react.useState)(null);
			(0, react.useEffect)(() => {
				if (!pendingTopic) return;
				if (watches.some((w) => w.topic === pendingTopic)) {
					setPendingTopic(null);
					return;
				}
				const timer = setTimeout(() => setPendingTopic(null), 9e4);
				return () => clearTimeout(timer);
			}, [watches, pendingTopic]);
			/** 行内「让米洛查一下」：返回 prompt 是否发出，调用方做行级瞬时反馈。 */
			const send = (text) => {
				setSending(true);
				return actions.sendPrompt(void 0, text, { navigate: false }).finally(() => setSending(false));
			};
			const askAdd = () => {
				const v = topic.trim();
				if (!v) return;
				send(t("watch.addPrompt", { topic: v }));
				setPendingTopic(v);
				setAdding(false);
				setTopic("");
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: lore_module_css_default.widgetSection,
				"data-batch-kind": "live_widget",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("h2", {
						className: lore_module_css_default.sectionTitle,
						children: [t("section.watches"), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: lore_module_css_default.linkButton,
							onClick: () => setAdding((v) => !v),
							children: [t("watch.add"), " +"]
						})]
					}),
					adding ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: lore_module_css_default.quickAdd,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							className: lore_module_css_default.quickInput,
							value: topic,
							placeholder: t("watch.addPlaceholder"),
							"aria-label": t("watch.addPlaceholder"),
							autoFocus: true,
							onChange: (e) => setTopic(e.target.value),
							onKeyDown: (e) => {
								if (e.key === "Enter" && !e.nativeEvent.isComposing) askAdd();
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: lore_module_css_default.quickButton,
							disabled: !topic.trim() || sending,
							onClick: askAdd,
							children: t("watch.addSend")
						})]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: lore_module_css_default.watchExamples,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: lore_module_css_default.watchExamplesLabel,
							children: t("watch.examples")
						}), [
							"watch.example.stock",
							"watch.example.spending",
							"watch.example.competitor"
						].map((k) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: lore_module_css_default.suggestChip,
							onClick: () => setTopic(t(k)),
							children: t(k)
						}, k))]
					})] }) : null,
					watches.length === 0 && !hintDismissed && !adding ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: lore_module_css_default.watchHint,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.watchHintIcon,
								children: "◉"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: lore_module_css_default.watchHintText,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: lore_module_css_default.watchHintTitle,
										children: t("watch.hintTitle")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: lore_module_css_default.watchHintBody,
										children: t("watch.hintBody")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: lore_module_css_default.miniButton,
										onClick: () => setAdding(true),
										children: t("watch.add")
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: lore_module_css_default.watchHintClose,
								title: t("watch.hintDismiss"),
								onClick: onDismissHint,
								children: "✕"
							})
						]
					}) : null,
					pendingTopic ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: lore_module_css_default.creatingCard,
						children: t("watch.creating", { topic: pendingTopic })
					}) : null,
					watches.length ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: lore_module_css_default.watchList,
						children: watches.map((w) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WatchRow, {
							w,
							t,
							schedules,
							send,
							sending,
							onChanged
						}, w.id))
					}) : null
				]
			});
		}
		/**
		* 单个追踪组件（Today hover-actions 复刻）：行尾悬停动作条——
		* 上次/下次更新时间胶囊 + 刷新（忙时转圈）/编辑/删除圆钮，删除两步确认；
		* 刷新/编辑发出后原地给「已让米洛去查」瞬时反馈。
		*/
		function WatchRow({ w, t, schedules, send, sending, onChanged }) {
			const [confirming, setConfirming] = (0, react.useState)(false);
			const [removing, setRemoving] = (0, react.useState)(false);
			const [refreshing, setRefreshing] = (0, react.useState)(false);
			const [asked, setAsked] = (0, react.useState)(false);
			const sched = schedules.find((s) => s.id === w.scheduleId);
			const now = useNow();
			const ask = (text) => {
				send(text).then((ok) => {
					if (!ok) return;
					setAsked(true);
					window.setTimeout(() => setAsked(false), 3500);
				});
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
				className: lore_module_css_default.watchCard,
				"data-status": w.enabled ? "active" : "paused",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: lore_module_css_default.scheduleDot,
						"data-status": w.enabled ? "active" : "paused"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: lore_module_css_default.watchMain,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: lore_module_css_default.watchTopic,
							children: [w.topic, !w.enabled ? ` · ${t("schedule.status.paused")}` : ""]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: lore_module_css_default.watchMeta,
							children: sched?.nextAt ? t("watch.next", { time: nextRunLabel(sched, t) }) : t("watch.manual")
						})]
					}),
					confirming ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: lore_module_css_default.watchHover,
						style: { opacity: 1 },
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: lore_module_css_default.watchTime,
							onClick: () => setConfirming(false),
							children: t("feed.cancel")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: lore_module_css_default.watchBtn,
							"data-danger": true,
							disabled: removing,
							title: t("watch.deleteConfirm"),
							onClick: () => {
								setRemoving(true);
								api.deleteWatch(w.id).then(onChanged).catch(() => setRemoving(false));
							},
							children: removing ? "…" : "✓"
						})]
					}) : asked ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: lore_module_css_default.watchAsked,
						children: t("watch.asked")
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: lore_module_css_default.watchHover,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.watchTime,
								children: sched?.lastDeliveredAt ? t("watch.updated", { time: relTime(sched.lastDeliveredAt, now, t) }) : t("watch.manual")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: lore_module_css_default.watchBtn,
								title: t("watch.refresh"),
								"aria-label": t("watch.refresh"),
								"aria-busy": refreshing || void 0,
								disabled: sending || refreshing,
								onClick: () => {
									setRefreshing(true);
									send(t("watch.refreshPrompt", { topic: w.topic })).then((ok) => {
										if (!ok) return;
										setAsked(true);
										window.setTimeout(() => setAsked(false), 3500);
									}).finally(() => setRefreshing(false));
								},
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: refreshing ? lore_module_css_default.spinning : void 0,
									children: "⟳"
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: lore_module_css_default.watchBtn,
								title: t("watch.edit"),
								"aria-label": t("watch.edit"),
								disabled: sending,
								onClick: () => ask(t("watch.editPrompt", { topic: w.topic })),
								children: "✎"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: lore_module_css_default.watchBtn,
								"data-danger": true,
								title: t("watch.delete"),
								"aria-label": t("watch.delete"),
								onClick: () => setConfirming(true),
								children: "✕"
							})
						]
					})
				]
			});
		}
		/**
		* 「调整卡片」模态（Today adjust 对话框复刻）：磨砂 scrim + 圆角大卡、
		* 自由文本 textarea（500 字上限 + 计数）、建议 chips 追加文本、
		* 脏关闭先问「放弃未保存的修改？」、Esc/点纱关闭。保存成功 → item.adjustNotes。
		*/
		function AdjustModal({ item, t, onClose }) {
			const MAX = 500;
			const [note, setNote] = (0, react.useState)("");
			const [state, setState] = (0, react.useState)("idle");
			const [discard, setDiscard] = (0, react.useState)(false);
			const dirty = note.trim().length > 0;
			const over = note.length > MAX;
			const requestClose = () => {
				if (state === "saving") return;
				if (dirty && !discard) {
					setDiscard(true);
					return;
				}
				onClose(false);
			};
			(0, react.useEffect)(() => {
				const onKey = (e) => {
					if (e.key === "Escape") requestClose();
				};
				document.addEventListener("keydown", onKey);
				return () => document.removeEventListener("keydown", onKey);
			});
			const save = () => {
				setState("saving");
				api.adjust(item.id, note.trim()).then(() => onClose(true)).catch(() => setState("error"));
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: lore_module_css_default.modalScrim,
				onClick: requestClose,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: lore_module_css_default.modalCard,
					role: "dialog",
					"aria-modal": "true",
					"aria-label": t("feed.adjust"),
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
							className: lore_module_css_default.modalTitle,
							children: t("feed.adjust")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
							className: lore_module_css_default.modalTextarea,
							value: note,
							placeholder: t("feed.adjustPlaceholder"),
							"aria-label": t("feed.adjust"),
							autoFocus: true,
							onChange: (e) => {
								setNote(e.target.value);
								if (discard) setDiscard(false);
							}
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: lore_module_css_default.suggestRow,
							children: [
								"feed.adjustTip.1",
								"feed.adjustTip.2",
								"feed.adjustTip.3"
							].map((k) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: lore_module_css_default.suggestChip,
								onClick: () => setNote((n) => n.trim() ? `${n}；${t(k)}` : t(k)),
								children: t(k)
							}, k))
						}),
						discard ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: lore_module_css_default.modalConfirm,
							children: [t("feed.adjustDiscard"), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: lore_module_css_default.modalConfirmBtns,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: lore_module_css_default.miniButton,
									onClick: () => setDiscard(false),
									children: t("feed.adjustKeep")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: lore_module_css_default.miniButton,
									onClick: () => onClose(false),
									children: t("feed.adjustLeave")
								})]
							})]
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: lore_module_css_default.modalFoot,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: lore_module_css_default.linkButton,
									onClick: requestClose,
									children: t("feed.cancel")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.modalCount,
									"data-over": over || void 0,
									children: t("feed.adjustCount", {
										count: note.length,
										max: MAX
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: lore_module_css_default.quickButton,
									disabled: !dirty || over || state === "saving",
									onClick: save,
									children: state === "saving" ? t("feed.adjustSaving") : state === "error" ? t("feed.adjustRetry") : t("feed.adjustSave")
								})
							]
						})
					]
				})
			});
		}
		/**
		* 滚动已读改由批次容器统一判定（FeedTab 的 batchIO effect）；
		* 这里的 onSeen 只剩「点开即读」语义。
		*/
		function FeedCard({ item, t, now, actions, onDismiss, onDelete, onFeedback, onPin, onSeen, read, index, veiled, editing, wsName }) {
			const [adjusting, setAdjusting] = (0, react.useState)(false);
			const [adjusted, setAdjusted] = (0, react.useState)(false);
			/** 编辑模式角上 ✕ 的两步确认。 */
			const [delArmed, setDelArmed] = (0, react.useState)(false);
			/** ⋯ 菜单的外部打开口（右键 contextmenu / 300ms 长按共用 Today 上下文菜单）。 */
			const menuOpenRef = (0, react.useRef)(null);
			/** 手动长按已开火 → 随后到达的原生 contextmenu 只压掉不重复开。 */
			const suppressContext = (0, react.useRef)(false);
			const press = (0, react.useRef)(null);
			const cancelPress = () => {
				if (press.current) {
					window.clearTimeout(press.current.timer);
					press.current = null;
				}
			};
			const open = () => {
				if (!read) onSeen(item.id);
				if (item.sessionId) actions.openSession(item.sessionId);
			};
			const cardRef = (0, react.useRef)(null);
			const [wig, setWig] = (0, react.useState)(1);
			(0, react.useEffect)(() => {
				if (!editing) return;
				const h = cardRef.current?.offsetHeight ?? 0;
				setWig(400 / Math.max(h, 400));
			}, [editing]);
			const wigDelay = Math.abs(item.id.split("").reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)) % 200;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
				ref: cardRef,
				className: lore_module_css_default.feedCard,
				"data-kind": item.kind,
				"data-pinned": item.pinned || void 0,
				"data-unread": read ? void 0 : true,
				"data-nav": editing ? void 0 : item.sessionId || void 0,
				style: {
					animationDelay: editing ? `${wigDelay}ms` : `${Math.min(index, 10) * REVEAL_STAGGER_MS}ms`,
					["--wig"]: wig
				},
				tabIndex: item.sessionId && !editing ? 0 : void 0,
				onClick: (e) => {
					if (editing) return;
					if (e.target.closest("button, input, a, textarea")) return;
					if (window.getSelection()?.toString()) return;
					open();
				},
				onKeyDown: (e) => {
					if (e.key === "Enter" && !editing && e.target === e.currentTarget) open();
				},
				onContextMenu: (e) => {
					e.preventDefault();
					if (editing) return;
					if (suppressContext.current) {
						suppressContext.current = false;
						return;
					}
					menuOpenRef.current?.("mouse");
				},
				onPointerDown: (e) => {
					suppressContext.current = false;
					cancelPress();
					if (editing || e.pointerType !== "touch") return;
					press.current = {
						x: e.clientX,
						y: e.clientY,
						timer: window.setTimeout(() => {
							press.current = null;
							suppressContext.current = true;
							menuOpenRef.current?.("touch");
						}, 300)
					};
				},
				...(() => {
					const glow = edgeGlowHandlers();
					return {
						onPointerMove: (e) => {
							const p = press.current;
							if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) cancelPress();
							glow.onPointerMove(e);
						},
						onPointerLeave: (e) => {
							cancelPress();
							glow.onPointerLeave(e);
						}
					};
				})(),
				onPointerUp: cancelPress,
				onPointerCancel: cancelPress,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: lore_module_css_default.edgeLight }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(CardBoundary, {
						t,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: lore_module_css_default.feedHead,
							children: [
								!read && !editing ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.unreadDot,
									title: t("feed.unread")
								}) : null,
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: lore_module_css_default.feedProvider,
									"data-kind": item.kind,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: lore_module_css_default.feedKindIcon,
										children: KIND_ICON[item.kind]
									}), item.source ?? t(`feed.kind.${item.kind}`)]
								}),
								wsName ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.feedWs,
									title: item.cwd,
									children: wsName
								}) : null,
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.feedTime,
									children: updatedLabel(item.at, now, t)
								}),
								!editing ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CardMenu, {
									item,
									t,
									actions,
									onDismiss,
									onDelete,
									onFeedback,
									onPin,
									onAdjust: () => setAdjusting(true),
									openRef: menuOpenRef
								}) : null
							]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: lore_module_css_default.feedContent,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: lore_module_css_default.feedTitle,
									children: item.title
								}),
								item.body ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FeedBody, {
									body: item.body,
									t
								}) : null,
								item.card ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CardBody$1, { card: item.card }) : null,
								item.refs?.length ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: lore_module_css_default.refRow,
									children: item.refs.map((r, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: lore_module_css_default.refChip,
										children: r
									}, i))
								}) : null,
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SuggestionChips, {
									item,
									t,
									actions
								}),
								adjusted ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: lore_module_css_default.adjustSaved,
									children: t("feed.adjustSaved")
								}) : null
							]
						})]
					}),
					editing ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: lore_module_css_default.editScrim,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: lore_module_css_default.editDelete,
							"data-armed": delArmed || void 0,
							title: delArmed ? t("feed.editDeleteConfirm") : t("feed.editDelete"),
							"aria-label": delArmed ? t("feed.editDeleteConfirm") : t("feed.editDelete"),
							onClick: () => {
								if (delArmed) onDelete(item.id);
								else {
									setDelArmed(true);
									window.setTimeout(() => setDelArmed(false), 2600);
								}
							},
							children: "✕"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: lore_module_css_default.editPanel,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: lore_module_css_default.editCta,
								onClick: () => setAdjusting(true),
								children: t("feed.adjust")
							})
						})]
					}) : null,
					veiled ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: lore_module_css_default.cardVeil,
						"aria-hidden": "true",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: lore_module_css_default.veilSpin }), t("feed.updating")]
					}) : null,
					adjusting ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AdjustModal, {
						item,
						t,
						onClose: (saved) => {
							setAdjusting(false);
							if (saved) setAdjusted(true);
						}
					}) : null
				]
			});
		}
		/** 批次 kind → section-title 氛围类别（Today e7 映射表同款）。 */
		const KIND_AMBIENT = {
			morning_brief: "morning",
			evening_brief: "evening",
			diary: "evening",
			health_brief: "evening",
			first_health_report: "evening",
			weekly_health_report: "evening",
			welcome: "welcome",
			feature_intro: "guidance"
		};
		/** 批次 kind → 本地化标题键（Today e_ 映射表同款；未知 kind 回落 batchId 原文）。 */
		const KIND_TITLE = {
			morning_brief: "batch.title.morning",
			evening_brief: "batch.title.evening",
			diary: "batch.title.diary",
			health_brief: "batch.title.healthBrief",
			first_health_report: "batch.title.firstHealth",
			weekly_health_report: "batch.title.weeklyHealth",
			welcome: "batch.title.welcome",
			feature_intro: "batch.title.featureIntro"
		};
		/** 闪光粒子布局（解包 el[] 原值：位置/大小/延迟/时长/不透明度）。 */
		const SPARKLES = [
			{
				left: "-4%",
				top: "-20%",
				size: 11,
				delay: .2,
				dur: 2.6,
				op: .75
			},
			{
				left: "76%",
				top: "-22%",
				size: 13,
				delay: 1.1,
				dur: 2.8,
				op: .7
			},
			{
				left: "90%",
				top: "62%",
				size: 10,
				delay: 1.9,
				dur: 2.5,
				op: .7
			},
			{
				left: "18%",
				top: "82%",
				size: 9,
				delay: 2.6,
				dur: 2.4,
				op: .65
			}
		];
		/** 氛围色组：morning=暖金（解包实值）；evening/guidance 走品牌紫粉（Mino 品牌对应）；welcome 无氛围。 */
		const AMBIENT_COLORS = {
			morning: [
				"rgba(255,212,120,1)",
				"rgba(255,180,90,1)",
				"rgba(255,232,160,1)",
				"rgba(255,196,110,1)"
			],
			evening: [
				"rgba(165,94,232,0.85)",
				"rgba(236,111,184,0.8)",
				"rgba(200,150,245,0.75)",
				"rgba(180,110,220,0.8)"
			],
			guidance: [
				"rgba(120,178,255,1)",
				"rgba(150,205,255,1)",
				"rgba(90,160,255,1)",
				"rgba(170,210,250,1)"
			]
		};
		/** 批次头闪光粒子（Today today-section-title-sparkle 同款 pop 动效）。 */
		function Sparkles({ kind }) {
			const colors = AMBIENT_COLORS[kind] ?? AMBIENT_COLORS.evening;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: lore_module_css_default.titleAmbient,
				"aria-hidden": "true",
				children: SPARKLES.map((p, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
					className: lore_module_css_default.sparkle,
					viewBox: "0 0 21 21",
					width: p.size,
					height: p.size,
					style: {
						left: p.left,
						top: p.top,
						animationDelay: `${p.delay}s`,
						animationDuration: `${p.dur}s`,
						["--sp-op"]: p.op
					},
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						fill: colors[i % colors.length],
						d: "M10.5 0.8 L11.9 7.2 C12.4 9.6 13.9 11.1 16.3 11.6 L20.2 10.5 L16.3 13 C13.9 13.5 12.4 15 11.9 17.4 L10.5 20.2 L9.1 17.4 C8.6 15 7.1 13.5 4.7 13 L0.8 10.5 L4.7 11.6 C7.1 11.1 8.6 9.6 9.1 7.2 Z",
						transform: "rotate(10 10.5 10.5)"
					})
				}, i))
			});
		}
		/** 晨间太阳氛围（Today morning-bokeh：光晕脉动 + 11 道旋转光线 + 核心，32s 一圈）。 */
		function MorningBokeh() {
			const rays = Array.from({ length: 11 }, (_, i) => i * (360 / 11));
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: lore_module_css_default.bokeh,
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
						viewBox: "0 0 96 96",
						className: lore_module_css_default.bokehSpin,
						children: rays.map((a) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("line", {
							x1: "48",
							y1: "14",
							x2: "48",
							y2: "4",
							stroke: "rgba(255,180,90,.55)",
							strokeWidth: "2.4",
							strokeLinecap: "round",
							transform: `rotate(${a} 48 48)`
						}, a))
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: lore_module_css_default.bokehHalo }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: lore_module_css_default.bokehCore })
				]
			});
		}
		/**
		* 批次区标题（Today section-title 复刻：居中时间小字 + 标题 + 氛围粒子；
		* guidance 用引导标）。氛围动画滚出视口即暂停（Today ambient pause 同款）。
		*/
		function BatchTitle({ ambient, title, time }) {
			const ref = (0, react.useRef)(null);
			(0, react.useEffect)(() => {
				const el = ref.current;
				if (!el || !ambient) return;
				const io = new IntersectionObserver((entries) => {
					for (const e of entries) el.dataset.paused = e.isIntersecting ? "" : "true";
				}, { rootMargin: "80px" });
				io.observe(el);
				return () => io.disconnect();
			}, [ambient]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				ref,
				className: lore_module_css_default.batchHead,
				"data-ambient": ambient || void 0,
				children: [ambient === "guidance" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: lore_module_css_default.guidanceMark,
					"aria-hidden": "true",
					children: "◈"
				}) : time ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: lore_module_css_default.batchHeadTime,
					children: time
				}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("h3", {
					className: lore_module_css_default.batchHeadTitle,
					children: [title, ambient === "morning" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MorningBokeh, {}) : ambient && ambient !== "welcome" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Sparkles, { kind: ambient }) : null]
				})]
			});
		}
		/**
		* 批次渲染状态机（today-feed-deepdive §1/§2/§8 复刻）：
		*   pending（场外停泊：内容已挂载于 -10000px，可测量不可见，占位锚保留滚动高度）
		*   → active（视口上下 2400px 内 reveal，整批原子进布局流 + 错峰入场动画）
		*   → recycled（批次整体飞出 3× 视口高：DOM 换等高占位，回窗即恢复）。
		* reveal 是单向的；回收可往返。小数据量（<~20 批）下回收基本不触发，机制保留以匹配长 feed。
		*/
		function BatchSection({ group, revealed, instant, veiled, editing, t, now, actions, readOf, markSeen, act, onNearReveal, registerAnchor, wsTitle }) {
			const anchorRef = (0, react.useRef)(null);
			const contentRef = (0, react.useRef)(null);
			/** 实测高（停泊/激活都量）——占位与回收的基准；未测先用估值。 */
			const [heldH, setHeldH] = (0, react.useState)(BATCH_ESTIMATE_PX);
			const [recycled, setRecycled] = (0, react.useState)(false);
			/** 入场动画只播一遍（回收恢复不重播）。 */
			const [enterDone, setEnterDone] = (0, react.useState)(false);
			(0, react.useEffect)(() => {
				if (revealed) return;
				const el = anchorRef.current;
				if (!el) return;
				const io = new IntersectionObserver((entries) => {
					if (entries.some((e) => e.isIntersecting)) {
						onNearReveal(group.key);
						io.disconnect();
					}
				}, { rootMargin: ACTIVATE_ROOT_MARGIN });
				io.observe(el);
				return () => io.disconnect();
			}, [
				revealed,
				group.key,
				onNearReveal
			]);
			(0, react.useEffect)(() => {
				const el = contentRef.current;
				if (!el) return;
				const ro = new ResizeObserver(() => {
					const h = el.offsetHeight;
					if (h > 0) setHeldH(h);
				});
				ro.observe(el);
				return () => ro.disconnect();
			}, [revealed, recycled]);
			(0, react.useEffect)(() => {
				if (!revealed) return;
				const el = anchorRef.current;
				if (!el) return;
				const io = new IntersectionObserver((entries) => {
					for (const e of entries) setRecycled(!e.isIntersecting);
				}, { rootMargin: RECYCLE_ROOT_MARGIN });
				io.observe(el);
				return () => io.disconnect();
			}, [revealed]);
			(0, react.useEffect)(() => {
				if (!revealed || instant || enterDone) return;
				const timer = window.setTimeout(() => setEnterDone(true), 300 + group.items.length * REVEAL_STAGGER_MS);
				return () => window.clearTimeout(timer);
			}, [
				revealed,
				instant,
				enterDone,
				group.items.length
			]);
			const pending = !revealed;
			const content = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(BatchTitle, {
				ambient: group.ambient,
				title: group.label,
				time: group.time
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
				className: lore_module_css_default.feedList,
				children: group.items.map((item, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FeedCard, {
					item,
					index: i,
					veiled,
					editing,
					t,
					now,
					actions,
					read: readOf(item),
					wsName: item.cwd ? wsTitle(item.cwd) : void 0,
					onSeen: markSeen,
					onDismiss: (id) => act(id, null, () => api.dismiss(id)),
					onDelete: (id) => act(id, null, () => api.deleteItem(id)),
					onFeedback: (id, signal) => act(id, signal === "not_interested" ? null : { feedback: signal }, () => api.feedback(id, signal)),
					onPin: (id, pinned) => act(id, { pinned }, () => api.setPin(id, pinned))
				}, item.id))
			})] });
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("section", {
				ref: (el) => {
					anchorRef.current = el;
					registerAnchor(group.key, el);
				},
				className: lore_module_css_default.feedGroup,
				"data-batch-id": group.key,
				"data-batch-kind": group.kind,
				"data-batch-state": pending ? "pending" : recycled ? "recycled" : "active",
				"data-batch-enter": pending ? void 0 : instant ? "instant" : enterDone ? "done" : "anim",
				style: pending || recycled ? { height: heldH } : void 0,
				"aria-busy": veiled || void 0,
				children: recycled ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					ref: (el) => {
						contentRef.current = el;
						if (el) el.inert = pending;
					},
					className: pending ? lore_module_css_default.batchPark : void 0,
					"aria-hidden": pending || void 0,
					children: content
				})
			});
		}
		function FeedTab({ t, summary, onChanged, onPatchItem, actions, renderSlot, refreshing }) {
			const [draft, setDraft] = (0, react.useState)("");
			const [posting, setPosting] = (0, react.useState)(false);
			/** 批次状态机：key 进集合 = 已 reveal（单向）；forceReveal 的同时记 instant（不播入场动画）。 */
			const [revealed, setRevealed] = (0, react.useState)(() => /* @__PURE__ */ new Set());
			const instantReveal = (0, react.useRef)(/* @__PURE__ */ new Set());
			const [seenIds, setSeenIds] = (0, react.useState)(/* @__PURE__ */ new Set());
			const [watches, setWatches] = (0, react.useState)([]);
			/** 卡片编辑模式（Today wiggle）：纱层+角删+调整 CTA，与「自定义」槽位面板分开。 */
			const [editing, setEditing] = (0, react.useState)(false);
			/** 「自定义」偏好槽位面板（lore.page.customize 注入），官方同款模态。 */
			const [customizing, setCustomizing] = (0, react.useState)(false);
			/** 模态开着时 Esc 关闭。 */
			(0, react.useEffect)(() => {
				if (!customizing) return;
				const onKey = (e) => {
					if (e.key === "Escape") setCustomizing(false);
				};
				window.addEventListener("keydown", onKey);
				return () => window.removeEventListener("keydown", onKey);
			}, [customizing]);
			/** null=日历连接器没装（路由 404）——日程进展卡整条隐藏。 */
			const [events, setEvents] = (0, react.useState)(null);
			/** null=mino-brief 没装——候简报行整条隐藏。 */
			const [briefSlots, setBriefSlots] = (0, react.useState)(null);
			/** 连接面：各字段独立缺席（mcp=null 无服务器块、skills=null 不显示计数）；workspaces 只作 cwd→名译表。 */
			const [connections, setConnections] = (0, react.useState)(null);
			/** getLatestBriefPending 对应物：CTA 点到新简报落地（或超时）期间。 */
			const [briefFetching, setBriefFetching] = (0, react.useState)(false);
			const [hintDismissed, setHintDismissed] = (0, react.useState)(() => {
				try {
					return localStorage.getItem("mino-lore.widgetHint.dismissed") === "1";
				} catch {
					return false;
				}
			});
			/** 批次锚（始终在场的 section：占位锚或内容锚）——已读 IO、胶囊位置 IO 都挂它。 */
			const batchRefs = (0, react.useRef)(/* @__PURE__ */ new Map());
			/** 批次相对视口位置：未读胶囊按「视口上方未读批次数」计数。 */
			const [posMap, setPosMap] = (0, react.useState)(/* @__PURE__ */ new Map());
			const now = useNow();
			/** 静默已读：本地记 seenIds 即时消点，后台标读不拉全量刷新。 */
			const markSeen = (id) => {
				setSeenIds((prev) => {
					if (prev.has(id)) return prev;
					const next = new Set(prev);
					next.add(id);
					return next;
				});
				api.markRead(id).catch(() => {});
			};
			const readOf = (item) => !!item.read || seenIds.has(item.id);
			(0, react.useEffect)(() => {
				api.watches().then((r) => setWatches(r.watches)).catch(() => {});
				api.calendarDay(dayKey(/* @__PURE__ */ new Date())).then((r) => setEvents(r.events)).catch(() => setEvents(null));
				api.briefPrefs().then((r) => setBriefSlots(r.slots)).catch(() => setBriefSlots(null));
				api.connections().then((r) => setConnections({
					mcp: r.mcp,
					workspaces: r.workspaces,
					skills: r.skills
				})).catch(() => setConnections(null));
			}, [summary]);
			/** cwd（canonical path）→ 工作区显示名；无表/查不到时 undefined → 卡片不显示。 */
			const wsTitle = (0, react.useMemo)(() => {
				const m = new Map((connections?.workspaces ?? []).map((w) => [w.path, w.title]));
				return (cwd) => m.get(cwd);
			}, [connections]);
			/** 取稿等待态：新简报卡落地（对应 kind 出现在今日 items）或 120s 超时后清掉。 */
			(0, react.useEffect)(() => {
				if (!briefFetching) return;
				const today = dayKey(/* @__PURE__ */ new Date());
				if (summary?.items.some((i) => i.batchKind && Object.values(BRIEF_KIND).includes(i.batchKind) && dayKey(new Date(i.at)) === today)) {
					setBriefFetching(false);
					return;
				}
				const timer = setTimeout(() => setBriefFetching(false), 12e4);
				return () => clearTimeout(timer);
			}, [briefFetching, summary]);
			const { blocks, batchList, batchKeys, windowed } = (0, react.useMemo)(() => {
				if (!summary) return {
					blocks: [],
					batchList: [],
					batchKeys: /* @__PURE__ */ new Set(),
					windowed: false
				};
				const cutoff = Date.now() - WINDOW_DAYS * 864e5;
				const items = summary.items.filter((i) => new Date(i.at).getTime() >= cutoff);
				const dayMap = /* @__PURE__ */ new Map();
				const groupMap = /* @__PURE__ */ new Map();
				for (const item of items) {
					const day = dayKey(new Date(item.at));
					const batch = batchOf(item.at);
					const gkey = item.batchId || item.batchKind ? `批|${item.batchKind ?? ""}|${item.batchId ?? ""}` : batch;
					const kindTitle = item.batchKind ? KIND_TITLE[item.batchKind] : void 0;
					const label = item.batchKind ? kindTitle ? t(kindTitle) : item.batchKind : item.batchId ?? t(`feed.group.${batch}`);
					const ambient = item.batchKind ? KIND_AMBIENT[item.batchKind] : void 0;
					let groups = groupMap.get(day);
					if (!groups) {
						groups = /* @__PURE__ */ new Map();
						groupMap.set(day, groups);
					}
					const g = groups.get(gkey) ?? {
						key: gkey,
						label,
						kind: item.batchKind,
						ambient,
						items: []
					};
					g.items.push(item);
					const at = hhmm(item.at);
					if (!g.time || at > g.time) g.time = at;
					groups.set(gkey, g);
				}
				for (const [day, groups] of groupMap) {
					const d = /* @__PURE__ */ new Date(`${day}T00:00:00`);
					const weekday = t(`date.weekday.${[
						"sun",
						"mon",
						"tue",
						"wed",
						"thu",
						"fri",
						"sat"
					][d.getDay()]}`);
					const list = [...groups.values()];
					list.sort((a, b) => Number(!!b.ambient) - Number(!!a.ambient) || (b.time ?? "").localeCompare(a.time ?? ""));
					dayMap.set(day, {
						day,
						label: t("date.dayHeader", {
							month: d.getMonth() + 1,
							day: d.getDate(),
							weekday
						}),
						groups: list
					});
				}
				const sortedDays = [...dayMap.values()].sort((a, b) => b.day.localeCompare(a.day));
				const pinnedItems = [];
				for (const day of sortedDays) day.groups = day.groups.filter((g) => {
					pinnedItems.push(...g.items.filter((i) => i.pinned));
					g.items = g.items.filter((i) => !i.pinned);
					return g.items.length > 0;
				});
				const blocks = [];
				const batchList = [];
				if (pinnedItems.length) {
					pinnedItems.sort((a, b) => String(b.at).localeCompare(String(a.at)));
					const pg = {
						key: "置顶",
						label: t("feed.group.pinned"),
						items: pinnedItems,
						time: hhmm(pinnedItems[0].at)
					};
					blocks.push({
						type: "batch",
						key: pg.key,
						group: pg
					});
					batchList.push(pg);
				}
				for (const day of sortedDays) {
					if (!day.groups.length) continue;
					blocks.push({
						type: "day",
						key: `day|${day.day}`,
						label: day.label
					});
					for (const g of day.groups) {
						blocks.push({
							type: "batch",
							key: g.key,
							group: g
						});
						batchList.push(g);
					}
				}
				return {
					blocks,
					batchList,
					batchKeys: new Set(batchList.map((g) => g.key)),
					windowed: items.length < summary.items.length
				};
			}, [summary, t]);
			/** 批次锚注册：BatchSection 的 section（占位锚/内容锚同一元素）。 */
			const registerAnchor = (0, react.useCallback)((key, el) => {
				if (el) batchRefs.current.set(key, el);
				else batchRefs.current.delete(key);
			}, []);
			/** 批次 reveal：instant=true 为深链/胶囊直出（原子挂载、跳过入场动画）。 */
			const revealBatch = (0, react.useCallback)((key, instant) => {
				if (instant) instantReveal.current.add(key);
				setRevealed((prev) => prev.has(key) ? prev : new Set(prev).add(key));
			}, []);
			const onNearReveal = (0, react.useCallback)((key) => revealBatch(key, false), [revealBatch]);
			/** scrollToSection 的批次激活器（deepdive §4 revealBatch）：目标存在但停泊 → 原子 reveal。 */
			const batchKeysRef = (0, react.useRef)(batchKeys);
			batchKeysRef.current = batchKeys;
			(0, react.useEffect)(() => registerBatchActivator((batchId) => {
				if (!batchKeysRef.current.has(batchId)) return false;
				revealBatch(batchId, true);
				return true;
			}), [revealBatch]);
			/**
			* 深链入口（deepdive §4 网页兜底）：?batchId= / ?cardId=。
			* batchId 参数先按组 key 直配、再按卡的真实 batchId 解析；cardId 按卡 id 解析。
			* 宿主桥 todayPage.scrollToSection CustomEvent 协议插件侧尚无入口——待宿主协议。
			*/
			const deepLinked = (0, react.useRef)(false);
			(0, react.useEffect)(() => {
				if (deepLinked.current || !summary) return;
				deepLinked.current = true;
				const q = new URLSearchParams(window.location.search);
				const rawBatch = q.get("batchId");
				const cardId = q.get("cardId");
				if (!rawBatch && !cardId) return;
				const g = batchList.find((g) => g.key === rawBatch || (rawBatch ? g.items.some((i) => i.batchId === rawBatch) : false) || (cardId ? g.items.some((i) => i.id === cardId) : false));
				if (g || rawBatch) scrollToSection({ batchId: g?.key ?? rawBatch ?? "" }, "auto");
			}, [summary, batchList]);
			/**
			* 批次级已读（Today scroll-spy 复刻，today-feed-deepdive §2）：粒度=批次不是单卡；
			* 批次容器在扣除顶部 ~100px 浮层后的视口区露出 ≥10% 高度或 ≥100px 即整批算看过。
			* IO 阈值按每批实测高度算 [0, min(0.1, 100/h)]；ResizeObserver 盯高度变化重绑重测。
			* 只盯已进布局流的批次（data-batch-state="active"）——停泊/回收不参与判读。
			*/
			(0, react.useEffect)(() => {
				const disposers = [];
				for (const g of batchList) {
					if (!g.items.some((i) => !readOf(i))) continue;
					const el = batchRefs.current.get(g.key);
					if (!el || el.dataset.batchState !== "active") continue;
					let io = null;
					let done = false;
					const ro = new ResizeObserver(() => {
						if (!done) bind();
					});
					const bind = () => {
						io?.disconnect();
						const h = el.getBoundingClientRect().height;
						if (h <= 0) return;
						const thr = Math.min(.1, 100 / h);
						io = new IntersectionObserver((entries) => {
							if (done) return;
							if (entries.some((e) => e.intersectionRatio >= thr)) {
								done = true;
								for (const i of g.items) if (!readOf(i)) markSeen(i.id);
								io?.disconnect();
								ro.disconnect();
							}
						}, {
							rootMargin: "-100px 0px 0px 0px",
							threshold: [0, thr]
						});
						io.observe(el);
					};
					bind();
					ro.observe(el);
					disposers.push(() => {
						done = true;
						io?.disconnect();
						ro.disconnect();
					});
				}
				return () => {
					for (const d of disposers) d();
				};
			}, [
				batchList,
				summary,
				seenIds,
				revealed
			]);
			/**
			* 批次相对视口位置（above/in/below）——未读胶囊计数 = 视口上方的未读批次数
			* （不是卡片数、不是总未读）。上方判定用 IO 条目的几何：非相交且 bottom 在
			* 观察带上缘（-72px 顶偏，对齐胶囊 72px scrollMargin）之上。
			*/
			(0, react.useEffect)(() => {
				const io = new IntersectionObserver((entries) => {
					setPosMap((prev) => {
						let changed = false;
						const next = new Map(prev);
						for (const e of entries) {
							const k = e.target.dataset.batchId;
							if (!k) continue;
							const top = e.rootBounds?.top ?? 0;
							const pos = e.isIntersecting ? "in" : e.boundingClientRect.bottom < top ? "above" : "below";
							if (next.get(k) !== pos) {
								next.set(k, pos);
								changed = true;
							}
						}
						return changed ? next : prev;
					});
				}, { rootMargin: "-72px 0px 0px 0px" });
				for (const el of batchRefs.current.values()) io.observe(el);
				return () => io.disconnect();
			}, [blocks]);
			/** 视口上方的未读批次（文档序）；胶囊点击滚到离视口最近的那个。 */
			const aboveUnread = batchList.filter((g) => posMap.get(g.key) === "above" && g.items.some((i) => !readOf(i)));
			const nearestUnread = aboveUnread.length > 0 ? aboveUnread[aboveUnread.length - 1] : void 0;
			const submit = async () => {
				const title = draft.trim();
				if (!title || posting) return;
				setPosting(true);
				try {
					await api.postItem(title);
					setDraft("");
					onChanged();
				} catch {} finally {
					setPosting(false);
				}
			};
			/** 卡片操作先乐观落本地、再后台回源（Today 即时性同款）；失败靠下一次回源修正。 */
			const act = (id, patch, call) => {
				onPatchItem(id, patch);
				call().finally(onChanged);
			};
			if (!summary) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Loading, { label: t("loading.aria") });
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
				events !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CardBoundary, {
					t,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EventsCard, {
						events,
						t,
						now,
						actions
					})
				}) : null,
				connections && (connections.mcp !== null || connections.skills !== null) ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CardBoundary, {
					t,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConnectionsCard, {
						servers: connections.mcp,
						skills: connections.skills,
						t
					})
				}) : null,
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("h2", {
					className: lore_module_css_default.sectionTitle,
					id: "lore-schedule",
					children: [t("section.routines"), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						className: lore_module_css_default.linkButton,
						onClick: actions.openSchedules,
						children: [t("section.scheduleAll"), " →"]
					})]
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ScheduleList, {
					cards: summary.schedules,
					t,
					onChanged,
					limit: 3,
					actions
				}),
				briefSlots !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CardBoundary, {
					t,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LatestBrief, {
						t,
						slots: briefSlots,
						items: summary.items,
						creating: briefFetching,
						onFetch: () => {
							setBriefFetching(true);
							actions.sendPrompt("mino-brief", t("brief.fetchPrompt")).then((ok) => {
								if (!ok) setBriefFetching(false);
							});
						}
					})
				}) : null,
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(CardBoundary, {
					t,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WidgetSection, {
						t,
						watches,
						schedules: summary.schedules,
						actions,
						hintDismissed,
						onDismissHint: () => {
							setHintDismissed(true);
							try {
								localStorage.setItem("mino-lore.widgetHint.dismissed", "1");
							} catch {}
						},
						onChanged: () => {
							api.watches().then((r) => setWatches(r.watches)).catch(() => {});
						}
					})
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: lore_module_css_default.sectionRow,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("h2", {
						className: lore_module_css_default.sectionTitle,
						id: "lore-feed",
						children: [t("section.feed"), summary.items.some((i) => !readOf(i)) ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: lore_module_css_default.linkButton,
							onClick: () => {
								setSeenIds((prev) => /* @__PURE__ */ new Set([...prev, ...summary.items.map((i) => i.id)]));
								api.markRead().then(onChanged).catch(() => {});
							},
							children: t("feed.readAll")
						}) : null]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: lore_module_css_default.quickAdd,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							className: lore_module_css_default.quickInput,
							value: draft,
							placeholder: t("feed.addPlaceholder"),
							"aria-label": t("feed.addPlaceholder"),
							onChange: (e) => setDraft(e.target.value),
							onKeyDown: (e) => {
								if (e.key === "Enter" && !e.nativeEvent.isComposing) submit();
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: lore_module_css_default.quickButton,
							disabled: !draft.trim() || posting,
							onClick: () => void submit(),
							children: posting ? t("feed.posting") : t("feed.add")
						})]
					})]
				}),
				nearestUnread && !editing ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: lore_module_css_default.unreadPill,
					"aria-live": "polite",
					onClick: () => {
						for (const g of aboveUnread) for (const i of g.items) if (!readOf(i)) markSeen(i.id);
						scrollToSection({ batchId: nearestUnread.key });
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: lore_module_css_default.unreadPillIcon,
						children: "↑"
					}), aboveUnread.length > 1 ? t("feed.newBatches", { count: aboveUnread.length }) : t("feed.newBatchOf", { label: nearestUnread.label })]
				}) : null,
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: lore_module_css_default.customizeRow,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: lore_module_css_default.miniButton,
						"data-active": editing || void 0,
						onClick: () => setEditing((v) => !v),
						children: editing ? t("customize.done") : t("feed.editMode")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: lore_module_css_default.miniButton,
						"data-active": customizing || void 0,
						onClick: () => setCustomizing((v) => !v),
						children: t("customize.edit")
					})]
				}),
				customizing ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: lore_module_css_default.modalScrim,
					onClick: () => setCustomizing(false),
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: lore_module_css_default.modalCard,
						role: "dialog",
						"aria-modal": "true",
						"aria-label": t("customize.edit"),
						onClick: (e) => e.stopPropagation(),
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: lore_module_css_default.modalClose,
							"aria-label": t("feed.cancel"),
							onClick: () => setCustomizing(false),
							children: "✕"
						}), renderSlot?.("lore.page.customize", {}, { fallback: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: lore_module_css_default.emptyPanel,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: lore_module_css_default.emptyText,
								children: t("customize.empty")
							})
						}) }) ?? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: lore_module_css_default.emptyPanel,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: lore_module_css_default.emptyText,
								children: t("customize.empty")
							})
						})]
					})
				}) : null,
				summary.items.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: lore_module_css_default.emptyPanel,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: lore_module_css_default.emptyPreview,
							"aria-hidden": "true",
							children: [
								{
									shift: "-164px",
									tilt: "-8deg",
									w: [
										"sm",
										"md",
										"lg"
									]
								},
								{
									shift: "0px",
									tilt: "0deg",
									w: [
										"md",
										"lg",
										"sm"
									]
								},
								{
									shift: "164px",
									tilt: "7deg",
									w: [
										"lg",
										"sm",
										"md"
									]
								}
							].map((m, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: lore_module_css_default.emptyMini,
								style: {
									["--shift"]: m.shift,
									["--tilt"]: m.tilt
								},
								children: m.w.map((w, j) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.emptyMiniBar,
									"data-w": w
								}, j))
							}, i))
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: lore_module_css_default.emptyTitle,
							children: t("feed.empty.title")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: lore_module_css_default.emptyText,
							children: t("feed.empty.body")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: lore_module_css_default.latestBriefCta,
							onClick: () => void actions.newChat(),
							children: t("hero.chat")
						})
					]
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: lore_module_css_default.feedBlocks,
					"data-editing": editing || void 0,
					children: blocks.map((block) => block.type === "day" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
						className: lore_module_css_default.dayHead,
						children: block.label
					}, block.key) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BatchSection, {
						group: block.group,
						revealed: revealed.has(block.group.key),
						instant: instantReveal.current.has(block.group.key),
						veiled: !!refreshing,
						editing,
						t,
						now,
						actions,
						readOf,
						markSeen,
						act,
						onNearReveal,
						registerAnchor,
						wsTitle
					}, block.key))
				}),
				summary.items.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: lore_module_css_default.feedEnd,
					children: t(windowed ? "feed.window" : "feed.end")
				}) : null
			] });
		}
		// src/client/MemoryTab.tsx
		/**
		* 「记忆」视图（薄壳）：记忆系统由 dsh-mnemon 全权管理——文档、记忆空间、
		* 运行时记忆的读写都在它的 Memory System 面板里，本页只做入口深链 + 它没有的
		* 录音笔记卡 + 会话入口。跳转走 mnemon 公开的 `mnemon:anchor` window 事件，
		* 不 import、不读存储；mnemon 不在时点击自然无效。
		*/
		/** 打开 mnemon Memory System 的公开锚事件（它自己的 turn-tail 深链同一机制）。 */
		function openMnemon(page) {
			window.dispatchEvent(new CustomEvent("mnemon:anchor", { detail: page ? { page } : {} }));
		}
		function MemoryTab({ t, actions, onShowVoice }) {
			/** 语音笔记数（null=voice-notes 插件不在，卡片整条隐藏）。 */
			const [voiceCount, setVoiceCount] = (0, react.useState)(null);
			(0, react.useEffect)(() => {
				api.voiceNotes().then((r) => setVoiceCount((r.notes || []).length)).catch(() => setVoiceCount(null));
			}, []);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: lore_module_css_default.pageTitleRow,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
						className: lore_module_css_default.pageTitle,
						children: t("tab.memory")
					}), actions?.newChat ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: lore_module_css_default.plusButton,
						"aria-label": t("hero.chat"),
						title: t("hero.chat"),
						onClick: () => void actions.newChat(),
						children: "◌"
					}) : null]
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
					className: lore_module_css_default.aboutCard,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: lore_module_css_default.aboutCrown,
							children: "🧠"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
							className: lore_module_css_default.aboutTitle,
							children: t("memory.system")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: lore_module_css_default.aboutProse,
							children: t("memory.system.hint")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: lore_module_css_default.miniButton,
							onClick: () => openMnemon("memory-system"),
							children: t("memory.system.open")
						})
					]
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: lore_module_css_default.catGrid,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: lore_module_css_default.catCard,
							onClick: () => openMnemon("documents"),
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.catIcon,
									"data-tone": "violet",
									children: "📄"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.catName,
									children: t("memory.documents")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.catCount,
									children: t("memory.systemEntry")
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: lore_module_css_default.catCard,
							onClick: () => openMnemon("memory-spaces"),
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.catIcon,
									"data-tone": "amber",
									children: "🗂"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.catName,
									children: t("memory.spaces")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.catCount,
									children: t("memory.systemEntry")
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: lore_module_css_default.catCard,
							onClick: () => openMnemon("runtime-memory"),
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.catIcon,
									"data-tone": "green",
									children: "⚡"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.catName,
									children: t("memory.runtime")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.catCount,
									children: t("memory.systemEntry")
								})
							]
						}),
						voiceCount !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: lore_module_css_default.catCard,
							onClick: () => onShowVoice?.(),
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.catIcon,
									"data-tone": "blue",
									children: "🎙"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.catName,
									children: t("memory.voiceNotes")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.catCount,
									children: t("memory.catCount2", { count: voiceCount })
								})
							]
						}) : null
					]
				})
			] });
		}
		// src/client/TasksTab.tsx
		/**
		* 「任务」视图：分段开关「任务 | 定时任务」（对齐 Today 的任务页骨架）——
		* 任务段 = 为你推荐（推荐卡把 prompt 发给米洛/开新会话）+ 活跃会话后台 job 分组；
		* 定时任务段 = 定时版推荐 + 自有 schedule 列表（可暂停/恢复）。
		*/
		/** 推荐卡的图标：按序号轮转一组彩色字形（图标不是文案，不进 locales）。 */
		const RECO_ICONS = [
			"☰",
			"✉",
			"⌕",
			"◫",
			"☂",
			"✦",
			"↻",
			"⏱"
		];
		const RECO_TONES = [
			"blue",
			"violet",
			"green",
			"amber",
			"red",
			"pink"
		];
		/** 每段的推荐条数；文案全部走 locales 的 tasks.reco.{seg}.{i}.*。 */
		const RECO_COUNT = 6;
		function RecoList({ seg, t, actions }) {
			const [sent, setSent] = (0, react.useState)(null);
			const [busy, setBusy] = (0, react.useState)(false);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
				className: lore_module_css_default.recoTitle,
				children: t("tasks.reco.title")
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
				className: lore_module_css_default.recoList,
				children: Array.from({ length: RECO_COUNT }, (_, i) => {
					const title = t(`tasks.reco.${seg}.${i}.title`);
					if (!title || title === `tasks.reco.${seg}.${i}.title`) return null;
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
						className: lore_module_css_default.recoCard,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.recoIcon,
								"data-tone": RECO_TONES[i % RECO_TONES.length],
								children: RECO_ICONS[i % RECO_ICONS.length]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: lore_module_css_default.recoText,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.recoName,
									children: title
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: lore_module_css_default.recoDesc,
									children: t(`tasks.reco.${seg}.${i}.desc`)
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: lore_module_css_default.recoAdd,
								"aria-label": title,
								disabled: busy || sent === i,
								onClick: () => {
									setBusy(true);
									actions.sendPrompt(void 0, t(`tasks.reco.${seg}.${i}.prompt`)).then((ok) => {
										if (ok) setSent(i);
									}).finally(() => setBusy(false));
								},
								children: sent === i ? "✓" : "+"
							})
						]
					}, i);
				})
			})] });
		}
		function JobCard({ row, t, now, actions }) {
			const { job } = row;
			const [busy, setBusy] = (0, react.useState)(false);
			const running = job.status === "running" || job.status === "stopping";
			const end = job.finishedAt ?? now;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
				className: lore_module_css_default.jobCard,
				"data-status": job.status,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: lore_module_css_default.jobHead,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.jobStatus,
								"data-status": job.status
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.jobLabel,
								children: job.label || job.kind
							}),
							job.progress ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.chip,
								"data-tone": "run",
								children: t("tasks.progress", { progress: job.progress })
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.jobTime,
								children: running ? t("tasks.duration", { duration: durationText(end - job.startedAt) }) : ""
							})
						]
					}),
					job.detail ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: lore_module_css_default.jobDetail,
						children: job.detail
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: lore_module_css_default.jobFoot,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: lore_module_css_default.miniButton,
							onClick: () => actions.openSession(row.sessionId),
							children: row.sessionTitle || t("tasks.openSession")
						}), running ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: lore_module_css_default.miniButton,
							disabled: busy,
							onClick: () => {
								setBusy(true);
								actions.killJob(row.sessionId, job.id).finally(() => setBusy(false));
							},
							children: t("tasks.kill")
						}) : null]
					})
				]
			});
		}
		function JobGroup({ title, rows, t, now, actions }) {
			if (rows.length === 0) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: lore_module_css_default.feedGroup,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
					className: lore_module_css_default.feedGroupHead,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: lore_module_css_default.feedGroupKind,
							children: title
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: lore_module_css_default.feedGroupDivider,
							children: "·"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: lore_module_css_default.feedGroupCount,
							children: t("memory.count", { count: rows.length })
						})
					]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
					className: lore_module_css_default.jobList,
					children: rows.map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(JobCard, {
						row,
						t,
						now,
						actions
					}, `${row.sessionId}:${row.job.id}`))
				})]
			});
		}
		/** 订了哪些会话的 job 流：正在跑的全部 + 最近活跃的 5 个。 */
		const MAX_WATCHED_SESSIONS = 8;
		function TasksTab({ t, actions, sessions, useJobs, now, summary, onChanged }) {
			const [seg, setSeg] = (0, react.useState)("task");
			const jobsState = useJobs?.((s) => s) ?? { rows: {} };
			/** 分段页签指示片（Today E-01 复刻）：量激活钮的 offsetLeft/offsetWidth 驱动
			*  segPill 位移；ResizeObserver 复测（窗口/字号变则重排）。 */
			const segWrapRef = (0, react.useRef)(null);
			const segBtnRefs = {
				task: (0, react.useRef)(null),
				schedule: (0, react.useRef)(null)
			};
			const [pill, setPill] = (0, react.useState)(null);
			const measurePill = (0, react.useCallback)(() => {
				const el = segBtnRefs[seg].current;
				if (el) setPill({
					x: el.offsetLeft,
					w: el.offsetWidth
				});
			}, [seg]);
			(0, react.useEffect)(() => {
				measurePill();
				const ro = new ResizeObserver(measurePill);
				for (const r of Object.values(segBtnRefs)) if (r.current) ro.observe(r.current);
				if (segWrapRef.current) ro.observe(segWrapRef.current);
				return () => ro.disconnect();
			}, [measurePill]);
			/** 订阅范围：running 会话优先，剩下按最近活跃补齐。 */
			const watchIds = (0, react.useMemo)(() => {
				const rows = sessions.ids.map((id) => sessions.byId[id]).filter((r) => Boolean(r));
				const running = rows.filter((r) => r.running).map((r) => r.id);
				const recent = rows.filter((r) => !r.running).sort((a, b) => b.updatedAt - a.updatedAt).map((r) => r.id);
				return [...running, ...recent].slice(0, MAX_WATCHED_SESSIONS);
			}, [sessions]);
			const heldRef = (0, react.useRef)(/* @__PURE__ */ new Map());
			(0, react.useEffect)(() => {
				const held = heldRef.current;
				const wanted = new Set(watchIds);
				for (const id of wanted) if (!held.has(id)) held.set(id, actions.watchJobs(id));
				for (const [id, release] of held) if (!wanted.has(id)) {
					release();
					held.delete(id);
				}
			}, [watchIds, actions]);
			(0, react.useEffect)(() => () => {
				for (const [, release] of heldRef.current) release();
				heldRef.current.clear();
			}, []);
			const { running, done, failed } = (0, react.useMemo)(() => {
				const running = [];
				const done = [];
				const failed = [];
				for (const [sessionId, rows] of Object.entries(jobsState.rows)) for (const job of rows) {
					const row = {
						job,
						sessionId,
						sessionTitle: sessions.byId[sessionId]?.displayTitle ?? ""
					};
					if (job.status === "running" || job.status === "stopping") running.push(row);
					else if (job.status === "completed") done.push(row);
					else failed.push(row);
				}
				const byEnd = (a, b) => (b.job.finishedAt ?? b.job.startedAt) - (a.job.finishedAt ?? a.job.startedAt);
				running.sort((a, b) => a.job.startedAt - b.job.startedAt);
				done.sort(byEnd);
				failed.sort(byEnd);
				return {
					running,
					done,
					failed
				};
			}, [jobsState, sessions]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: lore_module_css_default.pageTitleRow,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
						className: lore_module_css_default.pageTitle,
						children: t("tab.tasks")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: lore_module_css_default.createButton,
						onClick: () => {
							if (seg === "task") actions.newChat();
							else actions.openSchedules();
						},
						children: seg === "task" ? t("tasks.create") : t("tasks.createSchedule")
					})]
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: lore_module_css_default.segmented,
					role: "tablist",
					ref: segWrapRef,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: lore_module_css_default.segPill,
							"aria-hidden": "true",
							style: pill ? {
								transform: `translateX(${pill.x}px)`,
								width: pill.w
							} : { opacity: 0 }
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "tab",
							className: lore_module_css_default.seg,
							"data-active": seg === "task",
							ref: segBtnRefs.task,
							onClick: () => setSeg("task"),
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.segIcon,
								children: "☰"
							}), t("tasks.seg.task")]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "tab",
							className: lore_module_css_default.seg,
							"data-active": seg === "schedule",
							ref: segBtnRefs.schedule,
							onClick: () => setSeg("schedule"),
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.segIcon,
								children: "◷"
							}), t("tasks.seg.schedule")]
						})
					]
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(RecoList, {
					seg,
					t,
					actions
				}),
				seg === "task" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: lore_module_css_default.sectionHint,
						children: t("tasks.note")
					}),
					running.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: lore_module_css_default.sectionHint,
						children: t("tasks.empty.running")
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(JobGroup, {
						title: t("tasks.running"),
						rows: running,
						t,
						now,
						actions
					}),
					done.length === 0 && failed.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: lore_module_css_default.sectionHint,
						children: t("tasks.empty.done")
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(JobGroup, {
						title: t("tasks.done"),
						rows: done,
						t,
						now,
						actions
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(JobGroup, {
						title: t("tasks.failed"),
						rows: failed,
						t,
						now,
						actions
					})] })
				] }) : summary ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ScheduleList, {
					cards: summary.schedules,
					t,
					onChanged,
					actions
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Loading, {
					label: t("loading.aria"),
					rows: 4
				})
			] });
		}
		// src/client/LorePage.tsx
		/**
		* 「小本本」主页面：晨曦渐变 hero（问候 + 正在处理 + 陪伴统计 + 和米洛聊聊）
		* 下面挂五个视图 —— 今日 / 任务 / 记忆 / 日记 / 语音。
		* 数据：自有路由 /mino-lore/api/* + 兄弟插件公开路由（voice-notes/calendar/brief）
		* + 官方缝（sessions.list / jobs.state / uiWorkspace / schedule）。
		*/
		const EMPTY_SESSIONS = {
			ids: [],
			byId: {}
		};
		function greetingKey(hour) {
			if (hour < 5) return "greeting.night";
			if (hour < 9) return "greeting.morning";
			if (hour < 12) return "greeting.forenoon";
			if (hour < 14) return "greeting.noon";
			if (hour < 18) return "greeting.afternoon";
			if (hour < 23) return "greeting.evening";
			return "greeting.night";
		}
		/** 陪伴天数：从最早一条记录算到今天（至少 1）。 */
		function daysSince(iso) {
			if (!iso) return 1;
			const start = new Date(iso.slice(0, 10));
			if (Number.isNaN(start.getTime())) return 1;
			const days = Math.floor((new Date(dayKey(/* @__PURE__ */ new Date())).getTime() - start.getTime()) / 864e5) + 1;
			return Math.max(1, days);
		}
		function LorePage({ t, actions, useSessionList, useJobs, renderSlot }) {
			const [tab, setTab] = (0, react.useState)("feed");
			const [summary, setSummary] = (0, react.useState)(null);
			const [summaryFailed, setSummaryFailed] = (0, react.useState)(false);
			const [loadedAt, setLoadedAt] = (0, react.useState)(null);
			const [refreshing, setRefreshing] = (0, react.useState)(false);
			const now = useNow();
			const loadSummary = (0, react.useCallback)(() => {
				setSummaryFailed(false);
				setRefreshing(true);
				api.summary().then((res) => {
					setSummary(res);
					setLoadedAt(Date.now());
				}).catch(() => setSummaryFailed(true)).finally(() => setRefreshing(false));
			}, []);
			(0, react.useEffect)(() => {
				actions.refreshSessions();
				loadSummary();
			}, [actions, loadSummary]);
			/** 静默后台刷新（Today 信息流"有新的"语义）：60s 轮询 + 回到前台补一刀 + 重连后补一刀。 */
			(0, react.useEffect)(() => {
				const tick = () => {
					if (document.visibilityState === "visible") loadSummary();
				};
				const timer = setInterval(tick, 6e4);
				document.addEventListener("visibilitychange", tick);
				window.addEventListener("mino-lore:refresh", tick);
				return () => {
					clearInterval(timer);
					document.removeEventListener("visibilitychange", tick);
					window.removeEventListener("mino-lore:refresh", tick);
				};
			}, [loadSummary]);
			/** 专注模式开关：写后本地回显，省一次整页刷新。 */
			const toggleFocus = (0, react.useCallback)(() => {
				const next = !(summary?.focus?.on === true);
				api.setFocus(next).then((res) => {
					setSummary((prev) => prev ? {
						...prev,
						focus: {
							on: res.focus.on,
							since: res.focus.since
						}
					} : prev);
					loadSummary();
				}).catch(() => {});
			}, [summary?.focus?.on, loadSummary]);
			/**
			* 乐观更新（卡片操作先落本地再回源）：patch=null 移除该条；
			* stats.feedCount 跟着未划掉卡片数走。
			*/
			const patchItem = (0, react.useCallback)((id, patch) => {
				setSummary((prev) => {
					if (!prev) return prev;
					if (patch === null) return {
						...prev,
						items: prev.items.filter((i) => i.id !== id),
						stats: prev.stats ? {
							...prev.stats,
							feedCount: Math.max(0, prev.stats.feedCount - 1)
						} : prev.stats
					};
					return {
						...prev,
						items: prev.items.map((i) => i.id === id ? {
							...i,
							...patch
						} : i)
					};
				});
			}, []);
			const sessions = useSessionList?.((s) => s) ?? EMPTY_SESSIONS;
			const runningSessions = (0, react.useMemo)(() => sessions.ids.map((id) => sessions.byId[id]).filter((s) => Boolean(s?.running)), [sessions]);
			const runningCount = runningSessions.length;
			const today = /* @__PURE__ */ new Date();
			const dateLine = today.toLocaleDateString(void 0, {
				month: "long",
				day: "numeric",
				weekday: "long"
			});
			const stats = summary?.stats;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: lore_module_css_default.page,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("nav", {
					className: lore_module_css_default.tabs,
					role: "tablist",
					children: [
						"feed",
						"tasks",
						"memory",
						"diary",
						"voice"
					].map((key) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "tab",
						"aria-selected": tab === key,
						className: lore_module_css_default.tab,
						"data-active": tab === key,
						onClick: () => setTab(key),
						children: [t(`tab.${key}`), key === "tasks" && runningCount > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: lore_module_css_default.tabBadge,
							children: runningCount
						}) : null]
					}, key))
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("main", {
					className: lore_module_css_default.body,
					children: [
						tab === "feed" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
							className: lore_module_css_default.hero,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: lore_module_css_default.heroMain,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: lore_module_css_default.heroDate,
											children: dateLine
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h1", {
											className: lore_module_css_default.heroGreeting,
											children: t(greetingKey(today.getHours()))
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: lore_module_css_default.heroStats,
											children: [
												stats ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: lore_module_css_default.statChip,
													children: t("hero.stat.days", { count: daysSince(stats.oldestAt) })
												}) : null,
												stats ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: lore_module_css_default.statChip,
													title: t("section.feed"),
													onClick: () => scrollToSection({ id: "lore-feed" }),
													children: t("hero.stat.feed", { count: stats.feedCount })
												}) : null,
												stats ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: lore_module_css_default.statChip,
													title: t("tab.diary"),
													onClick: () => setTab("diary"),
													children: t("hero.stat.diary", { count: stats.diaryDays })
												}) : null,
												summary ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: lore_module_css_default.statChip,
													title: t("section.routines"),
													onClick: () => scrollToSection({ id: "lore-schedule" }),
													children: t("hero.stat.schedule", { count: summary.schedules.length })
												}) : null
											]
										})
									]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: lore_module_css_default.heroSide,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: lore_module_css_default.updatedAt,
											title: t("focus.hint"),
											"aria-pressed": summary?.focus?.on === true,
											onClick: toggleFocus,
											children: summary?.focus?.on === true ? t("focus.on") : t("focus.off")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: lore_module_css_default.chatButton,
											onClick: () => void actions.newChat(),
											children: t("hero.chat")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: lore_module_css_default.updatedAt,
											title: t("hero.updated", { time: loadedAt ? hhmm(loadedAt) : "—" }),
											"aria-busy": refreshing || void 0,
											onClick: loadSummary,
											children: refreshing ? t("hero.refreshing") : t("hero.updated", { time: loadedAt ? hhmm(loadedAt) : "—" })
										})
									]
								}),
								runningCount > 0 && runningSessions[0] ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									type: "button",
									className: lore_module_css_default.workingBar,
									onClick: () => {
										const s = runningSessions[0];
										if (s) actions.openSession(s.id);
									},
									...edgeGlowHandlers(),
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: lore_module_css_default.edgeLight }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: lore_module_css_default.workingDot }),
										runningCount === 1 ? t("hero.working", { title: runningSessions[0]?.displayTitle ?? "" }) : t("hero.workingMore", {
											title: runningSessions[0]?.displayTitle ?? "",
											count: runningCount
										})
									]
								}) : null
							]
						}) : null,
						summaryFailed && tab === "feed" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: lore_module_css_default.errorBox,
							onClick: loadSummary,
							children: t("error.load")
						}) : null,
						tab === "feed" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FeedTab, {
							t,
							summary,
							onChanged: loadSummary,
							onPatchItem: patchItem,
							actions,
							renderSlot,
							refreshing
						}) : null,
						tab === "tasks" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TasksTab, {
							t,
							actions,
							sessions,
							useJobs,
							now,
							summary,
							onChanged: loadSummary
						}) : null,
						tab === "memory" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MemoryTab, {
							t,
							actions,
							onShowVoice: () => setTab("voice")
						}) : null,
						tab === "diary" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DiaryTab, { t }) : null,
						tab === "voice" ? renderSlot?.("lore.page.voice", {}, { fallback: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: lore_module_css_default.emptyPanel,
							children: t("tab.voiceEmpty")
						}) }) ?? null : null
					]
				})]
			});
		}
		// src/client/LorePostRow.tsx
		function parseArgs(raw) {
			if (!raw) return null;
			try {
				const v = JSON.parse(raw);
				return v && typeof v === "object" ? v : null;
			} catch {
				return null;
			}
		}
		function CardBody({ card }) {
			if (card.type === "list" && Array.isArray(card.items)) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
				className: lore_module_css_default.tvList,
				children: card.items.slice(0, 5).map((it, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: it }, i))
			});
			if (card.type === "metric" && card.value !== void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: lore_module_css_default.tvMetric,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: lore_module_css_default.tvMetricValue,
					children: String(card.value)
				}), card.label ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: lore_module_css_default.tvMetricLabel,
					children: card.label
				}) : null]
			});
			if (card.type === "progress" && typeof card.done === "number" && typeof card.total === "number" && card.total > 0) {
				const pct = Math.min(100, Math.round(card.done / card.total * 100));
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: lore_module_css_default.tvProgress,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: lore_module_css_default.tvProgressBar,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: lore_module_css_default.tvProgressFill,
							style: { width: `${pct}%` }
						})
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: lore_module_css_default.tvProgressText,
						children: [
							card.done,
							"/",
							card.total,
							card.label ? ` · ${card.label}` : ""
						]
					})]
				});
			}
			return null;
		}
		function LorePostRow(props) {
			const { t } = props;
			const args = parseArgs(props.phase === "result" ? props.block.call?.argsRaw : props.block.argsRaw);
			const failed = props.phase === "result" && props.block.isError === true;
			const errorText = failed ? (props.block.content ?? []).map((b) => b.text ?? "").join(" ").trim() : "";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: lore_module_css_default.tvRow,
				"data-error": failed || void 0,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: lore_module_css_default.tvHead,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.tvBadge,
								children: t("tv.badge")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.tvTitle,
								children: args?.title ?? t("tv.untitled")
							}),
							args?.batch ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.tvBatch,
								children: args.batch
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: lore_module_css_default.tvState,
								children: failed ? t("tv.failed") : props.phase === "result" ? t("tv.posted") : t("tv.posting")
							})
						]
					}),
					args?.summary ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: lore_module_css_default.tvSummary,
						children: args.summary
					}) : null,
					Array.isArray(args?.items) && args.items.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: lore_module_css_default.tvList,
						children: args.items.slice(0, 5).map((it, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: it }, i))
					}) : null,
					args?.card ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CardBody, { card: args.card }) : null,
					failed && errorText ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: lore_module_css_default.tvError,
						children: errorText
					}) : null
				]
			});
		}
		// src/client/locales.ts
		/**
		* mino-lore 的文案：注册进 ctx.locale 的 'mino-lore' 命名空间，
		* 组件经 slot inject face 拿到 bind() 出来的 t()。zh 为主语言，en 兜底。
		*/
		const zh = {
			"entry.label": "小本本",
			"tab.feed": "今日",
			"tab.tasks": "任务",
			"tab.memory": "记忆",
			"tab.diary": "日记",
			"tab.voice": "语音",
			"tab.voiceEmpty": "语音笔记插件未安装",
			"greeting.morning": "早",
			"greeting.forenoon": "上午好",
			"greeting.noon": "中午好",
			"greeting.afternoon": "下午好",
			"greeting.evening": "晚上好",
			"greeting.night": "夜深了",
			"hero.working": "正在处理：{title}",
			"hero.workingMore": "正在处理：{title} 等 {count} 件",
			"hero.updated": "更新于 · {time}",
			"hero.refreshing": "正在刷新…",
			"hero.chat": "和米洛聊聊",
			"hero.stat.feed": "{count} 条动态",
			"hero.stat.diary": "{count} 篇日记",
			"hero.stat.days": "陪伴 {count} 天",
			"hero.stat.schedule": "{count} 个定时任务",
			"focus.off": "专注",
			"focus.on": "专注中",
			"focus.hint": "专注模式：开启后主动推送安静下来，等你来找她",
			"section.schedule": "日程进展",
			"section.connections": "连接",
			"conn.source": "MCP 与外部服务",
			"conn.empty": "还没有接入的外部服务",
			"conn.state.connected": "已连接",
			"conn.state.connecting": "连接中",
			"conn.state.reconnecting": "重连中",
			"conn.state.waiting-credentials": "缺凭据",
			"conn.state.waiting-authorization": "待授权",
			"conn.state.failed": "连接失败",
			"conn.state.disabled": "已禁用",
			"conn.state.closed": "已关闭",
			"conn.state.unknown": "未知",
			"conn.tools": "{count} 个工具",
			"conn.skills": "{count} 个技能",
			"events.source": "来自日历连接器",
			"events.join": "加入会议",
			"events.ask": "和米洛聊聊",
			"events.askPrompt": "我今天的日程：{events}。帮我看看有没有需要留意的。",
			"section.scheduleAll": "全部定时任务",
			"schedule.empty": "还没有定时任务 —— 在对话里说「每天早上提醒我…」就能建一个",
			"schedule.status.active": "进行中",
			"schedule.status.paused": "已暂停",
			"schedule.status.ended": "已结束",
			"schedule.running": "正在执行",
			"schedule.nextToday": "今天 {time}",
			"schedule.nextTomorrow": "明天 {time}",
			"schedule.lastRun": "上次 {time}",
			"schedule.pause": "暂停",
			"schedule.resume": "恢复",
			"schedule.daily": "每天 {time}",
			"schedule.weekly": "每周 {time}",
			"schedule.once": "单次",
			"schedule.repeating": "重复",
			"schedule.showMore": "还有 {count} 条",
			"schedule.showLess": "收起",
			"schedule.adjust": "在对话里调整",
			"schedule.adjustPrompt": "帮我调整定时任务「{title}」的执行安排。",
			"section.feed": "动态",
			"feed.empty.title": "今天还没有新动态",
			"feed.empty.body": "让米洛帮你做点什么 —— 做完的事会记在这里。",
			"feed.group.pinned": "置顶",
			"feed.group.morning": "晨间",
			"feed.group.afternoon": "下午",
			"feed.group.evening": "晚间",
			"feed.addPlaceholder": "给自己记一条…",
			"feed.add": "记下",
			"feed.posting": "正在记…",
			"feed.dismiss": "划掉",
			"feed.delete": "删除",
			"feed.pin": "置顶",
			"feed.unpin": "取消置顶",
			"feed.up": "有用",
			"feed.down": "没用",
			"feed.notInterested": "不感兴趣",
			"feed.unread": "未读",
			"feed.readAll": "全部已读",
			"feed.openSession": "打开会话",
			"feed.more": "更多",
			"feed.confirmDelete": "确认删除？",
			"feed.end": "已看完全部内容，晚点再来看看吧",
			"feed.window": "这里只展示最近 14 天的内容",
			"feed.kind.note": "便签",
			"feed.kind.result": "交付",
			"feed.kind.moment": "留意",
			"feed.sent": "已发给米洛",
			"feed.expand": "展开",
			"feed.collapse": "收起",
			"feed.newBatchOf": "新的{label}",
			"feed.newBatches": "{count} 个新批次",
			"feed.updating": "正在获取最新更新…",
			"feed.askAgent": "问问米洛",
			"feed.askPrompt": "请让米洛帮我了解这条更新：{title}",
			"batch.title.morning": "早便条",
			"batch.title.evening": "晚便条",
			"batch.title.diary": "日记",
			"batch.title.healthBrief": "健康报告",
			"batch.title.firstHealth": "首次健康分析报告",
			"batch.title.weeklyHealth": "健康周报",
			"batch.title.welcome": "欢迎",
			"batch.title.featureIntro": "新功能",
			"date.dayHeader": "{month}月{day}日 · {weekday}",
			"date.weekday.sun": "周日",
			"date.weekday.mon": "周一",
			"date.weekday.tue": "周二",
			"date.weekday.wed": "周三",
			"date.weekday.thu": "周四",
			"date.weekday.fri": "周五",
			"date.weekday.sat": "周六",
			"schedule.startingSoon": "即将开始",
			"customize.edit": "自定义",
			"customize.done": "完成",
			"customize.empty": "没有可自定义的内容——装了早晚便条之类的生成方插件后，它们的偏好会出现在这里。",
			"watch.add": "添加组件",
			"watch.addPlaceholder": "想一直盯着点什么？比如追踪一只股票、盯住开销…",
			"watch.addSend": "创建",
			"watch.addPrompt": "帮我创建一个实时组件，长期追踪「{topic}」——用 watch_add 建追踪。",
			"watch.examples": "比如：",
			"watch.example.stock": "追踪一只股票",
			"watch.example.spending": "盯住开销",
			"watch.example.competitor": "关注竞品",
			"watch.hintTitle": "想一直盯着点什么？",
			"watch.hintBody": "在这里创建一个任务——比如追踪一只股票、盯住开销，或者关注竞品……",
			"watch.hintDismiss": "关闭实时组件建议",
			"watch.next": "下次更新 {time}",
			"watch.last": "上次 {time}",
			"watch.updated": "更新于 {time}",
			"watch.asked": "已让米洛去查",
			"watch.refresh": "获取最新更新",
			"watch.refreshPrompt": "现在帮我查一下「{topic}」的最新进展，有值得留意的就投一条卡到小本本。",
			"watch.edit": "编辑组件",
			"watch.editPrompt": "我想修改「{topic}」这个追踪组件，可以帮我更新吗？",
			"watch.delete": "删除组件",
			"watch.deleteConfirm": "确认删除",
			"watch.deleting": "删除中…",
			"feed.adjust": "调整卡片",
			"feed.adjustPlaceholder": "希望这张卡片怎么调整？例如：每天展示，只保留会议名称和时间",
			"feed.adjustTip.1": "更简洁一点",
			"feed.adjustTip.2": "只保留重点",
			"feed.adjustTip.3": "每天都更新",
			"feed.adjustCount": "{count}/{max}",
			"feed.adjustDiscard": "放弃未保存的修改？",
			"feed.adjustKeep": "继续编辑",
			"feed.adjustLeave": "放弃",
			"feed.adjustSaving": "正在保存…",
			"feed.adjustRetry": "重试",
			"feed.editMode": "编辑",
			"feed.editDelete": "删除这张卡片",
			"feed.editDeleteConfirm": "确认删除",
			"feed.adjustSave": "记住",
			"feed.adjustSaved": "已记住，下次生成时生效",
			"feed.cancel": "取消",
			"card.error": "这张卡片出问题了",
			"card.retry": "重试",
			"section.watches": "实时组件",
			"watch.manual": "手动触发",
			"feed.updated.now": "刚刚更新",
			"feed.updated.minutes": "{count} 分钟前更新",
			"feed.updated.today": "今天 {time} 更新",
			"feed.updated.yesterday": "昨天 {time} 更新",
			"feed.updated.date": "{date} 更新",
			"section.routines": "定时任务",
			"events.empty": "今天还没有日程",
			"events.allDay": "全天",
			"events.past": "已过去",
			"events.now": "进行中",
			"events.endsIn": "{count} 分钟后结束",
			"brief.waiting": "你的便条已在这里等候，随时可以查看。",
			"brief.fetch": "获取我的最新便条",
			"brief.fetching": "正在获取你的最新便条…",
			"brief.fetchPrompt": "现在生成我的最新便条，并用 lore_post 投到小本本页（batchKind 用对应的 morning_brief / evening_brief）。",
			"watch.creating": "正在为你生成{topic}…",
			"tasks.create": "+ 创建任务",
			"tasks.createSchedule": "+ 创建定时任务",
			"tasks.seg.task": "任务",
			"tasks.seg.schedule": "定时任务",
			"tasks.reco.title": "为你推荐",
			"tasks.reco.task.0.title": "先看今天的优先清单",
			"tasks.reco.task.0.desc": "先整理一份今天的清单，看看哪些最值得现在做。",
			"tasks.reco.task.0.prompt": "先整理一份今天的清单，看看哪些最值得现在做。",
			"tasks.reco.task.1.title": "邮件今日速览",
			"tasks.reco.task.1.desc": "把新邮件按需要回复、需要行动、等待结果和仅供了解分好。",
			"tasks.reco.task.1.prompt": "把新邮件按需要回复、需要行动、等待结果和仅供了解分好。",
			"tasks.reco.task.2.title": "待回邮件清单",
			"tasks.reco.task.2.desc": "找出已经读过但仍需要回复、确认或补充材料的邮件。",
			"tasks.reco.task.2.prompt": "找出已经读过但仍需要回复、确认或补充材料的邮件。",
			"tasks.reco.task.3.title": "日程冲突检查",
			"tasks.reco.task.3.desc": "提前找出重叠安排、连续会议和来不及赶路的日程。",
			"tasks.reco.task.3.prompt": "提前找出重叠安排、连续会议和来不及赶路的日程。",
			"tasks.reco.task.4.title": "出门前清单",
			"tasks.reco.task.4.desc": "结合日程和地点，提醒我当天需要带什么。",
			"tasks.reco.task.4.prompt": "结合日程和地点，提醒我当天需要带什么。",
			"tasks.reco.task.5.title": "今日活动灵感",
			"tasks.reco.task.5.desc": "找到今天的空档，推荐一个时间和地点都合适的有趣活动。",
			"tasks.reco.task.5.prompt": "找到今天的空档，推荐一个时间和地点都合适的有趣活动。",
			"tasks.reco.schedule.0.title": "每日优先事项简报",
			"tasks.reco.schedule.0.desc": "每天早上从日程、待办和消息里整理最重要的几件事。",
			"tasks.reco.schedule.0.prompt": "建一个定时任务：每天早上从日程、待办和消息里整理最重要的几件事。",
			"tasks.reco.schedule.1.title": "邮件今日速览",
			"tasks.reco.schedule.1.desc": "每天早上把新邮件按需要回复、需要行动、等待结果分类。",
			"tasks.reco.schedule.1.prompt": "建一个定时任务：每天早上把新邮件按需要回复、需要行动、等待结果分类。",
			"tasks.reco.schedule.2.title": "待回复事项检查",
			"tasks.reco.schedule.2.desc": "定时找出邮件和消息里仍需要回复、确认或补材料的对话。",
			"tasks.reco.schedule.2.prompt": "建一个定时任务：定时找出邮件和消息里仍需要回复、确认或补材料的对话。",
			"tasks.reco.schedule.3.title": "今日会议准备",
			"tasks.reco.schedule.3.desc": "每天早上整理当天重要会议的背景、议程和要确认的问题。",
			"tasks.reco.schedule.3.prompt": "建一个定时任务：每天早上整理当天重要会议的背景、议程和要确认的问题。",
			"tasks.reco.schedule.4.title": "每周项目进展汇总",
			"tasks.reco.schedule.4.desc": "每周整理重点项目的进展、风险、阻塞和下一步。",
			"tasks.reco.schedule.4.prompt": "建一个定时任务：每周整理重点项目的进展、风险、阻塞和下一步。",
			"tasks.reco.schedule.5.title": "截止事项提前检查",
			"tasks.reco.schedule.5.desc": "每周发现未来两周的重要截止项，整理材料、依赖和风险。",
			"tasks.reco.schedule.5.prompt": "建一个定时任务：每周发现未来两周的重要截止项，整理材料、依赖和风险。",
			"tasks.running": "进行中",
			"tasks.done": "已完成",
			"tasks.failed": "失败 / 已终止",
			"tasks.empty.running": "现在没有在跑的任务",
			"tasks.empty.done": "今天还没有完成的任务",
			"tasks.progress": "{progress}",
			"tasks.duration": "已执行 {duration}",
			"tasks.kill": "停止",
			"tasks.openSession": "打开会话",
			"tasks.note": "显示最近活跃会话的后台任务",
			"memory.system": "记忆系统",
			"memory.system.hint": "米洛的记忆由记忆系统统一管理——运行时记忆、项目文档、记忆空间都在里面查看和维护。",
			"memory.system.open": "打开记忆系统",
			"memory.systemEntry": "查看",
			"memory.documents": "文档",
			"memory.spaces": "记忆空间",
			"memory.runtime": "运行时记忆",
			"memory.catCount2": "{count} 项",
			"memory.count": "{count} 条",
			"memory.voiceNotes": "录音笔记",
			"diary.empty.title": "还没有日记",
			"diary.empty.body": "做完值得记的事，米洛会写在这里 —— 你也可以在对话里让它「记到今天的日记里」。",
			"diary.entries": "{count} 条",
			"diary.addPlaceholder": "今天值得记下的…",
			"diary.add": "写一条",
			"diary.posting": "正在写…",
			"diary.delete": "删除",
			"diary.confirmDelete": "确认删除",
			"diary.author.agent": "米洛",
			"diary.author.me": "我",
			"diary.today": "今天",
			"diary.back": "返回",
			"rel.now": "刚刚",
			"rel.minutes": "{count} 分钟前",
			"rel.hours": "{count} 小时前",
			"loading.aria": "正在加载…",
			"error.load": "加载失败了，点这里重试",
			"tv.badge": "小本本",
			"tv.untitled": "未命名卡片",
			"tv.posting": "投递中…",
			"tv.posted": "已投递",
			"tv.failed": "投递失败"
		};
		const en = {
			"entry.label": "Lore",
			"tab.feed": "Today",
			"tab.tasks": "Tasks",
			"tab.memory": "Memories",
			"tab.diary": "Diary",
			"tab.voice": "Voice",
			"tab.voiceEmpty": "Voice Notes plugin is not installed",
			"greeting.morning": "Morning",
			"greeting.forenoon": "Good morning",
			"greeting.noon": "Good afternoon",
			"greeting.afternoon": "Good afternoon",
			"greeting.evening": "Good evening",
			"greeting.night": "Up late",
			"hero.working": "Working: {title}",
			"hero.workingMore": "Working: {title} +{count}",
			"hero.updated": "Updated · {time}",
			"hero.refreshing": "Refreshing…",
			"hero.chat": "Chat with Mino",
			"hero.stat.feed": "{count} updates",
			"hero.stat.diary": "{count} diary days",
			"hero.stat.days": "{count} days together",
			"hero.stat.schedule": "{count} routines",
			"focus.off": "Focus",
			"focus.on": "Focusing",
			"focus.hint": "Focus mode: proactive pushes go quiet until you come ask",
			"section.schedule": "Coming up",
			"section.connections": "Connections",
			"conn.source": "MCP & external services",
			"conn.empty": "No external services connected yet",
			"conn.state.connected": "Connected",
			"conn.state.connecting": "Connecting",
			"conn.state.reconnecting": "Reconnecting",
			"conn.state.waiting-credentials": "Needs credentials",
			"conn.state.waiting-authorization": "Needs authorization",
			"conn.state.failed": "Failed",
			"conn.state.disabled": "Disabled",
			"conn.state.closed": "Closed",
			"conn.state.unknown": "Unknown",
			"conn.tools": "{count} tools",
			"conn.skills": "{count} skills",
			"events.source": "From the calendar connector",
			"events.join": "Join",
			"events.ask": "Ask Mino",
			"events.askPrompt": "My schedule today: {events}. Anything worth watching?",
			"section.scheduleAll": "All routines",
			"schedule.empty": "No scheduled tasks yet — say \"remind me every morning…\" in a chat to create one",
			"schedule.status.active": "Active",
			"schedule.status.paused": "Paused",
			"schedule.status.ended": "Ended",
			"schedule.running": "Running",
			"schedule.nextToday": "Today {time}",
			"schedule.nextTomorrow": "Tomorrow {time}",
			"schedule.lastRun": "Last {time}",
			"schedule.pause": "Pause",
			"schedule.resume": "Resume",
			"schedule.daily": "Daily {time}",
			"schedule.weekly": "Weekly {time}",
			"schedule.once": "Once",
			"schedule.repeating": "Repeating",
			"schedule.showMore": "{count} more",
			"schedule.showLess": "Show less",
			"schedule.adjust": "Adjust in chat",
			"schedule.adjustPrompt": "Help me adjust the routine \"{title}\".",
			"section.feed": "Updates",
			"feed.empty.title": "Nothing new yet",
			"feed.empty.body": "Ask Mino to do something — finished work lands here.",
			"feed.group.pinned": "Pinned",
			"feed.group.morning": "Morning",
			"feed.group.afternoon": "Afternoon",
			"feed.group.evening": "Evening",
			"feed.addPlaceholder": "Note to self…",
			"feed.add": "Add",
			"feed.posting": "Adding…",
			"feed.dismiss": "Dismiss",
			"feed.delete": "Delete",
			"feed.pin": "Pin",
			"feed.unpin": "Unpin",
			"feed.up": "Useful",
			"feed.down": "Not useful",
			"feed.notInterested": "Not interested",
			"feed.unread": "Unread",
			"feed.readAll": "Mark all read",
			"feed.openSession": "Open chat",
			"feed.more": "More",
			"feed.confirmDelete": "Delete this card?",
			"feed.end": "All caught up — check back later",
			"feed.window": "Only the last 14 days are shown here",
			"feed.kind.note": "Note",
			"feed.kind.result": "Done",
			"feed.kind.moment": "Heads-up",
			"feed.sent": "Sent to Mino",
			"feed.expand": "Expand",
			"feed.collapse": "Collapse",
			"feed.newBatchOf": "New {label}",
			"feed.newBatches": "{count} new batches",
			"feed.updating": "Getting the latest updates…",
			"feed.askAgent": "Ask Mino",
			"feed.askPrompt": "Please have Mino help me understand this update: {title}",
			"batch.title.morning": "Morning note",
			"batch.title.evening": "Evening note",
			"batch.title.diary": "Diary",
			"batch.title.healthBrief": "Health report",
			"batch.title.firstHealth": "First health report",
			"batch.title.weeklyHealth": "Weekly health report",
			"batch.title.welcome": "Welcome",
			"batch.title.featureIntro": "What's new",
			"date.dayHeader": "{month}/{day} · {weekday}",
			"date.weekday.sun": "Sun",
			"date.weekday.mon": "Mon",
			"date.weekday.tue": "Tue",
			"date.weekday.wed": "Wed",
			"date.weekday.thu": "Thu",
			"date.weekday.fri": "Fri",
			"date.weekday.sat": "Sat",
			"schedule.startingSoon": "Starting soon",
			"customize.edit": "Customize",
			"customize.done": "Done",
			"customize.empty": "Nothing to customize yet — install a generator like the morning/evening brief and its preferences will show up here.",
			"watch.add": "Add widget",
			"watch.addPlaceholder": "Something to keep an eye on? A stock, your spending…",
			"watch.addSend": "Create",
			"watch.addPrompt": "Create a live widget that keeps watching \"{topic}\" — use watch_add.",
			"watch.examples": "e.g.",
			"watch.example.stock": "Track a stock",
			"watch.example.spending": "Watch spending",
			"watch.example.competitor": "Watch a competitor",
			"watch.hintTitle": "Want to keep an eye on something?",
			"watch.hintBody": "Create a task here — like tracking a stock, watching costs, or monitoring competitors…",
			"watch.hintDismiss": "Dismiss live widget suggestion",
			"watch.next": "Next update {time}",
			"watch.last": "Last {time}",
			"watch.updated": "Updated {time}",
			"watch.asked": "Asked Mino to check",
			"watch.refresh": "Get latest updates",
			"watch.refreshPrompt": "Check \"{topic}\" for the latest progress right now — post a card to the Lore page if anything is worth noticing.",
			"watch.edit": "Edit widget",
			"watch.editPrompt": "I want to change the \"{topic}\" watch widget — can you help me update it?",
			"watch.delete": "Delete widget",
			"watch.deleteConfirm": "Confirm delete",
			"watch.deleting": "Deleting…",
			"feed.adjust": "Adjust card",
			"feed.adjustPlaceholder": "How should this card change? e.g. show daily, keep only meeting names and times",
			"feed.adjustTip.1": "More concise",
			"feed.adjustTip.2": "Highlights only",
			"feed.adjustTip.3": "Update every day",
			"feed.adjustCount": "{count}/{max}",
			"feed.adjustDiscard": "Discard unsaved changes?",
			"feed.adjustKeep": "Keep editing",
			"feed.adjustLeave": "Discard",
			"feed.adjustSaving": "Saving…",
			"feed.adjustRetry": "Retry",
			"feed.editMode": "Edit",
			"feed.editDelete": "Delete this card",
			"feed.editDeleteConfirm": "Confirm delete",
			"feed.adjustSave": "Remember",
			"feed.adjustSaved": "Noted — applies to the next generation",
			"feed.cancel": "Cancel",
			"card.error": "This card ran into a problem",
			"card.retry": "Retry",
			"section.watches": "Live widgets",
			"watch.manual": "Manual",
			"feed.updated.now": "Updated just now",
			"feed.updated.minutes": "Updated {count}m ago",
			"feed.updated.today": "Updated today {time}",
			"feed.updated.yesterday": "Updated yesterday {time}",
			"feed.updated.date": "Updated {date}",
			"section.routines": "Routines",
			"events.empty": "No events today",
			"events.allDay": "All day",
			"events.past": "Past",
			"events.now": "Now",
			"events.endsIn": "ends in {count}m",
			"brief.waiting": "Your note is waiting here — take a look whenever you’re ready.",
			"brief.fetch": "Get my latest note",
			"brief.fetching": "Getting your latest note…",
			"brief.fetchPrompt": "Generate my latest note now and post it to the Lore page via lore_post (use the matching morning_brief / evening_brief batchKind).",
			"watch.creating": "Creating {topic} for you…",
			"tasks.create": "+ New task",
			"tasks.createSchedule": "+ New routine",
			"tasks.seg.task": "Tasks",
			"tasks.seg.schedule": "Routines",
			"tasks.reco.title": "Recommended for you",
			"tasks.reco.task.0.title": "Today’s priority list",
			"tasks.reco.task.0.desc": "Sort out today’s list and see what’s worth doing right now.",
			"tasks.reco.task.0.prompt": "Sort out today’s list and see what’s worth doing right now.",
			"tasks.reco.task.1.title": "Today’s mail digest",
			"tasks.reco.task.1.desc": "Sort new mail into needs-reply, needs-action, waiting, and FYI.",
			"tasks.reco.task.1.prompt": "Sort new mail into needs-reply, needs-action, waiting, and FYI.",
			"tasks.reco.task.2.title": "Pending replies",
			"tasks.reco.task.2.desc": "Find mail that still needs a reply, confirmation, or extra material.",
			"tasks.reco.task.2.prompt": "Find mail that still needs a reply, confirmation, or extra material.",
			"tasks.reco.task.3.title": "Schedule conflict check",
			"tasks.reco.task.3.desc": "Spot overlapping events, back-to-back meetings, and tight transfers.",
			"tasks.reco.task.3.prompt": "Spot overlapping events, back-to-back meetings, and tight transfers.",
			"tasks.reco.task.4.title": "Before you head out",
			"tasks.reco.task.4.desc": "Remind me what to bring today based on my schedule and places.",
			"tasks.reco.task.4.prompt": "Remind me what to bring today based on my schedule and places.",
			"tasks.reco.task.5.title": "Today’s activity idea",
			"tasks.reco.task.5.desc": "Find a gap today and suggest a well-timed, well-placed activity.",
			"tasks.reco.task.5.prompt": "Find a gap today and suggest a well-timed, well-placed activity.",
			"tasks.reco.schedule.0.title": "Daily priority brief",
			"tasks.reco.schedule.0.desc": "Every morning, pull the most important items from schedule, todos, and messages.",
			"tasks.reco.schedule.0.prompt": "Create a routine: every morning, pull the most important items from schedule, todos, and messages.",
			"tasks.reco.schedule.1.title": "Daily mail digest",
			"tasks.reco.schedule.1.desc": "Every morning, sort new mail into needs-reply, needs-action, and waiting.",
			"tasks.reco.schedule.1.prompt": "Create a routine: every morning, sort new mail into needs-reply, needs-action, and waiting.",
			"tasks.reco.schedule.2.title": "Pending reply check",
			"tasks.reco.schedule.2.desc": "Regularly find mail and chats still needing reply or confirmation.",
			"tasks.reco.schedule.2.prompt": "Create a routine: regularly find mail and chats still needing reply or confirmation.",
			"tasks.reco.schedule.3.title": "Meeting prep",
			"tasks.reco.schedule.3.desc": "Every morning, prep background, agenda, and questions for today’s meetings.",
			"tasks.reco.schedule.3.prompt": "Create a routine: every morning, prep background, agenda, and questions for today’s meetings.",
			"tasks.reco.schedule.4.title": "Weekly project roundup",
			"tasks.reco.schedule.4.desc": "Each week, summarize progress, risks, blockers, and next steps.",
			"tasks.reco.schedule.4.prompt": "Create a routine: each week, summarize progress, risks, blockers, and next steps.",
			"tasks.reco.schedule.5.title": "Deadline early check",
			"tasks.reco.schedule.5.desc": "Each week, surface major deadlines in the next two weeks with material and risks.",
			"tasks.reco.schedule.5.prompt": "Create a routine: each week, surface major deadlines in the next two weeks with material and risks.",
			"tasks.running": "Running",
			"tasks.done": "Completed",
			"tasks.failed": "Failed / killed",
			"tasks.empty.running": "Nothing running right now",
			"tasks.empty.done": "Nothing finished today yet",
			"tasks.progress": "{progress}",
			"tasks.duration": "Ran {duration}",
			"tasks.kill": "Stop",
			"tasks.openSession": "Open chat",
			"tasks.note": "Background jobs of recently active sessions",
			"memory.system": "Memory System",
			"memory.system.hint": "Mino’s memories are managed by the Memory System — runtime memory, project documents and memory spaces all live there.",
			"memory.system.open": "Open Memory System",
			"memory.systemEntry": "Open",
			"memory.documents": "Documents",
			"memory.spaces": "Memory Spaces",
			"memory.runtime": "Runtime memory",
			"memory.catCount2": "{count} items",
			"memory.count": "{count}",
			"memory.voiceNotes": "Voice notes",
			"diary.empty.title": "No diary yet",
			"diary.empty.body": "Mino writes here when something worth keeping happens — or ask it to \"write this in today's diary\".",
			"diary.entries": "{count}",
			"diary.addPlaceholder": "Worth remembering today…",
			"diary.add": "Write",
			"diary.posting": "Writing…",
			"diary.delete": "Delete",
			"diary.confirmDelete": "Confirm delete",
			"diary.author.agent": "Mino",
			"diary.author.me": "Me",
			"diary.today": "Today",
			"diary.back": "Back",
			"rel.now": "just now",
			"rel.minutes": "{count}m ago",
			"rel.hours": "{count}h ago",
			"loading.aria": "Loading…",
			"error.load": "Could not load — click to retry",
			"tv.badge": "Lore",
			"tv.untitled": "Untitled card",
			"tv.posting": "Posting…",
			"tv.posted": "Posted",
			"tv.failed": "Post failed"
		};
		// src/client/index.tsx
		const inject = [
			"slots",
			"locale",
			"sessions",
			"jobs",
			"uiWorkspace",
			"layout"
		];
		const NS = "mino-lore";
		const PANEL_ID = "lore";
		/** 排在会话下面、官方面板前面（Plugins 是 0，Schedule 是 10）。 */
		const PANEL_ORDER = 5;
		function apply(ctx) {
			const slots = ctx.get("slots");
			const locale = ctx.get("locale");
			if (!slots) return;
			let t = (key, params) => {
				let s = zh[key] ?? key;
				if (params) for (const [k, v] of Object.entries(params)) s = s.replace(`{${k}}`, String(v));
				return s;
			};
			if (locale) {
				ctx.effect(() => locale.register(NS, {
					zh,
					en
				}), "mino-lore: dictionaries");
				const bound = locale.bind(NS);
				t = (key, params) => bound(key, params);
			}
			const sessions = ctx.get("sessions");
			const jobs = ctx.get("jobs");
			const uiWorkspace = ctx.get("uiWorkspace");
			const layout = ctx.get("layout");
			/** 把一句话发进指定会话；没给会话就开一个新的再发。navigate=false 时新会话不抢前台（feed 内嵌生成态用）。 */
			const sendPrompt = async (sessionId, text, options) => {
				if (!sessions) return false;
				try {
					let target = sessionId;
					if (!target) {
						target = await sessions.create();
						if (options?.navigate !== false) uiWorkspace?.openSession(target);
					}
					await sessions.using(target, { source: "minoLore" }, async (reference) => {
						const session = reference.binding.session;
						const handle = session.beginSubmission({
							mode: "queue",
							text,
							attachments: []
						});
						if (!(await session.prompt([{
							type: "text",
							text
						}], "queue", void 0, handle.requestId))?.ok) throw new Error("prompt rejected");
					});
					return true;
				} catch {
					return false;
				}
			};
			const actions = {
				openSession: (sessionId) => {
					if (sessionId) uiWorkspace?.openSession(sessionId);
				},
				sendPrompt,
				newChat: async () => {
					if (!sessions) return;
					const id = await sessions.create().catch(() => void 0);
					if (id) uiWorkspace?.openSession(id);
				},
				watchJobs: (sessionId) => jobs?.watchRows(sessionId) ?? (() => {}),
				killJob: (sessionId, jobId) => jobs ? jobs.kill(sessionId, jobId).then((r) => !!r?.ok).catch(() => false) : Promise.resolve(false),
				openSchedules: () => layout?.selectPanel("schedules"),
				refreshSessions: () => {
					sessions?.refresh().catch(() => {});
				}
			};
			ctx.effect(() => ctx.on("connection/reset", (() => {
				window.dispatchEvent(new Event("mino-lore:refresh"));
			})));
			ctx.effect(() => slots.inject("sidebar.panellist", () => slots.register({
				name: "sidebar.panellist",
				id: PANEL_ID,
				order: PANEL_ORDER,
				locale: NS,
				label: () => t("entry.label")
			}, PanelIcon)));
			ctx.effect(() => slots.inject("main", () => slots.register({
				name: "main",
				key: PANEL_ID,
				locale: NS,
				children: {
					"lore.page.voice": {
						kind: "list",
						scope: "root"
					},
					"lore.page.customize": {
						kind: "list",
						scope: "root"
					}
				},
				inject: () => ({
					t,
					actions,
					hooks: {
						...sessions ? { sessionList: sessions.list } : {},
						...jobs ? { jobs: jobs.state } : {}
					}
				})
			}, LorePage)));
			ctx.effect(() => slots.inject("tool.call.toolview", () => slots.register({
				name: "tool.call.toolview",
				key: "lore_post",
				locale: NS,
				inject: () => ({ t })
			}, LorePostRow)));
		}
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map