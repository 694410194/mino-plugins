# AGENTS.md

Mino 插件生态：全部走官方 `dsh.bundle` + `cordis.patch.yml` 组合，零内核改动。
包清单与接入清单见 [INTEGRATION.md](INTEGRATION.md)。

## 依赖的官方 DSH 契约（稳定性边界）

只依赖出现在生成文档（`docs/subsystems/*.md`、包 README）里的公开机制；
上游破坏它们要走公开 breaking-change 通道。已知不可依赖的内部细节列在每条后面。

- **`ctx.tools.register(def, { when })`**：每步装配前评估 `when`，false 时工具既不进
  schema 也不能 dispatch。同名工具**绝不注册第二份**：作用域注册按对象遮蔽全局注册，
  已入场工具按对象同一性校验 → 换对象即当场 `unknown tool`（fish-memory issue #15 根因）。
- **`ctx.on('agent/created')`**：serial、被 await、保证早于首次 prompt 组装。
  按会话挂载用它，**不要轮询 `agents.list()`**（fish-memory 0.5s tick 已删）。
- **`agent.ctx` 作用域注册**：section/context/listener 随 agent 作用域销毁自动回滚；
  但**插件卸载不会**回滚 agent 作用域上的注册 → 插件需自持 `mounted` 账做卸载清理。
- **`agent/disposed`**：agent 离开注册表后 emit，用于清理按实例记的账。
- 会话归属判定用 `session.header` 的 `agentPreset` / `origin` 等**持久化字段**
  （版本化最严），不要用运行时推断（内部会话/preset 会话过滤靠这个）。
- **`engines.dsh`**：安装/加载的版本闸门；未声明时回落 `peerDependencies` 里
  `@deepseek-ai/dsh-*` 区间的合取。维护策略：覆盖已验证的大版本线（如
  `>=0.2.2-alpha.1 <0.2.3`），新版本验证后扩线，不用版本豁免当长期手段。
- **`disabled: !!js`** 表达式可用于 cordis 行级条件合成（见 plugin-market 挂法）。
- **bundle patch 可 insert 官方包行**：`name: '@deepseek-ai/dsh-<pkg>'` 随宿主
  安装解析，与 plugweb patch 插 `plugin-market` 两行同机制。`mcp-*` 系列纯配置
  bundle 即此形态：每个包插一条 `dsh-mcp-client` 行（`serverName`/`transport`/
  stdio `command`/`args`/`env` 或 streamable-http `url`/`headers`），凭据走
  `env`/`headers` 里的 `!!js process.env.*`，未配时 `disabled: !!js` 整行停用。
- **`ctx.skills.registerProvider(create)`**：打包 skill 的公开缝。provider
  `{name, list→candidates, get→definition}` 同步注册即进 catalog；candidate 需
  `rank`+`locator`+`resourceBase`，`get` 每次实时重读文件。`skill-*` pack
  （模板 `templates/skill-pack`）rank 650 低于 bundled(600)，同名永远被
  用户/项目 skill 覆盖；provider 名取 package.json `name` 保证 per-layer 唯一。

## 插件市场与分发

官方栈：`plugin-market`（索引读取+兼容标注，服务无 HTTP 面，`detail-file`
是唯一路由）+ `ui-plugin-market`（Plugins 页 Discover 标签）+ `plugin-manager`
（`installBundle` 实际执行）+ `plugin_market` 工具（仅 Creator preset 子树注册）。
**dshmarket 保留**：官方栈索引只列 Mino 精选 40 个包，社区全量目录
（awesome-dsh-plugin 注册表，非 format-1）只有它能读——两者互补并存：
「发现」= 自有精选（mino.baby 通道），「插件市场」= 社区入口。
其附带的 backup（profile 配置导出）/drain/channels 为额外功能。

- 索引格式：`@deepseek-ai/dsh-plugin-market-index` format 1，单 JSON；
  安装目标**只接受** npm spec（含 per-version `registry`）或 commit 固定的
  `git+https` + `path:`，tarball 直链不是合法源。
