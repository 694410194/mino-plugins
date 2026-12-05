window.__ModuleLoader__.load({
	id: "mino-connectors",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		// src/client/api.ts
		async function fetchStatus() {
			const res = await fetch("/mino-connectors/api/status", { cache: "no-store" });
			if (!res.ok) throw new Error(`${res.status}`);
			return (await res.json()).probes;
		}
		async function postCheck(name) {
			const res = await fetch("/mino-connectors/api/check", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ name })
			});
			if (!res.ok) throw new Error(`${res.status}`);
			return (await res.json()).check;
		}
		async function postCheckAll() {
			const res = await fetch("/mino-connectors/api/check", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ all: true })
			});
			if (!res.ok) throw new Error(`${res.status}`);
			return (await res.json()).probes;
		}
		async function fetchCatalog() {
			const res = await fetch("/mino-connectors/api/catalog", { cache: "no-store" });
			if (!res.ok) throw new Error(`${res.status}`);
			return await res.json();
		}
		async function postInstall(name, approvedBuilds) {
			const res = await fetch("/mino-connectors/api/install", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					name,
					...approvedBuilds === void 0 ? {} : { approvedBuilds }
				})
			});
			if (!res.ok) return {
				ok: false,
				error: (await res.json().catch(() => null))?.error ?? `${res.status}`
			};
			return await res.json();
		}
		// src/catalog.ts
		/**
		* 「连接器」页的分组与显示名表。
		*
		* 分组按索引 metadata.category（conn-*）映射成 Today 式三面：
		* 聊天工具 / 连接设备 / 连接应用。NAME_MAP 给 conn-* 包中文显示名——
		* 索引 title 目前等于包名，等索引富化出真 title 后此表退兜底。
		*/
		/** 三个分组（渲染序）。 */
		const GROUPS = [
			"chat",
			"device",
			"app"
		];
		/** 索引类目 → 分组。 */
		const GROUP_OF_CATEGORY = {
			"conn-im": "chat",
			"conn-ai": "chat",
			"conn-device": "device",
			"conn-browser": "device",
			"conn-mail": "app",
			"conn-health": "app",
			"conn-docs": "app",
			"conn-finance": "app",
			"conn-media": "app",
			"conn-social": "app",
			"conn-reading": "app",
			"conn-travel": "app",
			"conn-system": "app"
		};
		/** conn-* 包的中文显示名（无名时回退去前缀的包名）。 */
		const NAME_ZH = {
			"mino-connector-asr": "语音转写",
			"mino-connector-backup": "手机备份",
			"mino-connector-browser-history": "浏览器历史",
			"mino-connector-calendar": "日历",
			"mino-connector-car": "车况记录",
			"mino-connector-chat-export": "聊天记录",
			"mino-connector-cloud": "云端账号",
			"mino-connector-collab": "协同办公",
			"mino-connector-collections": "收藏夹",
			"mino-connector-company": "企业信息",
			"mino-connector-contacts": "通讯录",
			"mino-connector-corpus": "语料总库",
			"mino-connector-credcheck": "凭据自检",
			"mino-connector-dev-activity": "开发活动",
			"mino-connector-docs": "本地文档",
			"mino-connector-edu": "教育记录",
			"mino-connector-engine-assist": "引擎代办",
			"mino-connector-files-search": "文件检索",
			"mino-connector-footprints": "足迹",
			"mino-connector-game": "游戏数据",
			"mino-connector-gov": "政务记录",
			"mino-connector-gzh": "公众号文章",
			"mino-connector-health": "健康数据",
			"mino-connector-ime": "输入法词库",
			"mino-connector-invoice": "发票",
			"mino-connector-jobs": "求职记录",
			"mino-connector-kids-album": "孩子相册",
			"mino-connector-legacy": "数字资产",
			"mino-connector-local-inventory": "本机资产",
			"mino-connector-localsend": "文件传输",
			"mino-connector-mail": "邮件",
			"mino-connector-meeting": "会议纪要",
			"mino-connector-memorial": "纪念册",
			"mino-connector-music": "歌单",
			"mino-connector-note-import": "笔记导入",
			"mino-connector-notion": "Notion",
			"mino-connector-ocr": "截图识别",
			"mino-connector-old-disk": "旧盘体检",
			"mino-connector-orders": "电商订单",
			"mino-connector-photos": "相册",
			"mino-connector-portfolio": "行情持仓",
			"mino-connector-poster": "报告海报",
			"mino-connector-qq": "QQ 消息",
			"mino-connector-qqmeeting": "腾讯会议",
			"mino-connector-qzone": "QQ 空间",
			"mino-connector-records": "万能记录",
			"mino-connector-scrcpy": "安卓手机",
			"mino-connector-semsearch": "语义检索",
			"mino-connector-translate": "翻译",
			"mino-connector-travel": "出行票据",
			"mino-connector-vault": "密码库",
			"mino-connector-webwatch": "网页关注",
			"mino-connector-wechat": "微信",
			"mino-connector-ytdlp": "视频下载",
			"mino-im": "即时消息",
			"mino-bridge": "远程桥",
			"mino-qq-link": "QQ 互通",
			"mino-qqbot": "QQ 机器人",
			"mino-qq-console": "QQ 遥控器",
			"mino-aurabot": "Aurabot",
			"mino-chat-import": "AI 会话导入"
		};
		/** 显示名：zh 查表，en 去前缀驼峰化。 */
		function displayName(name, zh) {
			if (zh && NAME_ZH[name] !== void 0) return NAME_ZH[name];
			return name.replace(/^(?:mino-connector-|mino-|dsh-|@[^/]+\/)/, "");
		}
		// \0dsh-css:D:\Projects\mino\tmp\quality-closeout-20261205\mino-plugin-snapshot-VKmN8B\source\packages\connectors\src\client\connectors.module.css.mjs
		const css = ".DLcZrW_page{flex-direction:column;gap:20px;padding-bottom:12px;display:flex}.DLcZrW_headRow{justify-content:space-between;align-items:flex-start;gap:12px;display:flex}.DLcZrW_title{color:#18181b;margin:0;font-size:20px;font-weight:700}.DLcZrW_subtitle{color:#71717a;margin:4px 0 0;font-size:13px}.DLcZrW_group{flex-direction:column;gap:8px;display:flex}.DLcZrW_groupTitle{color:#71717a;margin:0;font-size:13px;font-weight:600}.DLcZrW_catBlock{flex-direction:column;display:flex}.DLcZrW_rows{grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px;margin:0;padding:0;list-style:none;display:grid}.DLcZrW_row{background:#ffffffb8;border:1px solid #18181b0f;border-radius:14px;align-items:flex-start;gap:10px;padding:14px;display:flex}.DLcZrW_icon{color:#52525b;background:#18181b0d;border-radius:9px;flex:none;place-items:center;width:34px;height:34px;font-size:17px;display:grid;overflow:hidden}.DLcZrW_iconImg{object-fit:cover;width:100%;height:100%}.DLcZrW_rowText{flex-direction:column;flex:1;gap:3px;min-width:0;display:flex}.DLcZrW_nameRow{align-items:center;gap:8px;display:flex}.DLcZrW_name{color:#18181b;text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:600;overflow:hidden}.DLcZrW_catTag{color:#71717a;background:#18181b0d;border-radius:999px;flex:none;padding:1px 6px;font-size:10px}.DLcZrW_desc{color:#71717a;-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:12px;line-height:1.45;display:-webkit-box;overflow:hidden}.DLcZrW_chips{flex-wrap:wrap;gap:4px;margin-top:4px;display:flex}.DLcZrW_chip_ok,.DLcZrW_chip_warn,.DLcZrW_chip_info,.DLcZrW_chip_idle{white-space:nowrap;border-radius:999px;padding:1px 7px;font-size:10px}.DLcZrW_chip_ok{color:#15803d;background:#22c55e24}.DLcZrW_chip_warn{color:#b45309;background:#f59e0b29}.DLcZrW_chip_info{color:#1d4ed8;background:#3b82f624}.DLcZrW_chip_idle{color:#71717a;background:#18181b0f}.DLcZrW_rowActions{flex-direction:column;flex:none;align-items:stretch;gap:6px;display:flex}.DLcZrW_plusButton,.DLcZrW_ghostButton{cursor:pointer;white-space:nowrap;border:none;border-radius:999px;padding:5px 14px;font-size:12px}.DLcZrW_plusButton{color:#fff;background:#18181b}.DLcZrW_plusButton:disabled{opacity:.55;cursor:default}.DLcZrW_ghostButton{color:#3f3f46;background:#18181b0f}.DLcZrW_ghostButton:disabled{opacity:.55;cursor:default}.DLcZrW_stateLine{color:#71717a;align-items:center;gap:10px;margin:4px 0;font-size:13px;display:flex}.DLcZrW_notice{color:#1d4ed8;background:#3b82f61a;border-radius:10px;align-items:center;gap:10px;margin:0;padding:8px 12px;font-size:12px;display:flex}.DLcZrW_errorDetail{color:#a16207;word-break:break-all;font-size:12px}.DLcZrW_footnote{color:#a1a1aa;margin:0;font-size:12px}";
		const tagId = "mino-connectors/connectors.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "mino-connectors";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var connectors_module_css_default = {
			"icon": "DLcZrW_icon",
			"row": "DLcZrW_row",
			"group": "DLcZrW_group",
			"plusButton": "DLcZrW_plusButton",
			"name": "DLcZrW_name",
			"subtitle": "DLcZrW_subtitle",
			"catTag": "DLcZrW_catTag",
			"catBlock": "DLcZrW_catBlock",
			"title": "DLcZrW_title",
			"rowActions": "DLcZrW_rowActions",
			"footnote": "DLcZrW_footnote",
			"iconImg": "DLcZrW_iconImg",
			"ghostButton": "DLcZrW_ghostButton",
			"page": "DLcZrW_page",
			"rows": "DLcZrW_rows",
			"rowText": "DLcZrW_rowText",
			"chip_ok": "DLcZrW_chip_ok",
			"groupTitle": "DLcZrW_groupTitle",
			"chips": "DLcZrW_chips",
			"nameRow": "DLcZrW_nameRow",
			"headRow": "DLcZrW_headRow",
			"chip_info": "DLcZrW_chip_info",
			"chip_idle": "DLcZrW_chip_idle",
			"stateLine": "DLcZrW_stateLine",
			"errorDetail": "DLcZrW_errorDetail",
			"chip_warn": "DLcZrW_chip_warn",
			"desc": "DLcZrW_desc",
			"notice": "DLcZrW_notice"
		};
		// src/client/ConnectorsPage.tsx
		/**
		* 「连接器」设置页：三分组（聊天工具/设备/应用）的连接器总览卡。
		*
		* 数据全部走本插件 Host 路由：/api/catalog（官方市场条目+bundle 事实直通）、
		* /api/status·/api/check（连接器经 'mino-connectors' 缝自报的探针）、
		* /api/install（官方 pluginManager 安装代理）。跳插件页走 pluginNavigation 缝。
		*/
		/** 安装状态徽标的主状态：停用 > 可更新 > 已连接 > 未连接。 */
		function installChip(entry, bundle) {
			const { status } = entry.installation;
			if (status === "installed" || status === "different-version" || status === "provided" || status === "update-available") {
				if (bundle !== void 0 && !bundle.enabled) return {
					key: "chip.disabled",
					tone: "warn"
				};
				if (status === "different-version" || status === "update-available") return {
					key: "chip.update",
					tone: "info"
				};
				return {
					key: "chip.installed",
					tone: "ok"
				};
			}
			return {
				key: "chip.notInstalled",
				tone: "idle"
			};
		}
		/** 行显示名：中文名表 > 索引官方 title（本地化）> 去前缀包名。 */
		function nameOf(entry, resolveText, zh) {
			const named = zh ? NAME_ZH[entry.name] : void 0;
			if (named !== void 0) return named;
			return resolveText(entry.title) || displayName(entry.name, zh);
		}
		function ConnectorRow({ row, bundle, probe, busy, market, onInstall, onManage, onCheck, resolveText, t, zh }) {
			const installed = row.entry.installation.status !== "not-installed";
			const chip = installChip(row.entry, bundle);
			const canCheck = installed && probe?.reported === true;
			const catTitle = market !== void 0 && "categories" in market ? market.categories[row.category] : void 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
				className: connectors_module_css_default.row,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: connectors_module_css_default.icon,
						"aria-hidden": true,
						children: row.entry.icon !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
							className: connectors_module_css_default.iconImg,
							src: row.entry.icon,
							alt: ""
						}) : "⬡"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: connectors_module_css_default.rowText,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: connectors_module_css_default.nameRow,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: connectors_module_css_default.name,
									children: nameOf(row.entry, resolveText, zh)
								}), row.category !== "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: connectors_module_css_default.catTag,
									children: resolveText(catTitle?.title) || t(`cat.${row.category}`)
								}) : null]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: connectors_module_css_default.desc,
								children: resolveText(row.entry.description)
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: connectors_module_css_default.chips,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: connectors_module_css_default[`chip_${chip.tone}`],
										children: t(chip.key)
									}),
									probe?.configured === true ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: connectors_module_css_default.chip_ok,
										children: t("chip.configured")
									}) : null,
									probe?.configured === false ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: connectors_module_css_default.chip_warn,
										children: t("chip.unconfigured")
									}) : null,
									probe?.checking === true || busy === "check" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: connectors_module_css_default.chip_info,
										children: t("chip.checking")
									}) : probe?.check != null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: probe.check.ok ? connectors_module_css_default.chip_ok : connectors_module_css_default.chip_warn,
										children: t(probe.check.ok ? "chip.reachable" : "chip.unreachable")
									}) : canCheck ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: connectors_module_css_default.chip_idle,
										children: t("chip.unchecked")
									}) : null
								]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: connectors_module_css_default.rowActions,
						children: [canCheck ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: connectors_module_css_default.ghostButton,
							disabled: busy === "check",
							onClick: onCheck,
							children: t("act.check")
						}) : null, installed ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: connectors_module_css_default.ghostButton,
							onClick: onManage,
							children: t("act.manage")
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: connectors_module_css_default.plusButton,
							disabled: busy === "install",
							onClick: onInstall,
							children: busy === "install" ? t("act.installing") : t("act.install")
						})]
					})
				]
			});
		}
		function ConnectorsPage({ getNav, resolveText, t, zh }) {
			const [phase, setPhase] = (0, react.useState)("loading");
			const [rows, setRows] = (0, react.useState)([]);
			const [market, setMarket] = (0, react.useState)(void 0);
			const [bundles, setBundles] = (0, react.useState)(/* @__PURE__ */ new Map());
			const [probes, setProbes] = (0, react.useState)({});
			const [busy, setBusy] = (0, react.useState)({});
			const [notice, setNotice] = (0, react.useState)(null);
			const [errorDetail, setErrorDetail] = (0, react.useState)(null);
			const [marketDown, setMarketDown] = (0, react.useState)(false);
			const [catalogNote, setCatalogNote] = (0, react.useState)(void 0);
			/** 待批准的构建脚本：{name, builds}——官方 pendingBuilds/approvedBuilds 批准流。 */
			const [pending, setPending] = (0, react.useState)(null);
			const reloadProbes = (0, react.useCallback)(async () => {
				setProbes(await fetchStatus().catch(() => ({})));
			}, []);
			const load = (0, react.useCallback)(async () => {
				setPhase("loading");
				setMarketDown(false);
				setCatalogNote(void 0);
				try {
					const [catalog, probeMap] = await Promise.all([fetchCatalog(), fetchStatus().catch(() => ({}))]);
					setProbes(probeMap);
					setBundles(catalog.bundles.status === "ok" ? new Map(catalog.bundles.rows.map((row) => [row.name, row])) : /* @__PURE__ */ new Map());
					setMarket(catalog.market);
					const entries = "entries" in catalog.market ? catalog.market.entries : [];
					const next = [];
					for (const entry of entries) {
						const category = entry.metadata.category ?? "";
						const group = GROUP_OF_CATEGORY[category];
						if (group === void 0) continue;
						next.push({
							entry,
							group,
							category
						});
					}
					if (catalog.market.status === "absent") setMarketDown(true);
					else if (catalog.market.status === "no-index") setCatalogNote("noIndex");
					else if (catalog.market.status === "error") setCatalogNote("unreachable");
					else if (catalog.market.status === "partial") setCatalogNote("partial");
					setRows(next);
					setPhase("ready");
				} catch (error) {
					setErrorDetail(error instanceof Error ? error.message : String(error));
					setPhase("error");
				}
			}, []);
			(0, react.useEffect)(() => {
				load();
			}, [load]);
			const grouped = (0, react.useMemo)(() => {
				const map = /* @__PURE__ */ new Map();
				for (const g of GROUPS) map.set(g, []);
				for (const row of rows) if (row.group !== "local") map.get(row.group)?.push(row);
				const score = (r) => r.entry.metadata.sortKeys["score"] ?? 0;
				for (const list of map.values()) list.sort((a, b) => score(b) - score(a));
				return map;
			}, [rows]);
			/** 目录降级时的本地清单：装了/上报过的连接器合成行（名称即身份，无市场元数据）。 */
			const localRows = (0, react.useMemo)(() => {
				if (marketDown !== true && catalogNote === void 0) return [];
				return [.../* @__PURE__ */ new Set([...bundles.keys(), ...Object.keys(probes)])].filter((n) => NAME_ZH[n] !== void 0 || probes[n]?.reported === true).map((n) => ({
					entry: {
						name: n,
						metadata: {
							keywords: [],
							labels: [],
							sortKeys: {}
						},
						versions: [],
						installation: { status: "installed" }
					},
					group: "local",
					category: ""
				})).sort((a, b) => a.entry.name.localeCompare(b.entry.name));
			}, [
				marketDown,
				catalogNote,
				bundles,
				probes
			]);
			const install = (0, react.useCallback)(async (name, approvedBuilds) => {
				setBusy((b) => ({
					...b,
					[name]: "install"
				}));
				try {
					const result = await postInstall(name, approvedBuilds);
					if (!result.ok && result.pendingBuilds !== void 0 && result.pendingBuilds.length > 0) {
						setPending({
							name,
							builds: result.pendingBuilds
						});
						setNotice(null);
						return;
					}
					setPending(null);
					if (!result.ok) throw new Error(result.error ?? "install failed");
					setNotice(t("note.installed"));
					await load();
				} catch (error) {
					setPending(null);
					setNotice(t("note.installFailed").replace("%s", error instanceof Error ? error.message : String(error)));
					reloadProbes();
				} finally {
					setBusy((b) => ({
						...b,
						[name]: null
					}));
				}
			}, [
				t,
				load,
				reloadProbes
			]);
			const manage = (0, react.useCallback)((row) => {
				getNav()?.openBundle(row.entry.name);
			}, [getNav]);
			const check = (0, react.useCallback)(async (row) => {
				const name = row.entry.name;
				setBusy((b) => ({
					...b,
					[name]: "check"
				}));
				try {
					const result = await postCheck(name);
					setProbes((p) => ({
						...p,
						[name]: {
							reported: true,
							configured: p[name]?.configured ?? null,
							check: result,
							checking: false
						}
					}));
				} catch {} finally {
					setBusy((b) => ({
						...b,
						[name]: null
					}));
				}
			}, []);
			const checkAll = (0, react.useCallback)(async () => {
				setProbes((p) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, {
					...v,
					checking: true
				}])));
				try {
					setProbes(await postCheckAll());
				} catch {
					await reloadProbes();
				}
			}, [reloadProbes]);
			const renderRow = (row) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConnectorRow, {
				row,
				bundle: bundles.get(row.entry.name),
				probe: probes[row.entry.name],
				busy: busy[row.entry.name] ?? null,
				market,
				onInstall: () => void install(row.entry.name),
				onManage: () => manage(row),
				onCheck: () => void check(row),
				resolveText,
				t,
				zh
			}, row.entry.name);
			if (phase === "loading") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: connectors_module_css_default.stateLine,
				children: t("state.loading")
			});
			if (phase === "error") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
				className: connectors_module_css_default.stateLine,
				children: [
					t("state.error"),
					errorDetail !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: connectors_module_css_default.errorDetail,
						children: errorDetail
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: connectors_module_css_default.ghostButton,
						onClick: () => void load(),
						children: t("state.retry")
					})
				]
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: connectors_module_css_default.page,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: connectors_module_css_default.headRow,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
							className: connectors_module_css_default.title,
							children: t("page.title")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: connectors_module_css_default.subtitle,
							children: t("page.subtitle")
						})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: connectors_module_css_default.ghostButton,
							onClick: () => void checkAll(),
							children: t("act.checkAll")
						})]
					}),
					marketDown ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: connectors_module_css_default.notice,
						children: t("state.marketDown")
					}) : null,
					catalogNote !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
						className: connectors_module_css_default.notice,
						children: [t(`state.${catalogNote}`), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: connectors_module_css_default.ghostButton,
							onClick: () => void load(),
							children: t("state.retry")
						})]
					}) : null,
					notice !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: connectors_module_css_default.notice,
						children: notice
					}) : null,
					pending !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
						className: connectors_module_css_default.notice,
						children: [t("note.pendingBuilds").replace("%s", pending.builds.join(", ")), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: connectors_module_css_default.ghostButton,
							disabled: busy[pending.name] === "install",
							onClick: () => void install(pending.name, pending.builds),
							children: busy[pending.name] === "install" ? t("act.installing") : t("act.approveRetry")
						})]
					}) : null,
					localRows.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: connectors_module_css_default.group,
						"aria-label": t("group.local"),
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
							className: connectors_module_css_default.groupTitle,
							children: t("group.local")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
							className: connectors_module_css_default.rows,
							children: localRows.map(renderRow)
						})]
					}) : null,
					GROUPS.map((group) => {
						const list = grouped.get(group) ?? [];
						const cats = [...new Set(list.map((r) => r.category))];
						return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
							className: connectors_module_css_default.group,
							"aria-label": t(`group.${group}`),
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
									className: connectors_module_css_default.groupTitle,
									children: t(`group.${group}`)
								}),
								list.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: connectors_module_css_default.stateLine,
									children: t("state.empty")
								}) : null,
								cats.map((cat) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: connectors_module_css_default.catBlock,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
										className: connectors_module_css_default.rows,
										children: list.filter((r) => r.category === cat).map(renderRow)
									})
								}, cat))
							]
						}, group);
					}),
					rows.length > 0 && Object.keys(probes).length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: connectors_module_css_default.footnote,
						children: t("note.noProbes")
					}) : null
				]
			});
		}
		// src/client/ConnectorsIcon.tsx
		function ConnectorsIcon({ size = 16, active = false }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: size,
				height: size,
				viewBox: "0 0 16 16",
				fill: "none",
				"aria-hidden": true,
				stroke: "currentColor",
				strokeWidth: "1.3",
				strokeLinecap: "round",
				style: { opacity: active ? 1 : .78 },
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M6.2 9.8 4.7 8.3a2.6 2.6 0 0 1 0-3.7l1.9-1.9a2.6 2.6 0 0 1 3.7 0l.4.4" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M9.8 6.2l1.5 1.5a2.6 2.6 0 0 1 0 3.7l-1.9 1.9a2.6 2.6 0 0 1-3.7 0l-.4-.4" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M6.8 9.2 9.2 6.8" })
				]
			});
		}
		// src/client/locales.ts
		const zh = {
			"nav.title": "连接器",
			"page.title": "连接器",
			"page.subtitle": "把数据源和设备接进来，她才知道得更多。",
			"group.chat": "连接聊天工具",
			"group.device": "连接设备",
			"group.app": "连接应用",
			"group.local": "已装在本机",
			"state.loading": "正在读取连接器目录…",
			"state.error": "连接器目录读取失败，请重试。",
			"state.retry": "重试",
			"state.empty": "这个分组还没有可用的连接器。",
			"state.marketDown": "插件市场暂时不可用，只能看到本机已装连接器的状态。",
			"state.noIndex": "插件市场还没配置索引源，连接器目录读不到。已装的在下面照常管理。",
			"state.unreachable": "索引源现在连不上，目录没读到。检查网络后重试。",
			"state.partial": "部分类目没读到，目录可能不全。",
			"chip.installed": "已连接",
			"chip.disabled": "已停用",
			"chip.notInstalled": "未连接",
			"chip.update": "可更新",
			"chip.configured": "已配置",
			"chip.unconfigured": "未配置",
			"chip.reachable": "连通",
			"chip.unreachable": "连不通",
			"chip.checking": "检测中",
			"chip.unchecked": "未检测",
			"act.install": "连接",
			"act.installing": "连接中…",
			"act.manage": "管理",
			"act.check": "检测",
			"act.checkAll": "全部检测",
			"act.update": "更新",
			"note.installed": "已装好，去插件页完成配置。",
			"note.installFailed": "安装失败：%s",
			"note.pendingBuilds": "这些依赖包要运行安装脚本：%s。批准后继续。",
			"act.approveRetry": "批准并重试",
			"note.noProbes": "装了之后回到这里检测连通。",
			"cat.conn-im": "聊天消息",
			"cat.conn-ai": "AI 历史",
			"cat.conn-device": "设备家居",
			"cat.conn-browser": "浏览器",
			"cat.conn-mail": "邮件日历",
			"cat.conn-health": "健康记录",
			"cat.conn-docs": "文件云盘",
			"cat.conn-finance": "账单财务",
			"cat.conn-media": "影音相册",
			"cat.conn-social": "社媒收藏",
			"cat.conn-reading": "阅读笔记",
			"cat.conn-travel": "出行足迹",
			"cat.conn-system": "系统数据"
		};
		const en = {
			"nav.title": "Connectors",
			"page.title": "Connectors",
			"page.subtitle": "Connect data sources and devices so she knows more.",
			"group.chat": "Chat tools",
			"group.device": "Devices",
			"group.app": "Apps",
			"group.local": "On this machine",
			"state.loading": "Loading the connector catalog…",
			"state.error": "Could not load the connector catalog. Try again.",
			"state.retry": "Retry",
			"state.empty": "No connectors in this group yet.",
			"state.marketDown": "Plugin market unavailable; only locally installed connectors show.",
			"state.noIndex": "No market index configured, so the catalog is empty. Installed connectors still show below.",
			"state.unreachable": "The index is unreachable right now. Check the network and retry.",
			"state.partial": "Some categories failed to load; the catalog may be incomplete.",
			"chip.installed": "Connected",
			"chip.disabled": "Disabled",
			"chip.notInstalled": "Not connected",
			"chip.update": "Update",
			"chip.configured": "Configured",
			"chip.unconfigured": "Not configured",
			"chip.reachable": "Reachable",
			"chip.unreachable": "Unreachable",
			"chip.checking": "Checking",
			"chip.unchecked": "Unchecked",
			"act.install": "Connect",
			"act.installing": "Connecting…",
			"act.manage": "Manage",
			"act.check": "Test",
			"act.checkAll": "Test all",
			"act.update": "Update",
			"note.installed": "Installed. Open its plugin page to finish setup.",
			"note.installFailed": "Install failed: %s",
			"note.pendingBuilds": "These dependencies run install scripts: %s. Approve to continue.",
			"act.approveRetry": "Approve and retry",
			"note.noProbes": "Install it, then come back to test connectivity.",
			"cat.conn-im": "Messaging",
			"cat.conn-ai": "AI history",
			"cat.conn-device": "Devices & home",
			"cat.conn-browser": "Browser",
			"cat.conn-mail": "Mail & calendar",
			"cat.conn-health": "Health",
			"cat.conn-docs": "Files & drives",
			"cat.conn-finance": "Finance",
			"cat.conn-media": "Media & photos",
			"cat.conn-social": "Social",
			"cat.conn-reading": "Reading & notes",
			"cat.conn-travel": "Travel",
			"cat.conn-system": "System"
		};
		// src/client/index.tsx
		const inject = ["slots", "locale"];
		const NS = "mino-connectors";
		const SECTION_ID = "connectors";
		/** 设置导航序：账号（-10)…插件（15) 之间，连接器排在插件页前面。 */
		const SECTION_ORDER = 12;
		function apply(ctx) {
			const slots = ctx.get("slots");
			const locale = ctx.get("locale");
			if (slots === void 0) return;
			let t = (key, params) => {
				let s = zh[key] ?? key;
				if (params) for (const [k, v] of Object.entries(params)) s = s.replace(`{${k}}`, String(v));
				return s;
			};
			if (locale !== void 0) {
				ctx.effect(() => locale.register(NS, {
					zh,
					en
				}), "mino-connectors: dictionaries");
				const bound = locale.bind(NS);
				t = (key, params) => bound(key, params);
			}
			const resolveText = (text) => text === void 0 ? "" : locale?.resolveText?.(text) ?? "";
			let nav;
			ctx.inject(["pluginNavigation"], (scoped) => {
				nav = scoped.get("pluginNavigation");
				return () => {
					nav = void 0;
				};
			});
			ctx.effect(() => slots.inject("settings.section", () => slots.register({
				name: "settings.section",
				id: SECTION_ID,
				order: SECTION_ORDER,
				label: () => t("nav.title"),
				locale: NS,
				inject: () => ({
					getNav: () => nav,
					resolveText,
					t,
					zh: t("nav.title") === "连接器"
				})
			}, ConnectorsPage)));
			ctx.effect(() => slots.inject("settings.section.icon", () => slots.register({
				name: "settings.section.icon",
				id: SECTION_ID,
				locale: NS
			}, ConnectorsIcon)));
		}
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map