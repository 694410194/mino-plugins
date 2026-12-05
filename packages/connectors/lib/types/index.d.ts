/**
 * mino-connectors Host 半：连接器状态缝 + 「连接器」设置页的数据路由。
 *
 * - `ctx.provide('mino-connectors')`：连接器插件自报状态的注册表——
 *   各 conn-* 插件 `ctx.get('mino-connectors')?.register(包名, probe)`，
 *   probe 两个钩子全可选：`configured()`（配置齐没齐，便宜调用）与
 *   `check()`（实测连通一次，真请求）。没注册的卡只显示安装/启用态。
 * - 路由：`GET /mino-connectors/api/status` 全量状态（configured 实时算、
 *   check 读缓存）；`POST /mino-connectors/api/check` 实测一个或全部。
 */
import type { Context } from '@deepseek-ai/cordis';
export type { ConnectorStatus } from './contracts.ts';
export declare const name = "mino-connectors";
/** 连接器自报的探针：两个钩子都可选，全缺省的卡只出安装态。 */
export interface ConnectorProbe {
    /** 配置齐没齐（凭据/数据文件/引擎）。必须便宜——每次 status 全量调用。 */
    configured?: () => boolean | Promise<boolean>;
    /** 实测连通一次（真请求/真探测）。ok=false 时 detail 给一句白话原因。 */
    check?: () => Promise<{
        ok: boolean;
        detail?: string;
    }>;
}
export declare function apply(ctx: Context): void;