- 生成器：`mino-agent/apps/plugin-market-generator`（官方，tsx 源码直跑：
  `pnpm exec tsx src/bin.ts --input <list> --output <index.json> --title <t>`），
  输入每行一个 npm 包名或公开 Git 仓 URL；Git 源按 workspace glob/`dsh.bundle`
  扫描包，**`private: true` 的包会被跳过**——private 在本仓的语义是"不进市场索引
  /不发 npm"（call=WIP；market 是内置随发行——桌面 profile bundle 层，不经过索引），
  workspace 排除走 `pnpm-workspace.yaml` 负向 glob。
- 发布物：`github.com/694410194/mino-plugin-index`（index.json + icons/，
  与源仓 mino-plugins 分离，产物不进源仓）。

### 网络可达性（中国大陆直连实测，2026-11）

| 通道 | 直连 | 用途 |
|---|---|---|
| github.com / raw.githubusercontent.com | **超时** | 不能当用户侧通道；开发 push 走本机代理 `127.0.0.1:7897`（`https_proxy=`） |
| cdn.jsdelivr.net（gh 镜像） | 可用 | **已接入**：Discover 第二源 `cdn.jsdelivr.net/gh/694410194/mino-plugin-index@main/index.json`（插件页市场下拉可切换；推 GitHub 后 `purge.jsdelivr.net` 刷缓存） |
| registry.npmjs.org / registry.npmmirror.com | 可用 | **npm 通道已开通**（账号 `wuyangji`，granular token bypass-2FA 在 `~/.npmrc`，~90 天有效期）。自家包发 npmjs → npmmirror 自动同步（分钟级），索引 per-version `registry` 填 npmmirror 即国内直连安装。git 通道保留为备份不退役。**第三方 npm 包已接入**（dsh-guizang-design）：`.index-input.txt` 直接写包名行，生成时带 `--registry https://registry.npmmirror.com/` |
| mino.baby | 可用 | **正式归宿（第一源）**：`mino.baby/plugins/index.json` + `/git/<name>` 每插件 bare 仓 smart-HTTP（git-http-backend）安装通道。⚠ 镜像不对称：jsdelivr 只镜像索引（图标相对路径自动连带），**安装仍走 mino.baby/git**——安装通道的冗余要 npm 才解得了 |

## 发布链（刚性顺序，勿跳步）

发布现有插件的运行修复时先核官方市场的实际更新条件：相同 Git 来源且新版本经 semver 比较高于已装版本。只更新 commit 不会提示升级。使用 npm version 更新确有运行改动的既有包，预发布包保持预发布；生成目录后逐项核对版本递增及来源不变，再通过规范发布器公开。开发工具变更不能冒充插件运行修复，未改运行内容的包不为凑数升版。

插件源码到用户可装之间是六段串联，任何一段没走完就停手 = 线上断链：

1. `git push origin main`（GitHub；直连 reset 时走 `127.0.0.1:7897` 代理）。
2. **dist 快照**：在干净的源码提交运行 `node eval/dist.mjs`，脚本在临时源码检出
   冻结安装依赖并重建可编译的包，
   检查声明为预构建的包，并用 npm 实际打出的包核对入口、许可证和客户端
   注册 ID。生成器只有在这些检查通过后才更新本地 `dist`。`dist` 是源码提交
   上的一条产物提交，父提交必须等于本次发布的源码 SHA。该提交只能新增规定目录
  下的产物文件，已被 Git 跟踪的源码和预构建输入必须保持原样。main 有构建相关
   变更必须重生成，再推送 `dist`。服务器拆分消费这个已验证的产物快照。
