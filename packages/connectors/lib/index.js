import getRawBody from "raw-body";
// src/catalog.ts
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
// src/http.ts
function json(res, status, body) {
	res.writeHead(status, {
		"content-type": "application/json; charset=utf-8",
		"cache-control": "no-store"
	});
	res.end(JSON.stringify(body));
}
function jsonError(res, error) {
	const code = error?.statusCode;
	json(res, code === 400 || code === 413 || code === 415 ? code : 500, {
		ok: false,
		error: error instanceof Error ? error.message : String(error)
	});
}
async function readBody(req) {
	const text = await getRawBody(req, {
		encoding: "utf8",
		limit: "64kb",
		length: req.headers["content-length"]
	});
	try {
		const value = JSON.parse(text);
		if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error("Expected JSON object");
		return value;
	} catch (cause) {
		throw Object.assign(new Error("Invalid JSON object", { cause }), { statusCode: 400 });
	}
}
function jsonRoute(method, handler) {
	return async (req, res) => {
		if (req.method !== method) {
			res.setHeader("allow", method);
			json(res, 405, {
				ok: false,
				error: "Method not allowed"
			});
			return;
		}
		await handler(req, res);
	};
}
// src/index.ts
const name = "mino-connectors";
const CATEGORIES = Object.keys(GROUP_OF_CATEGORY);
const SEARCH_LIMIT = 100;
function messageOf(error) {
	return error instanceof Error ? error.message : String(error);
}
/** 第一个可用的索引 URL：无错误记录的优先，其次列表头一个。 */
function firstIndexUrl(indexes) {
	return (indexes.filter((index) => index.error === void 0)[0] ?? indexes[0])?.url;
}
function apply(ctx) {
	const probes = /* @__PURE__ */ new Map();
	/** 同时读取已注册探针；读取失败保留未知状态。 */
	async function snapshot() {
		const entries = await Promise.all([...probes.entries()].map(async ([key, entry]) => {
			const { probe } = entry;
			let configured = null;
			if (probe.configured !== void 0) try {
				configured = await probe.configured();
			} catch {
				configured = null;
			}
			const cached = entry.check;
			return [key, {
				reported: true,
				configured,
				check: cached === void 0 ? null : {
					ok: cached.ok,
					...cached.detail === void 0 ? {} : { detail: cached.detail },
					at: cached.at
				},
				checking: cached?.checking === true
			}];
		}));
		return Object.fromEntries(entries);
	}
	/** 同一注册实例合并在途检查；卸载后的回执只归原实例。 */
	function runCheck(key) {
		const entry = probes.get(key);
		if (entry?.probe.check === void 0) return Promise.resolve(null);
		if (entry.pending) return entry.pending;
		const check = entry.probe.check;
		entry.check = {
			ok: false,
			at: (/* @__PURE__ */ new Date()).toISOString(),
			checking: true
		};
		entry.pending = (async () => {
			let outcome;
			try {
				outcome = await check();
			} catch (error) {
				outcome = {
					ok: false,
					detail: messageOf(error)
				};
			}
			const record = {
				...outcome,
				at: (/* @__PURE__ */ new Date()).toISOString(),
				checking: false
			};
			entry.check = record;
			return {
				ok: record.ok,
				...record.detail === void 0 ? {} : { detail: record.detail },
				at: record.at
			};
		})().finally(() => {
			delete entry.pending;
		});
		return entry.pending;
	}
	ctx.provide("mino-connectors", {
		register(key, probe) {
			const entry = { probe };
			probes.set(key, entry);
			return () => {
				if (probes.get(key) === entry) probes.delete(key);
			};
		},
		/** 已注册包名清单（调试用）。 */
		list() {
			return [...probes.keys()];
		}
	});
	ctx.inject(["webServer"], (webCtx) => {
		const webServer = webCtx.get("webServer");
		if (webServer === void 0) return;
		const route = (path, method, handler) => {
			webCtx.effect(() => webServer.register({
				kind: "exact",
				path,
				auth: "required",
				handler: jsonRoute(method, handler)
			}));
		};
		route("/mino-connectors/api/status", "GET", async (_req, res) => {
			try {
				json(res, 200, {
					ok: true,
					probes: await snapshot()
				});
			} catch (error) {
				jsonError(res, error);
			}
		});
		route("/mino-connectors/api/catalog", "GET", async (_req, res) => {
			try {
				const market = ctx.get("pluginMarket");
				const manager = ctx.get("pluginManager");
				const bundles = manager === void 0 ? { status: "absent" } : await manager.listBundles().then((rows) => ({
					status: "ok",
					rows
				})).catch((error) => ({
					status: "error",
					detail: messageOf(error)
				}));
				json(res, 200, {
					ok: true,
					market: market === void 0 ? { status: "absent" } : await (async () => {
						let url;
						try {
							url = firstIndexUrl(market.listIndexes());
						} catch (error) {
							return {
								status: "error",
								detail: messageOf(error)
							};
						}
						if (url === void 0) return { status: "no-index" };
						let failed = 0;
						let categories = {};
						const results = await Promise.all(CATEGORIES.map((category) => market.search(url, {
							category,
							sort: { kind: "index" },
							offset: 0,
							limit: SEARCH_LIMIT
						}).then((result) => {
							categories = result.metadata.categories;
							return result.entries;
						}).catch((error) => {
							failed += 1;
							ctx.logger.warn("mino-connectors: catalog search failed", error);
							return [];
						})));
						return failed === CATEGORIES.length ? {
							status: "error",
							detail: "every category search failed"
						} : {
							status: failed > 0 ? "partial" : "ok",
							indexUrl: url,
							entries: results.flat(),
							categories
						};
					})(),
					bundles
				});
			} catch (error) {
				jsonError(res, error);
			}
		});
		route("/mino-connectors/api/install", "POST", async (req, res) => {
			try {
				const body = await readBody(req);
				const name = typeof body.name === "string" ? body.name : "";
				const approvedBuilds = Array.isArray(body.approvedBuilds) ? body.approvedBuilds.filter((item) => typeof item === "string") : void 0;
				const manager = ctx.get("pluginManager");
				const market = ctx.get("pluginMarket");
				if (name === "") {
					json(res, 400, {
						ok: false,
						error: "name required"
					});
					return;
				}
				if (manager === void 0) {
					json(res, 503, {
						ok: false,
						error: "plugin-manager unavailable"
					});
					return;
				}
				if (market === void 0) {
					json(res, 503, {
						ok: false,
						error: "plugin-market unavailable"
					});
					return;
				}
				const url = firstIndexUrl(market.listIndexes());
				if (url === void 0) {
					json(res, 503, {
						ok: false,
						error: "no market index configured"
					});
					return;
				}
				const entry = await market.entry(url, name);
				const version = entry?.defaultVersion ?? entry?.versions[0]?.version;
				const target = entry?.versions.find((candidate) => candidate.version === version)?.install;
				if (entry === void 0 || version === void 0 || target === void 0) {
					json(res, 404, {
						ok: false,
						error: "no installable version"
					});
					return;
				}
				const result = await manager.installBundle(target.spec, {
					expected: {
						name,
						version
					},
					...target.registry === void 0 ? {} : { registry: target.registry },
					...approvedBuilds === void 0 ? {} : { approvedBuilds }
				});
				json(res, 200, {
					ok: result.application !== "failed" && result.error === void 0,
					application: result.application,
					...result.version === void 0 ? {} : { version: result.version },
					...result.error === void 0 ? {} : { error: result.error.diagnostic ?? result.error.code },
					...result.pendingBuilds === void 0 ? {} : { pendingBuilds: result.pendingBuilds },
					...result.approvedBuilds === void 0 ? {} : { approvedBuilds: result.approvedBuilds }
				});
			} catch (error) {
				jsonError(res, error);
			}
		});
		route("/mino-connectors/api/check", "POST", async (req, res) => {
			try {
				const body = await readBody(req);
				if (body.all === true) {
					await Promise.all([...probes.keys()].map((key) => runCheck(key)));
					json(res, 200, {
						ok: true,
						probes: await snapshot()
					});
					return;
				}
				const key = typeof body.name === "string" ? body.name : "";
				if (key === "" || !probes.has(key)) {
					json(res, 404, {
						ok: false,
						error: "unknown connector"
					});
					return;
				}
				json(res, 200, {
					ok: true,
					check: await runCheck(key)
				});
			} catch (error) {
				jsonError(res, error);
			}
		});
	});
}
export { apply, name };
