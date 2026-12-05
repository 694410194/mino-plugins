import type { BundleInfo } from '@deepseek-ai/dsh-plugin-manager/types';
import type { MarketListingEntry, MarketSearchResult } from '@deepseek-ai/dsh-plugin-market/types';
export interface ConnectorStatus {
    /** 该连接器有没有注册探针。 */
    reported: boolean;
    /** configured() 结论；没提供钩子或算挂为 null。 */
    configured: boolean | null;
    /** 最近一次 check() 缓存；从未测过为 null。 */
    check: {
        ok: boolean;
        detail?: string;
        at: string;
    } | null;
    /** 正在实测中。 */
    checking: boolean;
}
export type CatalogMarket = {
    status: 'ok' | 'partial';
    indexUrl: string;
    entries: MarketListingEntry[];
    categories: MarketSearchResult['metadata']['categories'];
} | {
    status: 'absent' | 'no-index';
} | {
    status: 'error';
    detail: string;
};
export type CatalogBundles = {
    status: 'ok';
    rows: BundleInfo[];
} | {
    status: 'absent';
} | {
    status: 'error';
    detail: string;
};