3. 服务器跑 `sudo bash /opt/mino/managed/scripts/build-plugin-git-repos.sh`：
   镜像 fetch GitHub → 全量重拆 `/var/www/git/<name>` 孤儿快照仓（源自
   `dist` 分支）。**重拆后全部快照 commit 失效**——索引里的旧 pin 立刻
   作废，下一步不可省。分裂脚本对 `main` 文件缺失的包打 WARN——
   看到 WARN 不许放行，先查产物是否进了 dist。
4. 工作站重生成索引：`plugin-market-generator` 跑 `eval/.index-input.txt`
   → `node eval/enrich-index.mjs <index.json>` 富化（内部过 `parseMarketIndex`
   校验）。跑前清 `eval/.plugin-market-cache/`，否则拿旧 clone 生成旧 pin；
   Windows 下 `TMP`/`TEMP` 指到 `D:\tmp\pmgtmp`（Node 读 TMP/TEMP，
   `TMPDIR` 是 POSIX 变量无效），杀软锁 Temp 会随机 EPERM 丢源——
   缓存累积成功源，反复重跑直到 `0 failed source(s)`；failed>0 的
   产物绝不可用（exit code 1）。
   清单混排两类源：`mino.baby/git/<name>`=自家包、`包名`=第三方 npm 包；
   含 npm 行时生成器必须带 `--registry https://registry.npmmirror.com/`。
   抽查：index 引用的每个 `icons/*` 文件必须已入库（@xmanrui/dsh-im 曾因漏交
   文件导致图标 404）；npm 条目须带 per-version `registry` 字段。
5. 将同一份索引与图标提交到 mino-deploy 的 `site/plugins/`，再从该仓运行
   `SRC_REF=<已核对的提交> bash scripts/sync.sh`。服务器使用已镜像的安装包发布目录：

   ```bash
   DEPLOY_REPO=/opt/mino/managed bash /opt/mino/managed/scripts/deploy-site.sh <安装包绝对路径> <版本> [已镜像的Mac安装包] --catalog
   ```

   `--catalog` 使用提交中的索引和图标重新生成页面，并核对本地 Git 安装源的 commit。
   服务器 `/var/www/mino-home/plugins/index.json`、`694410194/mino-plugin-index`
   仓和 mino-deploy 提交中的索引必须一致。第二索引仓推送后清理 jsDelivr 缓存。
6. `mino-plugin-releases` 手动 tgz 通道（`plugins-v*` tag）：非刚性但 docs
   页挂链接；`build-site.py` 里的 tag 必须指向已存在的 release——
   **先发 release 再改脚本**，顺序不能反。

### npm 通道（2026-11-05 开通）

- **发布账号**：`wuyangji`（npmjs 独立账号体系，不支持 GitHub 登录）。
  凭据 = granular access token + **bypass 2FA**（发布硬性要求：2FA 或
  bypass token 二选一，批量发必须 bypass）。token 落 `~/.npmrc`，
  过期/换 token 后 `npm config set //registry.npmjs.org/:_authToken=`。
- **发布脚本**：`node eval/publish-npm.mjs [--dry-run] [--only a,b]`——
  自动发现本仓拥有的非 `private` 包，从与当前源码 SHA 匹配的 `dist` 提交发布，
  逐包验证 npm 打包清单所含入口，幂等跳过已发版本，使用 `--ignore-scripts`
  和 `--tag latest`
  （prerelease 版本必需）。结果落 `eval/.publish-result.json`。
- **新账号限流是硬墙**：npmjs 对新账号 PUT 发布有严格速率限（首轮实测
  ~10 个后连续 E429，60-240s 退避仍不解）。纪律：**限速发布，包间距
  ≥60s，遇 E429 停手冷却 ≥10 分钟再续**；`npm view` 预检也会消耗额度，
  不要密集轮询。
- **版本纪律**：npm 版本不可覆盖——重发必须 bump version 且先
  `eval/dist.mjs` + `push dist`（产物真源），再 `publish-npm.mjs`。
  三者顺序：改码 → dist 快照 → npm 发布 → 索引 repin。
