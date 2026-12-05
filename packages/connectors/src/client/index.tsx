/**
 * mino-connectors 客户端半：设置导航注册「连接器」section + 导航图标。
 *
 * settings.section / settings.section.icon 两个座位都走 ctx.slots.inject——
 * 设置壳没声明座位时插件安静缺席。页面数据全走本插件 Host 路由，
 * remote 零注入；跳插件页用官方 pluginNavigation 缝（ctx.inject 可选注入，
 * provide 晚到/撤离都不拖垮本插件）。
 */
import type { Context } from '@deepseek-ai/cordis'
import type { LocalizedText } from '@deepseek-ai/dsh-package-manifest'
import { ConnectorsPage } from './ConnectorsPage.tsx'
import { ConnectorsIcon } from './ConnectorsIcon.tsx'
import { en, zh, type CopyKey } from './locales.ts'
import type { PluginNavigationFace } from './api.ts'

export const inject = ['slots', 'locale']

const NS = 'mino-connectors'
const SECTION_ID = 'connectors'
/** 设置导航序：账号（-10)…插件（15) 之间，连接器排在插件页前面。 */
const SECTION_ORDER = 12

export type Translate = (key: string, params?: Record<string, string | number>) => string

interface SlotsFace {
  inject(key: string, callback: () => (() => void) | void): () => void
  register(options: Record<string, unknown>, component: unknown): () => void
}

interface LocaleFace {
  register(ns: string, dicts: Record<string, Record<string, string>>): () => void
  bind(ns: string): Translate
  /** 官方 LocalizedText 解析（manager-store 同款 `ctx.locale.resolveText`）。 */
  resolveText?(text: LocalizedText): string
}

export function apply(ctx: Context): void {
  const slots = ctx.get('slots') as SlotsFace | undefined
  const locale = ctx.get('locale') as LocaleFace | undefined
  if (slots === undefined) return

  let t: Translate = (key, params) => {
    const dict = zh as Record<string, string>
    let s = dict[key] ?? key
    if (params) for (const [k, v] of Object.entries(params)) s = s.replace(`{${k}}`, String(v))
    return s
  }
  if (locale !== undefined) {
    ctx.effect(() => locale.register(NS, { zh, en }), 'mino-connectors: dictionaries')
    const bound = locale.bind(NS)
    t = (key, params) => bound(key as CopyKey, params)
  }
  const resolveText = (text: LocalizedText | undefined): string =>
    text === undefined ? '' : (locale?.resolveText?.(text) ?? '')

  // 官方可选注入：pluginNavigation 由 ui-plugin-manager 在主面板注册时 provide，
  // 到达与撤离都更新引用；从未来过则 getNav() 恒 undefined，管理按钮静默不跳。
  let nav: PluginNavigationFace | undefined
  ctx.inject(['pluginNavigation'], (scoped) => {
    nav = scoped.get('pluginNavigation') as PluginNavigationFace | undefined
    return () => { nav = undefined }
  })

  ctx.effect(() =>
    slots.inject('settings.section', () =>
      slots.register({
        name: 'settings.section',
        id: SECTION_ID,
        order: SECTION_ORDER,
        label: () => t('nav.title'),
        locale: NS,
        inject: () => ({
          getNav: () => nav,
          resolveText,
          t,
          // 当前文案面是中文主场：绑定的字典是 zh 时给中文名表。
          zh: t('nav.title') === '连接器',
        }),
      }, ConnectorsPage)))

  ctx.effect(() =>
    slots.inject('settings.section.icon', () =>
      slots.register({
        name: 'settings.section.icon',
        id: SECTION_ID,
        locale: NS,
      }, ConnectorsIcon)))
}
