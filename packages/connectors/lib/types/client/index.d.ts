/**
 * mino-connectors 客户端半：设置导航注册「连接器」section + 导航图标。
 *
 * settings.section / settings.section.icon 两个座位都走 ctx.slots.inject——
 * 设置壳没声明座位时插件安静缺席。页面数据全走本插件 Host 路由，
 * remote 零注入；跳插件页用官方 pluginNavigation 缝（ctx.inject 可选注入，
 * provide 晚到/撤离都不拖垮本插件）。
 */
import type { Context } from '@deepseek-ai/cordis';
export declare const inject: string[];
export type Translate = (key: string, params?: Record<string, string | number>) => string;
export declare function apply(ctx: Context): void;