- **索引双通道现状**：`.index-input.txt` 中自家包暂留
  `mino.baby/git/<name>` 行（git 安装=备份通道），npm 全量验证可装后
  才换包名行——换行前必须用 `npm install <name>` 实测 tarball 含
  `cordis.patch.yml`+声明的 main 文件。
- **CI 首发通道**：`.github/workflows/npm-publish.yml`（workflow_dispatch，
  支持 `only`/`dry_run` 输入）在 GitHub runner 上跑同一脚本——全量首发
  走 CI（出口干净+官方正常发布者形态），日常增量可本机 `--only` 发。
  凭据=repo secret `NPM_TOKEN`。包全部上 registry 后用 `npm trust github`
  逐包配 trusted publisher（workflow 已预置 `id-token: write`），
  迁 OIDC 免 token——bypass-2FA 直发 2027-01 废弃前的既定迁移路线。
- **vendored 不可重建包**（browser/drawio/im/qqbot/task-board/voice）：
  用已验证的预构建产物生成 `dist`。npm 脚本在独立检出中读取该快照，
  不把构建文件回填到源码工作区。

配套红线：

- `/opt/mino/managed` 是 mino-deploy 的提交快照。运行服务器脚本前用
  `sync.sh` 同步选定提交，`SRC_REF` 默认为 `HEAD`。上传和部署校验完整提交文件清单。
- 常规官网发布沿用线上插件索引和图标。更新插件目录时显式传 `--catalog`，
  对照提交快照中的索引和图标，并检查线上发布结果。
- 推了 mino-plugins 却不打算当天走完整链，至少别让服务器跑拆分；
  跑了就必须把索引链走完。

## plugweb 测试档（全插件实测基座）

`$DSH_HOME\profiles\plugweb`（本机 `DSH_HOME=C:\Users\69441\.dsh`，默认根为 `~/.mino`）：29 个 file: tgz 依赖（全部 mino-* 插件
+ `@deepseek-ai/dsh-mino` 账号层 bundle）+ `cordis.patch.yml` 补丁层
（magpie provider、plugin-market 两行 insert、索引 URL）。

- **dsh-mino 是账号层**：platformOrigin `platform.mino.baby`、inference
  `api.mino.baby/v1`、关上游遥测。profile 的 bundles 声明必须在 dependencies
  里有对应 file: 依赖，否则 `cannot resolve profile bundle` 静默跳过该层。
- 驱动：`D:\tmp\mino-sdk\sdk-drive.mjs`（JSON-RPC stdio，spawn 自带
  `--no-open`；叠加 `--patch` overlay 实现插件开关组合）；探测集
  `probes-full.json`（14 条真实任务）；判读看 `request/header` 工具表、
  `tool/call`/`tool/result`、插件 stdout。
- **stdio 探针桥**：`sdk-jsonrpc-server` 只 inject `agents`+`workingDirectory`，
  可插进任意 profile（web 档共存无冲突）——给 plugweb patch 插
  `sdk-app-startup`(`profile: sdk`)+`sdk-jsonrpc-server`(`inject:
  [sdkAppStartup, loader]`) 两行即可对全插件树跑 JSON-RPC。`plugtest` 档只有
  `dsh-base` 没有 sdk-app → `initialize` 永不响应（timeout initialize）。
- **宿主机服务边界**：superagent/call 依赖 `sessionController`/
  `workspaceRegistry`/`agentPresets`/`webServer`——这些只有 web/desktop 档
  的 `dsh-web-app` bundle 提供；纯 stdio 档它们 pending 不激活是**设计使然**
  不是插件缺陷（待办：call/superagent 的 README 应写明宿主档位要求）。
- **会话持久路由**：session.header 记创建时刻的 provider/model；上游 provider
  没了后**每次 turn 都报 `NO_ADAPTER`**（call-router 实测踩中）。修法：删掉
  旧 session 让插件按当前默认重建；长期应让 call 支持 pin routerModel。
