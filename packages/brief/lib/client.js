window.__ModuleLoader__.load({
	id: "mino-brief",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		// src/client/api.ts
		async function getJson(path) {
			const res = await fetch(path, { credentials: "same-origin" });
			if (!res.ok) throw new Error(`${res.status}`);
			return res.json();
		}
		async function postJson(path, body) {
			const res = await fetch(path, {
				method: "POST",
				credentials: "same-origin",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(body)
			});
			if (!res.ok) throw new Error(`${res.status}`);
			return res.json();
		}
		const api = {
			prefs: () => getJson("/mino-brief/api/prefs"),
			savePrefs: (body) => postJson("/mino-brief/api/prefs", body)
		};
		// \0dsh-css:D:\Projects\mino\tmp\quality-closeout-20261205\mino-plugin-snapshot-VKmN8B\source\packages\brief\src\client\brief.module.css.mjs
		const css = ".P-TL2G_editor{flex-direction:column;gap:10px;display:flex}.P-TL2G_title{text-align:center;color:#26262ef2;margin:0 0 4px;font-size:15px;font-weight:600}.P-TL2G_hint{color:#26262e8c;margin:4px 0;font-size:12.5px}.P-TL2G_retry{color:#a55ee8;cursor:pointer;background:0 0;border:0;padding:0;font-size:12.5px}.P-TL2G_seg{background:#7676801f;border-radius:999px;padding:3px;display:flex}.P-TL2G_segItem{color:#26262eb8;cursor:pointer;background:0 0;border:0;border-radius:999px;flex:1;padding:7px 0;font-size:13px;font-weight:500;transition:background .3s cubic-bezier(.32,.72,0,1),box-shadow .3s cubic-bezier(.32,.72,0,1),color .16s}.P-TL2G_segItem[data-active]{color:#26262ef2;background:#fff;box-shadow:0 3px 8px #0000001f,0 1px 1px #0000000a}.P-TL2G_groupLabel{color:#26262ee6;margin-top:8px;font-size:13px;font-weight:600}.P-TL2G_slotDesc{color:#26262e80;margin:0;font-size:12px;line-height:1.65}.P-TL2G_prefBox{position:relative}.P-TL2G_prefInput{box-sizing:border-box;width:100%;font:inherit;color:#26262ee6;resize:none;background:#ffffffbf;border:.5px solid #26262e1a;border-radius:16px;outline:none;padding:12px 14px 28px;font-size:13px;line-height:1.65}.P-TL2G_prefInput:focus{border-color:#a55ee880}.P-TL2G_prefInput::placeholder{color:#26262e61}.P-TL2G_prefCount{font-variant-numeric:tabular-nums;color:#26262e61;pointer-events:none;font-size:11px;position:absolute;bottom:10px;right:12px}.P-TL2G_chipRow{flex-wrap:wrap;gap:8px;display:flex}.P-TL2G_chip{color:#26262ebf;cursor:pointer;background:#ffffffb8;border:.5px solid #26262e17;border-radius:999px;padding:6px 12px;font-size:12px;transition:background .12s}.P-TL2G_chip:hover{background:#fffffff2}.P-TL2G_pushGroup{background:#fff9;border:.5px solid #26262e14;border-radius:16px;overflow:hidden}.P-TL2G_pushRow{justify-content:space-between;align-items:center;gap:12px;padding:13px 14px;display:flex}.P-TL2G_pushRow+.P-TL2G_pushRow{border-top:.5px solid #26262e12}.P-TL2G_pushRow[data-disabled]{opacity:.45}.P-TL2G_pushRowLabel{color:#26262ee6;font-size:13px}.P-TL2G_pushTimeWrap{color:#26262e8c;align-items:center;gap:4px;font-size:13px;display:inline-flex}.P-TL2G_timeInput{font:inherit;font-variant-numeric:tabular-nums;color:#26262ed9;background:0 0;border:0;width:auto;padding:0}.P-TL2G_pushChevron{color:#26262e4d;margin-left:2px;font-size:14px}.P-TL2G_switch{cursor:pointer;align-items:center;display:inline-flex}.P-TL2G_switch input{opacity:0;width:0;height:0;position:absolute}.P-TL2G_switchTrack{background:#26262e24;border-radius:999px;width:42px;height:26px;transition:background .16s;position:relative}.P-TL2G_switchThumb{background:#fff;border-radius:50%;width:22px;height:22px;transition:transform .16s;position:absolute;top:2px;left:2px;box-shadow:0 1px 3px #0000002e}.P-TL2G_switch input:checked+.P-TL2G_switchTrack{background:#a55ee8}.P-TL2G_switch input:checked+.P-TL2G_switchTrack .P-TL2G_switchThumb{transform:translate(16px)}.P-TL2G_foot{justify-content:space-between;align-items:center;gap:10px;margin-top:10px;display:flex}.P-TL2G_savedHint{color:#26262e8c;font-size:12px}.P-TL2G_footBtns{flex:1;justify-content:flex-end;gap:10px;display:flex}.P-TL2G_cancelButton,.P-TL2G_saveButton{cursor:pointer;border:0;border-radius:999px;flex:1;max-width:220px;padding:11px 22px;font-size:14px;font-weight:600}.P-TL2G_cancelButton{color:#26262ed9;background:#26262e1f}.P-TL2G_saveButton{color:#fff;background:#a55ee8}.P-TL2G_saveButton:disabled{opacity:.45;cursor:default}.P-TL2G_cancelButton:disabled{opacity:.6}body[data-ds-dark-theme] .P-TL2G_title,body[data-ds-dark-theme] .P-TL2G_groupLabel,body[data-ds-dark-theme] .P-TL2G_pushRowLabel,body[data-ds-dark-theme] .P-TL2G_prefInput{color:#ffffffeb}body[data-ds-dark-theme] .P-TL2G_slotDesc,body[data-ds-dark-theme] .P-TL2G_hint,body[data-ds-dark-theme] .P-TL2G_savedHint,body[data-ds-dark-theme] .P-TL2G_pushTimeWrap{color:#ffffff8c}body[data-ds-dark-theme] .P-TL2G_segItem{color:#ffffffb8}body[data-ds-dark-theme] .P-TL2G_segItem[data-active]{color:#fffffff2;box-shadow:none;background:#ffffff29}body[data-ds-dark-theme] .P-TL2G_prefInput{background:#ffffff12;border-color:#ffffff1f}body[data-ds-dark-theme] .P-TL2G_prefInput::placeholder,body[data-ds-dark-theme] .P-TL2G_prefCount{color:#fff6}body[data-ds-dark-theme] .P-TL2G_chip{color:#ffffffbf;background:#ffffff14;border-color:#ffffff1f}body[data-ds-dark-theme] .P-TL2G_pushGroup{background:#ffffff0f;border-color:#ffffff1a}body[data-ds-dark-theme] .P-TL2G_pushRow+.P-TL2G_pushRow{border-top-color:#ffffff14}body[data-ds-dark-theme] .P-TL2G_switchTrack{background:#ffffff2e}body[data-ds-dark-theme] .P-TL2G_timeInput{color:#ffffffd9}body[data-ds-dark-theme] .P-TL2G_cancelButton{color:#ffffffd9;background:#ffffff1f}";
		const tagId = "mino-brief/brief.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "mino-brief";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var brief_module_css_default = {
			"foot": "P-TL2G_foot",
			"pushRow": "P-TL2G_pushRow",
			"saveButton": "P-TL2G_saveButton",
			"pushTimeWrap": "P-TL2G_pushTimeWrap",
			"title": "P-TL2G_title",
			"prefInput": "P-TL2G_prefInput",
			"hint": "P-TL2G_hint",
			"groupLabel": "P-TL2G_groupLabel",
			"slotDesc": "P-TL2G_slotDesc",
			"segItem": "P-TL2G_segItem",
			"prefCount": "P-TL2G_prefCount",
			"retry": "P-TL2G_retry",
			"editor": "P-TL2G_editor",
			"chipRow": "P-TL2G_chipRow",
			"prefBox": "P-TL2G_prefBox",
			"pushRowLabel": "P-TL2G_pushRowLabel",
			"timeInput": "P-TL2G_timeInput",
			"chip": "P-TL2G_chip",
			"switch": "P-TL2G_switch",
			"pushGroup": "P-TL2G_pushGroup",
			"switchTrack": "P-TL2G_switchTrack",
			"pushChevron": "P-TL2G_pushChevron",
			"switchThumb": "P-TL2G_switchThumb",
			"savedHint": "P-TL2G_savedHint",
			"footBtns": "P-TL2G_footBtns",
			"cancelButton": "P-TL2G_cancelButton",
			"seg": "P-TL2G_seg"
		};
		// src/client/BriefEditor.tsx
		/** 早晚便条偏好编辑器（Today「编辑早晚报」模态内构复刻）：
		* 分段 tab 切早/晚 → 内容偏好（说明 + 大文本框 n/2000 计数 + 「+」快捷偏好 chips）
		* → 推送设置组卡（开启推送开关行 / 推送时间行）
		* → 脚栏「取消 / 保存更改」。一次保存提交所有改过草稿的槽位。 */
		/** 官方编辑模态的快捷偏好 chips（出货截图实证文案）。 */
		const CHIPS = {
			morning: [
				"每日科技资讯",
				"关注行业动态",
				"每天学英语",
				"每天长点知识"
			],
			evening: [
				"行业深度解读",
				"跟进阅读计划",
				"复盘学习进度",
				"睡前读首诗"
			]
		};
		const MAX_PREF = 2e3;
		const draftOf = (slot) => ({
			preference: slot.preference,
			enabled: slot.enabled,
			time: slot.time
		});
		const isDirty = (slot, d) => d.preference !== slot.preference || d.enabled !== slot.enabled || d.time !== slot.time;
		function BriefEditor({ t }) {
			const tr = t ?? ((k) => k);
			const [slots, setSlots] = (0, react.useState)(null);
			const [failed, setFailed] = (0, react.useState)(false);
			const [drafts, setDrafts] = (0, react.useState)({});
			const [active, setActive] = (0, react.useState)(0);
			const [saving, setSaving] = (0, react.useState)(false);
			const [hint, setHint] = (0, react.useState)("");
			const load = () => {
				api.prefs().then((r) => {
					setSlots(r.slots);
					setDrafts(Object.fromEntries(r.slots.map((s) => [s.slot, draftOf(s)])));
					setFailed(false);
				}).catch(() => setFailed(true));
			};
			(0, react.useEffect)(load, []);
			const slot = slots?.[Math.min(active, (slots?.length ?? 1) - 1)];
			const draft = slot ? drafts[slot.slot] : void 0;
			const dirtySlots = (0, react.useMemo)(() => (slots ?? []).filter((s) => {
				const d = drafts[s.slot];
				return !!d && isDirty(s, d);
			}), [slots, drafts]);
			const patch = (p) => {
				if (!slot) return;
				setDrafts((prev) => ({
					...prev,
					[slot.slot]: {
						...prev[slot.slot],
						...p
					}
				}));
				setHint("");
			};
			const appendChip = (chip) => {
				if (!draft) return;
				const base = draft.preference.replace(/\s+$/, "");
				patch({ preference: (base ? `${base}\n${chip}` : chip).slice(0, MAX_PREF) });
			};
			const cancel = () => {
				if (!slots) return;
				setDrafts(Object.fromEntries(slots.map((s) => [s.slot, draftOf(s)])));
				setHint("");
			};
			const save = () => {
				if (!dirtySlots.length) return;
				setSaving(true);
				setHint("");
				Promise.all(dirtySlots.map((s) => {
					const d = drafts[s.slot];
					return api.savePrefs({
						slot: s.slot,
						preference: d.preference,
						enabled: d.enabled,
						time: d.time
					});
				})).then(() => {
					setHint(tr("editor.savedAll"));
					load();
				}).catch(() => {
					setHint(tr("editor.failed"));
					setSaving(false);
				});
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: brief_module_css_default.editor,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
					className: brief_module_css_default.title,
					children: tr("editor.title")
				}), failed ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
					className: brief_module_css_default.hint,
					children: [
						tr("editor.loadFailed"),
						" ",
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: brief_module_css_default.retry,
							onClick: load,
							children: tr("editor.retry")
						})
					]
				}) : slots === null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: brief_module_css_default.hint,
					children: tr("editor.loading")
				}) : !slot || !draft ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: brief_module_css_default.hint,
					children: tr("editor.empty")
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: brief_module_css_default.seg,
						role: "tablist",
						children: slots.map((s, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": i === active,
							className: brief_module_css_default.segItem,
							"data-active": i === active || void 0,
							onClick: () => {
								setActive(i);
								setHint("");
							},
							children: tr(`editor.${s.slot}`)
						}, s.slot))
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: brief_module_css_default.groupLabel,
						children: tr("editor.preferenceLabel")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: brief_module_css_default.slotDesc,
						children: tr(`editor.desc.${slot.slot}`)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: brief_module_css_default.prefBox,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
							className: brief_module_css_default.prefInput,
							rows: 6,
							maxLength: MAX_PREF,
							value: draft.preference,
							placeholder: tr("editor.preferencePlaceholder"),
							onChange: (e) => patch({ preference: e.target.value })
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: brief_module_css_default.prefCount,
							children: [
								draft.preference.length,
								" / ",
								MAX_PREF
							]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: brief_module_css_default.chipRow,
						children: (CHIPS[slot.slot] ?? []).map((chip) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: brief_module_css_default.chip,
							onClick: () => appendChip(chip),
							children: ["+ ", chip]
						}, chip))
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: brief_module_css_default.groupLabel,
						children: tr("editor.pushGroup")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: brief_module_css_default.pushGroup,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: brief_module_css_default.pushRow,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: brief_module_css_default.pushRowLabel,
								children: tr("editor.pushEnabled")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: brief_module_css_default.switch,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: draft.enabled,
									onChange: (e) => patch({ enabled: e.target.checked })
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: brief_module_css_default.switchTrack,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: brief_module_css_default.switchThumb })
								})]
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: brief_module_css_default.pushRow,
							"data-disabled": !draft.enabled || void 0,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: brief_module_css_default.pushRowLabel,
								children: tr("editor.pushTime")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: brief_module_css_default.pushTimeWrap,
								children: [
									tr("editor.daily"),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										className: brief_module_css_default.timeInput,
										type: "time",
										value: draft.time,
										"aria-label": tr("editor.pushTime"),
										onChange: (e) => patch({ time: e.target.value })
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: brief_module_css_default.pushChevron,
										"aria-hidden": "true",
										children: "›"
									})
								]
							})]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("footer", {
						className: brief_module_css_default.foot,
						children: [hint ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: brief_module_css_default.savedHint,
							children: hint
						}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: brief_module_css_default.footBtns,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: brief_module_css_default.cancelButton,
								disabled: saving,
								onClick: cancel,
								children: tr("editor.cancel")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: brief_module_css_default.saveButton,
								disabled: !dirtySlots.length || saving,
								onClick: save,
								children: saving ? tr("editor.saving") : tr("editor.save")
							})]
						})]
					})
				] })]
			});
		}
		// src/client/locales.ts
		/** mino-brief 文案键（Today briefEditor 的 zh 原文对齐；英文 sentence case）。 */
		const zh = {
			"editor.title": "编辑早晚便条",
			"editor.morning": "早便条",
			"editor.evening": "晚便条",
			"editor.desc.morning": "结合你的日程、待办和近期关注，梳理今天的重要安排、需要提前准备的事，以及值得留意的新信息，帮你更从容地开始一天。",
			"editor.desc.evening": "回顾今天重要事项的进展与尚未解决的问题，结合你的工作和学习提供复盘建议与新思路，并提醒明天需要提前准备的事。",
			"editor.preferenceLabel": "内容偏好",
			"editor.preferencePlaceholder": "添加你关注的内容和呈现偏好",
			"editor.pushGroup": "推送设置",
			"editor.pushEnabled": "开启推送",
			"editor.pushTime": "推送时间",
			"editor.daily": "每天",
			"editor.save": "保存更改",
			"editor.cancel": "取消",
			"editor.saving": "保存中…",
			"editor.savedAll": "已保存，从下一次起生效",
			"editor.failed": "保存失败，修改已保留",
			"editor.loading": "正在加载早晚便条设置",
			"editor.loadFailed": "无法读取早晚便条设置，请稍后重试。",
			"editor.retry": "重试",
			"editor.empty": "暂无可编辑的早晚便条。"
		};
		const en = {
			"editor.title": "Edit notes",
			"editor.morning": "Morning note",
			"editor.evening": "Evening note",
			"editor.daily": "Daily",
			"editor.desc.morning": "Pulls together your schedule, to-dos and recent focus — what matters today, what to prepare, and what’s new, so you can start the day calmly.",
			"editor.desc.evening": "Looks back on today’s progress and open threads, offers review ideas for your work and study, and reminds you what to prepare for tomorrow.",
			"editor.preferenceLabel": "Content preference",
			"editor.preferencePlaceholder": "Add the topics you care about and how you want them presented",
			"editor.pushGroup": "Delivery",
			"editor.pushEnabled": "Push enabled",
			"editor.pushTime": "Push time",
			"editor.save": "Save changes",
			"editor.cancel": "Cancel",
			"editor.saving": "Saving…",
			"editor.savedAll": "Saved — applies from the next note",
			"editor.failed": "Save failed — your edits were kept",
			"editor.loading": "Loading note settings",
			"editor.loadFailed": "Could not load note settings. Please try again.",
			"editor.retry": "Retry",
			"editor.empty": "No notes to edit right now."
		};
		// src/client/index.tsx
		const inject = ["slots", "locale"];
		const NS = "mino-brief";
		const SEAT = "lore.page.customize";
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
				}), "mino-brief: dictionaries");
				const bound = locale.bind(NS);
				t = (key, params) => bound(key, params);
			}
			ctx.effect(() => slots.inject(SEAT, () => slots.register({
				name: SEAT,
				id: "mino-brief",
				locale: NS,
				inject: () => ({ t })
			}, BriefEditor)));
		}
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map