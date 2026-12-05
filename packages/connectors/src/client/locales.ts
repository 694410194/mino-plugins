/** mino-connectors 文案表（zh 主场，en 兜底）。 */

export type CopyKey =
  | 'nav.title'
  | 'page.title'
  | 'page.subtitle'
  | 'group.chat'
  | 'group.device'
  | 'group.app'
  | 'group.local'
  | 'state.loading'
  | 'state.error'
  | 'state.retry'
  | 'state.empty'
  | 'state.marketDown'
  | 'state.noIndex'
  | 'state.unreachable'
  | 'state.partial'
  | 'chip.installed'
  | 'chip.disabled'
  | 'chip.notInstalled'
  | 'chip.update'
  | 'chip.configured'
  | 'chip.unconfigured'
  | 'chip.reachable'
  | 'chip.unreachable'
  | 'chip.checking'
  | 'chip.unchecked'
  | 'act.install'
  | 'act.installing'
  | 'act.manage'
  | 'act.check'
  | 'act.checkAll'
  | 'act.update'
  | 'note.installed'
  | 'note.installFailed'
  | 'note.pendingBuilds'
  | 'act.approveRetry'
  | 'note.noProbes'
  | 'cat.conn-im'
  | 'cat.conn-ai'
  | 'cat.conn-device'
  | 'cat.conn-browser'
  | 'cat.conn-mail'
  | 'cat.conn-health'
  | 'cat.conn-docs'
  | 'cat.conn-finance'
  | 'cat.conn-media'
  | 'cat.conn-social'
  | 'cat.conn-reading'
  | 'cat.conn-travel'
  | 'cat.conn-system'

export const zh: Record<CopyKey, string> = {
  'nav.title': '连接器',
  'page.title': '连接器',
  'page.subtitle': '把数据源和设备接进来，她才知道得更多。',
  'group.chat': '连接聊天工具',
  'group.device': '连接设备',
  'group.app': '连接应用',
  'group.local': '已装在本机',
  'state.loading': '正在读取连接器目录…',
  'state.error': '连接器目录读取失败，请重试。',
  'state.retry': '重试',
  'state.empty': '这个分组还没有可用的连接器。',
  'state.marketDown': '插件市场暂时不可用，只能看到本机已装连接器的状态。',
  'state.noIndex': '插件市场还没配置索引源，连接器目录读不到。已装的在下面照常管理。',
  'state.unreachable': '索引源现在连不上，目录没读到。检查网络后重试。',
  'state.partial': '部分类目没读到，目录可能不全。',
  'chip.installed': '已连接',
  'chip.disabled': '已停用',
  'chip.notInstalled': '未连接',
  'chip.update': '可更新',
  'chip.configured': '已配置',
  'chip.unconfigured': '未配置',
  'chip.reachable': '连通',
  'chip.unreachable': '连不通',
  'chip.checking': '检测中',
  'chip.unchecked': '未检测',
  'act.install': '连接',
  'act.installing': '连接中…',
  'act.manage': '管理',
  'act.check': '检测',
  'act.checkAll': '全部检测',
  'act.update': '更新',
  'note.installed': '已装好，去插件页完成配置。',
  'note.installFailed': '安装失败：%s',
  'note.pendingBuilds': '这些依赖包要运行安装脚本：%s。批准后继续。',
  'act.approveRetry': '批准并重试',
  'note.noProbes': '装了之后回到这里检测连通。',
  'cat.conn-im': '聊天消息',
  'cat.conn-ai': 'AI 历史',
  'cat.conn-device': '设备家居',
  'cat.conn-browser': '浏览器',
  'cat.conn-mail': '邮件日历',
  'cat.conn-health': '健康记录',
  'cat.conn-docs': '文件云盘',
  'cat.conn-finance': '账单财务',
  'cat.conn-media': '影音相册',
  'cat.conn-social': '社媒收藏',
  'cat.conn-reading': '阅读笔记',
  'cat.conn-travel': '出行足迹',
  'cat.conn-system': '系统数据',
}

export const en: Record<CopyKey, string> = {
  'nav.title': 'Connectors',
  'page.title': 'Connectors',
  'page.subtitle': 'Connect data sources and devices so she knows more.',
  'group.chat': 'Chat tools',
  'group.device': 'Devices',
  'group.app': 'Apps',
  'group.local': 'On this machine',
  'state.loading': 'Loading the connector catalog…',
  'state.error': 'Could not load the connector catalog. Try again.',
  'state.retry': 'Retry',
  'state.empty': 'No connectors in this group yet.',
  'state.marketDown': 'Plugin market unavailable; only locally installed connectors show.',
  'state.noIndex': 'No market index configured, so the catalog is empty. Installed connectors still show below.',
  'state.unreachable': 'The index is unreachable right now. Check the network and retry.',
  'state.partial': 'Some categories failed to load; the catalog may be incomplete.',
  'chip.installed': 'Connected',
  'chip.disabled': 'Disabled',
  'chip.notInstalled': 'Not connected',
  'chip.update': 'Update',
  'chip.configured': 'Configured',
  'chip.unconfigured': 'Not configured',
  'chip.reachable': 'Reachable',
  'chip.unreachable': 'Unreachable',
  'chip.checking': 'Checking',
  'chip.unchecked': 'Unchecked',
  'act.install': 'Connect',
  'act.installing': 'Connecting…',
  'act.manage': 'Manage',
  'act.check': 'Test',
  'act.checkAll': 'Test all',
  'act.update': 'Update',
  'note.installed': 'Installed. Open its plugin page to finish setup.',
  'note.installFailed': 'Install failed: %s',
  'note.pendingBuilds': 'These dependencies run install scripts: %s. Approve to continue.',
  'act.approveRetry': 'Approve and retry',
  'note.noProbes': 'Install it, then come back to test connectivity.',
  'cat.conn-im': 'Messaging',
  'cat.conn-ai': 'AI history',
  'cat.conn-device': 'Devices & home',
  'cat.conn-browser': 'Browser',
  'cat.conn-mail': 'Mail & calendar',
  'cat.conn-health': 'Health',
  'cat.conn-docs': 'Files & drives',
  'cat.conn-finance': 'Finance',
  'cat.conn-media': 'Media & photos',
  'cat.conn-social': 'Social',
  'cat.conn-reading': 'Reading & notes',
  'cat.conn-travel': 'Travel',
  'cat.conn-system': 'System',
}
