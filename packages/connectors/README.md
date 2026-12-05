# mino-connectors

「连接器」设置页：把 `conn-*` 连接器插件按 **聊天工具 / 连接设备 / 连接应用** 三分组总览——装了没、配了没、连得通，一页管完。

- 目录数据：Host 侧消费官方 `pluginMarket` 服务（conn-* 类目搜索，官方 payload 直通 `/api/catalog`）
- 安装/启用态：Host 侧消费官方 `pluginManager` 服务（`listBundles`/`installBundle`，官方 `expected` 版本钉）；管跳插件页（客户端 `pluginNavigation` 缝）
- 配置/连通态：本插件 `ctx.provide('mino-connectors')` 状态缝——连接器插件自报探针

客户端零 remote 依赖：所有数据走本插件 Host 路由，缺席服务由路由如实报 status、页面分源降级。

## 连接器自报状态（probe）

连接器插件在自己 `apply` 里注册：

```js
ctx.inject(['mino-connectors'], (cctx) => {
  const conn = cctx.get('mino-connectors')
  if (conn) cctx.effect(() => conn.register('mino-connector-calendar', {
    configured: () => existsSync(CFG_PATH),           // 便宜调用，每次状态刷新都跑
    check: async () => ({ ok: await ping(), detail }), // 真实测，用户点「检测」才跑
  }))
})
```

两个钩子都可选：只给 `configured` 的卡出「已配置/未配置」，给 `check` 的才有「检测」按钮。不注册的连接器只显示安装/启用态。`ctx.inject` 保证激活顺序无关，mino-connectors 未装时连接器照常工作只是不上报。

已接探针的连接器（55）：calendar、mail、wechat、qq、scrcpy、localsend、contacts、health、docs、files-search、cloud、photos、music、notion、qq-meeting（凭据判据）、connector-bills（vendored DEG）、semsearch（CFG_PATH 判据）、asr/ytdlp（引擎探测）、credcheck（凭据文件存在面）、browser-history/webwatch/collab（扫描目标存在面）、poster（浏览器 exe 面）、car/chat-export/collections/company/corpus/edu/footprints/game/gov/ime/invoice/jobs/meeting/note-import/orders/qzone/records/travel/vault（产物文件判据）及 backup/dev-activity/gzh/kids-album/legacy/local-inventory/memorial/ocr/old-disk/portfolio/engine-assist/translate（零配置即报）。

`configured` 语义按类分级：凭据型=凭据字段齐备；引擎型=可执行文件可解析；导入型=本机已产出 db/csv/md 产物；扫描型=扫描目标存在；零配置型恒真。`check` 为可选实测（mail IMAP 拨测、calendar CalDAV PROPFIND、scrcpy adb devices）。

## 路由

- `GET /mino-connectors/api/catalog` → `{ ok, market, bundles }`——市场条目与 bundle 事实直通官方 `/types` 负载（`MarketListingEntry`/`BundleInfo`），`status` 分源报 `ok/partial/absent/no-index/error`
- `GET /mino-connectors/api/status` → `{ ok, probes }`
- `POST /mino-connectors/api/check` `{name}` 单测 / `{all:true}` 全测
- `POST /mino-connectors/api/install` `{name, approvedBuilds?}` → 官方 `installBundle(spec, {expected:{name,version}, approvedBuilds?})` 代理；pnpm 拦下依赖构建脚本时回 `pendingBuilds`（官方供应链闸），客户端回填 `approvedBuilds` 重试即官方批准流——不自动放行