- **`~/.mino/sessions/<workspace>/` 下不能有非 session 目录**：扫描器校验
  header id vs 目录名，改名/杂物目录=「corrupt session log」→ dsh-workspace
  插件报错 → workspaceRegistry 永不 provide → sessionController 及全部下游
  （superagent/call/bridge/speak-up…）连锁 pending。备份移出 sessions 树。
  同样地，删 session 目录不解 `storages/workspace.json` 的归属账——一个
  session 被两个 workspace 同时认领会让 dsh-workspace 报
  `workspace domain is inconsistent` 并同样连环 pending。
- **SDK 会话只读全局工具层**（sdk server 不走 preset 组合）；web-app bundle
  里 `tool-fs`/`tool-fs-search`/`tool-bash`/`tool-pwsh`/`tool-skill` 等
  host-plane 行默认 `disabled: true`（preset realm 负责模型面）。要给探针
  会话文件/shell 工具，在 patch 里 `disabled: false` 放开即可——preset
  注册按对象遮蔽全局注册，web 会话不受影响。spawn env 另需
  `SSH_CONNECTION`（官方"远端启动"判据，禁开浏览器）和 `DSH_PRIMARY_RUNTIME`
  （`<install>/resources/runtime/primary-runtime`，供 workspace-dependencies）。
- **dsh-superagent 要 `stateDir`**（orchestrator sqlite/锁/worker 工作目录，
  schema 强制 `/^\/` 开头）：Windows 下用扩展长度路径
  `//?/C:/Users/.../state/superagent`——`/Users/...` 会按进程 cwd 盘符解析，
  从 D: 启动落到 `D:\Users\...`；锁是 proper-lockfile 进程内登记，
  清 stateDir 不能解"already held"，要找真占用或换路径。
- **测试纪律**：插件验收必须真实 agent 对话 + 原始事件流，不只看 UI 装载。
- **依赖完整性与本机无关（D91）**：构建配置文件（`tsdown.config.*` 等）的裸
  import 必须在该包**自己的** package.json 声明——本机能构建可能只是旧
  node_modules 残留顶着，CI 全新安装必炸。交付前跑：`grep -rhoP
  "(?<=from ')(?:[^./]|\.[^/])[^'"]*" packages/<pkg>/*.config.*` 与
  deps 比对差集为空。**workspace 排除包**（market/lore 等，根
  `pnpm-workspace.yaml` 负向 glob）各持独立 lockfile，根目录 install
  扫不到，要 `cd packages/<pkg>` 单独跑。
- **启动必须带 `--no-open`**（web-app 官方 flag，`dsh --profile plugweb --no-open`）：
  不带则每次 boot 弹默认浏览器攒一排 token 过期黑屏页（`DSH_SDK_NO_BROWSER`
  对 web 档无效）。新 token 见 stdout `dsh web: http://...?token=...`，
  旧 token 全部作废；浏览器黑屏先 Ctrl+Shift+R 硬刷再查 console。

### vstest 档部署纪律（2026-11-19 立，stale-tarball 事故后改 link: 直链）

`~/.mino/profiles/vstest` 的本地插件依赖**一律 `link:` 源码直链**（lore/brief/
call/voice-notes/calendar/mail/webwatch/content-ops/meeting-detect/cred-vault/
image/persona/market），**禁止 `file:` tarball 进开发档**。

- 事故教训：`file:` 依赖下每次 `pnpm install` 都用旧 tgz 重新解压覆盖
  node_modules——手工 `cp lib` 部署会被静默回滚，表现为路由/功能时有时无
  （calendar `/api/day` 曾两次启动结果不同）。link: 下源改+重建 lib 即部署，
  不存在这个环节。
- **入口 `node scripts/vstest.mjs`**：默认构建常用插件，可点名有构建脚本的包。
  插件以脚本所在仓为准，宿主默认为同级 `mino-agent`，可通过
  `--agent-dir` 或 `MINO_AGENT_DIR` 指定。使用与当前插件检出链接一致的 `DSH_HOME`，
  纯 JS 包改动用 `--no-build`。
