/**
 * mino-connectors 客户端数据面：全部走本插件 Host 路由。
 * 市场条目与 bundle 事实的类型直通官方 `/types` 导出——本包不重述官方字段。
 */
import type { ConnectorStatus, CatalogMarket, CatalogBundles } from '../contracts.ts';
export type { ConnectorStatus, CatalogMarket, CatalogBundles } from '../contracts.ts';
export declare function fetchStatus(): Promise<Record<string, ConnectorStatus>>;
export declare function postCheck(name: string): Promise<{
    ok: boolean;
    detail?: string;
    at: string;
} | null>;
export declare function postCheckAll(): Promise<Record<string, ConnectorStatus>>;
export interface CatalogPayload {
    ok: boolean;
    market: CatalogMarket;
    bundles: CatalogBundles;
}
export declare function fetchCatalog(): Promise<CatalogPayload>;
export interface InstallResult {
    ok: boolean;
    application?: string;
    version?: string;
    error?: string;
    /** 被 pnpm 拦下的构建脚本名——回填 approvedBuilds 重试即官方批准流。 */
    pendingBuilds?: string[];
    approvedBuilds?: string[];
}
export declare function postInstall(name: string, approvedBuilds?: readonly string[]): Promise<InstallResult>;
/** pluginNavigation 缝（ui-plugin-manager 提供；缺席=没装插件管理器，跳按钮降级隐藏）。 */
export interface PluginNavigationFace {
    openBundle(packageName: string): void;
    openList(): void;
}
