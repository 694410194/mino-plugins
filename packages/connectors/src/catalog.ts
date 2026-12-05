/**
 * 「连接器」页的分组与显示名表。
 *
 * 分组按索引 metadata.category（conn-*）映射成 Today 式三面：
 * 聊天工具 / 连接设备 / 连接应用。NAME_MAP 给 conn-* 包中文显示名——
 * 索引 title 目前等于包名，等索引富化出真 title 后此表退兜底。
 */

/** 三个分组（渲染序）。 */
export const GROUPS = ['chat', 'device', 'app'] as const
export type ConnectorGroup = typeof GROUPS[number]

/** 索引类目 → 分组。 */
export const GROUP_OF_CATEGORY: Record<string, ConnectorGroup> = {
  'conn-im': 'chat',
  'conn-ai': 'chat',
  'conn-device': 'device',
  'conn-browser': 'device',
  'conn-mail': 'app',
  'conn-health': 'app',
  'conn-docs': 'app',
  'conn-finance': 'app',
  'conn-media': 'app',
  'conn-social': 'app',
  'conn-reading': 'app',
  'conn-travel': 'app',
  'conn-system': 'app',
}

/** conn-* 包的中文显示名（无名时回退去前缀的包名）。 */
export const NAME_ZH: Record<string, string> = {
  'mino-connector-asr': '语音转写',
  'mino-connector-backup': '手机备份',
  'mino-connector-browser-history': '浏览器历史',
  'mino-connector-calendar': '日历',
  'mino-connector-car': '车况记录',
  'mino-connector-chat-export': '聊天记录',
  'mino-connector-cloud': '云端账号',
  'mino-connector-collab': '协同办公',
  'mino-connector-collections': '收藏夹',
  'mino-connector-company': '企业信息',
  'mino-connector-contacts': '通讯录',
  'mino-connector-corpus': '语料总库',
  'mino-connector-credcheck': '凭据自检',
  'mino-connector-dev-activity': '开发活动',
  'mino-connector-docs': '本地文档',
  'mino-connector-edu': '教育记录',
  'mino-connector-engine-assist': '引擎代办',
  'mino-connector-files-search': '文件检索',
  'mino-connector-footprints': '足迹',
  'mino-connector-game': '游戏数据',
  'mino-connector-gov': '政务记录',
  'mino-connector-gzh': '公众号文章',
  'mino-connector-health': '健康数据',
  'mino-connector-ime': '输入法词库',
  'mino-connector-invoice': '发票',
  'mino-connector-jobs': '求职记录',
  'mino-connector-kids-album': '孩子相册',
  'mino-connector-legacy': '数字资产',
  'mino-connector-local-inventory': '本机资产',
  'mino-connector-localsend': '文件传输',
  'mino-connector-mail': '邮件',
  'mino-connector-meeting': '会议纪要',
  'mino-connector-memorial': '纪念册',
  'mino-connector-music': '歌单',
  'mino-connector-note-import': '笔记导入',
  'mino-connector-notion': 'Notion',
  'mino-connector-ocr': '截图识别',
  'mino-connector-old-disk': '旧盘体检',
  'mino-connector-orders': '电商订单',
  'mino-connector-photos': '相册',
  'mino-connector-portfolio': '行情持仓',
  'mino-connector-poster': '报告海报',
  'mino-connector-qq': 'QQ 消息',
  'mino-connector-qqmeeting': '腾讯会议',
  'mino-connector-qzone': 'QQ 空间',
  'mino-connector-records': '万能记录',
  'mino-connector-scrcpy': '安卓手机',
  'mino-connector-semsearch': '语义检索',
  'mino-connector-translate': '翻译',
  'mino-connector-travel': '出行票据',
  'mino-connector-vault': '密码库',
  'mino-connector-webwatch': '网页关注',
  'mino-connector-wechat': '微信',
  'mino-connector-ytdlp': '视频下载',
  'mino-im': '即时消息',
  'mino-bridge': '远程桥',
  'mino-qq-link': 'QQ 互通',
  'mino-qqbot': 'QQ 机器人',
  'mino-qq-console': 'QQ 遥控器',
  'mino-aurabot': 'Aurabot',
  'mino-chat-import': 'AI 会话导入',
}

/** 显示名：zh 查表，en 去前缀驼峰化。 */
export function displayName(name: string, zh: boolean): string {
  if (zh && NAME_ZH[name] !== undefined) return NAME_ZH[name]
  return name.replace(/^(?:mino-connector-|mino-|dsh-|@[^/]+\/)/, '')
}