- 宿主绑定本机回环，默认由系统分配端口。需要固定入口时传 `--port`，停止时使用
  与启动一致的路径和端口参数并加 `--stop`。重启、停止只请求本脚本持有的实例，
  其他监听者占用端口时退出。启动成功后打印当前登录 URL 和独立日志路径。
- **禁止**：手工 `cp`/`mklink` 进 `vstest/node_modules`、单独跑 `pnpm install`
  后不重打 tgz 就宣称部署完成、在 vstest 里保留 `file:` 本地包。
- `file:` tgz 只活在 plugweb 档和发布链——那里测的就是真实安装产物（能抓
  task-board 0.4.13 那种 tarball 缺 lib 的事故），vstest 的职责是开发环快迭代。
- task-board 等第三方 npm 包直接写 registry 版本号（`0.4.19`），别下 tgz 再 `file:`。

## 部署事实（mino-deploy）

mino-deploy 的已提交源码经 `scripts/sync.sh` 上传到 `/opt/mino/managed`。
`source-snapshot.py` 核对完整提交文件清单，部署脚本从该快照重建官网并原子发布。
`auto-sync-release.sh` 每 10 分钟检测 release 指纹，常规发布沿用线上插件目录。

**带宽方向不对称（实测 2026-11）**：工作站→服务器上行仅 ~80KB/s，
服务器→github 却是高速（212MB clone 约 2min，auto-sync cron 直连
api.github.com 0.02s）。**大文件只走 github→server 方向**：服务器用
`git clone/fetch` 或 release 资产下载自取，绝不从工作站 git push/scp
大负载。插件安装源即此模式：`/var/www/git/mino-plugins.git` bare 镜像
（服务器 fetch github + `update-server-info`）由
`build-plugin-git-repos.sh` 重拆成 `/var/www/git/<name>` 每插件单仓孤儿
快照，nginx `/git/` 只读 smart-HTTP（git-http-backend + fcgiwrap，
`fastcgi_read_timeout 600s`）对外，索引安装目标为
`git+https://mino.baby/git/<name>` commit 固定。
⚠ smart-HTTP 下 `objects/<sha>` 静态路径恒 404，不是缺对象的证据；
验证 pin 失效要用 `git fetch <url> <sha>` 看 `not our ref`。大仓
（pet 61M/skill-nature 35M 级）单次 pack 传输超 60s，市场生成器必须
`--timeout-ms ≥600000`；传输中段 `schannel: server closed abruptly`
= 服务端/中间层断流，重跑靠 `.plugin-market-cache` 累积成功源。

## 产品分层事实（全量实测结论）

- **本体默认开**：persona + mood + speak-up（作者体系内建协同）。
- **全开 28 插件 = 130 模型工具**（browser_* 已按 `when` 门控）：tavern 系 ~58、
  bili 三插件 ~43——重场景包应在 Plugins 页标注；pilot 属高危档（真实输入控制
  + 截图上云），QQ 通道三路互斥（qqbot / im-QQ / qq-link+aurabot）。

### 索引评测元数据管线（enrich-index）

重新生成 `index.json` 后**必须**重跑富化，否则 metadata 被生成器重置：
`node eval/enrich-index.mjs <index.json>`（标注源 `eval/catalog-annotations.json`，
评分与 EVAL.md 同步）。官方 `parseMarketIndex` 验证后才写出；
locale 键必须全小写（`zh-cn`，`zh-CN` 会炸）。

- format-1 官方扩展面：index 级 `metadata.{categories,labels,sortKeys}` 声明 +
  插件级 `metadata.{category,labels,sortKeys.<id>:number}`——**未知顶层字段会被
  parser 丢弃**，不要发明 `x-*` 字段。
