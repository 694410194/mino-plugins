import { type FeedItem, type ScheduleCard, type Summary } from './api.ts';
import type { LoreActions, LorePageProps, Translate } from './LorePage.tsx';
/** 定时任务列表：小本本页 strip 与任务页「定时任务」段共用。limit=预览条数（对齐 day-in-progress 的 3+more）。 */
export declare function ScheduleList({ cards, t, onChanged, limit, actions }: {
    cards: ScheduleCard[];
    t: Translate;
    onChanged: () => void;
    limit?: number;
    actions: LoreActions;
}): import("react/jsx-runtime").JSX.Element;
export declare function FeedTab({ t, summary, onChanged, onPatchItem, actions, renderSlot, refreshing }: {
    t: Translate;
    summary: Summary | null;
    onChanged: () => void;
    onPatchItem: (id: string, patch: Partial<FeedItem> | null) => void;
    actions: LoreActions;
    renderSlot?: LorePageProps['renderSlot'];
    refreshing?: boolean;
}): import("react/jsx-runtime").JSX.Element;