- 官方 ui-plugin-market 实测消费：标签渲染成卡片 Tag、分类进过滤栏、
  `sortKeys` 支持按分排序（dsh-client-ui-plugin-market client.js 确认）。
- **第三方署名真相源=包 manifest**：索引卡片的作者/链接取
  `author`/`repository`/`homepage`。上游源包这三项必须指上游（脚本
  `scripts/attribute-upstream.py` 批量补登；homepage 已合法指包内路径
  的不动）；Mino 原创包不留 author 即可。annotation 的 labels 与生成器
  labels 在 enrich 里按集合合并，互不覆盖。
- **署名以包内 `NOTICE`/`LICENSE` 为实锤，不凭猜测**：vendor 进仓时
  NOTICE 记了真实上游（`Fork of/Derived from <url>`），比 GitHub 搜索
  猜出的仓名可靠——二批已更正三例凭猜错误：qq-console zjw0011→
  shenhua725、browser yuxianglin/dsh-bridge-browser(404)→
  omdsh-dev/dsh-browser、bili-live 仓改名 dsh-bili-danmaku-lite。
  repository.url 指上游时删掉 `repository.directory`（那是 monorepo
  子目录语义，上游仓没有该路径）。
- **署名禁止耦合**（2026-11-05 立）：`author`/`repository`/`homepage`
  只描述本包的真实归属——fork/derived 包指上游作者与上游仓（代码血缘
  即上游）；Mino 原创壳（connector 系、mcp-\* 壳、bills 等自写胶水）
  author 留空、repository 指 monorepo+directory、上游一律记进
  `mino.upstream`（官方血缘字段，索引/安装不消费）+ NOTICE/README，
  **不得把上游作者塞进 author 或把 repository 指向上游仓**——壳的
  代码不是上游写的。上游取值用包内实际消费物（npm 包名/仓路径），
  不猜。
- `site/plugins/index.json` 及图标随提交快照同步，显式目录发布时才成为线上索引。

## 版本策略（与官方解耦，但不破坏生态兼容）

- **运行时 fork**（`@deepseek-ai/dsh-*` 在 mino-agent 里）：固定形态
  `<upstream-ver>.mino.<n>`（如 `0.2.2-alpha.2.mino.1`）。**不能**换成纯自有
  版本线（1.0.0）：社区插件 peer 门按 installed 版本算区间合取，脱离上游
  tuple 会让全部插件 gate 失败。`.mino.N` 就是我们的版本段——每次 Mino
  运行时发布 +1，上游 base 升级时归 1。代价：精确版本 peer（`=x.y.z`）
  会失配——区间声明才是社区常态，目前 40 精选零命中。
- **mino-* 插件**：自有 semver，**不跟踪上游版本号**（`dsh-qq-link 1.5.0`
  这类镜像上游号是历史遗留，下次 bump 起走自有线）。上游 parity 写进
  `package.json` 的 `mino.upstream`（如 `"dsh-qq-link@1.5.0"`），供 drift
  追踪；索引/安装不消费它。
- **索引版本**：git commit-pinned，与包 version 无耦合；npm 通道启用后
  版本号才成硬约束。

## 产物解耦纪律（2026-11-05 立，取代初版"入库"口径）

- **main 零产物**：`src`+`build` 包的构建输出（lib/dist/plugin/native-dist）
  一律不入 main（.gitignore 保留+不 force-add）；产物唯一载体 = `dist`
  快照分支，由 `eval/dist.mjs` 生成。
- **vendored 无 src 包的 lib 是上游产物源**（不是构建耦合），继续跟踪。
- 需要外部归档补齐的预构建产物，在 `eval/prebuilt-artifacts.json` 记录唯一来源、
  源码树和客户端注册 ID 的派生方式。快照在临时目录还原，原始源码树变化或
  归档完整性不匹配即失败。源码检出的旧 `lib/` 不参与这些包的装配。
- **改了 src 必须同轮 `eval/dist.mjs` 重生成并 `push -f origin dist`**，
  否则服务器拆的还是旧快照=线上跑旧码。
- 漂移自查：在 `dist` 检出运行 `node eval/verify-dist.mjs`，重建源码包并检查产物差异。
- 已知无法源码重建的包（vendor 时构建配置缺失，产物经 dist 照常安装）：
  browser/drawio/im/qqbot/task-board/voice——上游补 vendor 时连构建
  配置一起拿（better-sidebar 已示范）。
- 服务器分裂脚本对 `main` 文件缺失的包打 WARN，看到 WARN 不许放行。

## 包身份分层纪律（2026-11-07 立，第三方改名事故）

第三方包统一改上游原名后，`cordis.patch.yml` 里**只有 `name:` 跟包名**，
其余字段各管各的，混改=事故：

- **`name:`** = 挂载的包名，必须等于 package.json `name`（含 scoped 名）。
- **`id:`** = 实例 id = settings 命名空间 + 用户 config 覆写键 +
  `configForms.get/whileServed` 的字面量。改名不改 id，否则用户已存配置
  变孤儿、设置卡失联。第三方包 vendored 时常已是上游风 id（dsh-*），
  保持原样。
- **`plugins.bundle.config` 的 `key:`** = bundle 包名（跟 name:）。
- **`plugins.row.config` 的 `key:`** = `包名#行id`。
- **client bundle `load({id:...})` 注册点** = 包名（arrive() 校验），
  vendored 成品 bundle 要 sed 同步。
- **`export const name`** = 插件服务名，第三方包跟上游名；pet 这类
  内部标识（helper 名/日志目录/路由/settings ns）不动。
- **去重守卫** `e.options.name === 'mino-x'` 保留旧名——升级期认老安装。
- `node scripts/verify-all.mjs --source-only` 验证包身份、补丁入口和许可证，
  并拦截宿主不读取的 `dsh.engines.dsh`。源码 CI 执行该检查，产物 CI
  对独立的 `dist` 提交检查其父提交与 npm 打包内容。
- **`mino.upstream` 字段** = 第三方包唯一判定口径：`publish-npm.mjs`
  按它排除（上游名不归我们发 npm）；排查第三方包也先查它。
- **批量改名必须按长度降序替换且校验词边界**——`mino-im` 是
  `mino-image` 前缀、`mino-voice` 是 `mino-voice-input` 前缀、
  `mino-skill-humanizer` 是 `-zh` 前缀，裸替换啃出过
  `@xmanrui/dsh-image`/`academic-humanizer-zh` 畸形名（已修）。

## 共享宿主 API 适配（2026-12-05）

- 两处及以上共享逻辑维护同一来源。独立分发包需要本地副本时，由 `templates/hostdeps.mjs` 和 `scripts/sync-hostdeps.mjs` 派生并校验，禁止逐包修补。工具声明与参数校验直接复用真实 `@deepseek-ai/dsh-tools.defineTool`，缺依赖明确失败，不自写协议替代实现。
- 宿主解析复用 Node `createRequire` 的包导出规则；来源限显式宿主配置、当前 Electron 安装、当前程序入口和插件自身。不得遍历其他用户档案或全局安装来碰运气取 SDK；打包布局变更须用真实安装包复验。
- 连接器 HTTP 的请求与响应类型复用 Node，JSON 流读取复用 raw-body 的字节上限和错误；Host 路由要求现有认证、声明方法，前后端共享同一契约。注册与在途检查按实例所有权处理，旧实例的卸载或回执不能覆盖新实例。
- 客户端构建的项目适配统一在 `scripts/client-plugin-config.ts`，直接复用 tsdown 与 Lightning CSS；包配置只传自己的稳定 ID 与配置 URL。`pnpm run test:clients` 在本地与 CI 同跑四个消费者的类型检查和实际构建，不能用“没有匹配项目”的退出成功代替构建通过。
