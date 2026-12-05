/** 卡片底部的建议按钮：点一下把 prompt 发回给写卡片的会话。 */
export interface Suggestion {
    label: string;
    prompt: string;
}
/** 结构化卡体（自有 schema 枚举，不抄 Today manifest 字段名）：标题/正文之外的可视化载体。 */
export type FeedCardBlock = {
    type: 'list';
    items: string[];
} | {
    type: 'metric';
    value: string;
    unit?: string;
    delta?: string;
} | {
    type: 'metrics';
    items: {
        label: string;
        value: string;
    }[];
} | {
    type: 'progress';
    done: number;
    total: number;
    label?: string;
} | {
    type: 'bars';
    title?: string;
    items: {
        label: string;
        value: string;
        ratio: number;
        badge?: string;
        hot?: boolean;
    }[];
} | {
    type: 'grid';
    items: {
        title: string;
        text: string;
    }[];
} | {
    type: 'callout';
    title?: string;
    text: string;
};
/** 单块或多段叠加（Today 一张卡 = 正文 + 条形图 + 指标条 + 要点格 + 高亮框 自上而下叠）。 */
export type FeedCard = FeedCardBlock | {
    type: 'blocks';
    items: FeedCardBlock[];
};
/** 「小本本」动态卡片。kind: note=随手记 / result=做完的事 / moment=值得留意。 */
export interface FeedItem {
    id: string;
    kind: 'note' | 'result' | 'moment';
    title: string;
    body?: string;
    at: string;
    sessionId?: string;
    /** 来源小标签（会话、定时任务、随手记…），卡片右上角 chip。 */
    source?: string;
    suggestions?: Suggestion[];
    dismissed?: boolean;
    /** 生成方给的批次标签（如「早便条」「晚便条」）；同批卡片在 feed 里并成一组。 */
    batchId?: string;
    /** 生成批次的语义类别（Today 同款：morning_brief/evening_brief/diary 等）——决定批次标题与氛围，不传就用 batchId 原文。 */
    batchKind?: string;
    /** 用户置顶——组内排在最前。 */
    pinned?: boolean;
    /** 用户反馈信号；not_interested 同时意味着划掉。 */
    feedback?: 'up' | 'down' | 'not_interested';
    /** 「调整卡片」自由文本（Today briefFeedback.adjust 语义）：生成方按 source 聚合读取。 */
    adjustNotes?: string[];
    /** 结构化卡体；缺省就是普通文字卡。 */
    card?: FeedCard;
    /** 来源/引用小标签（文件名、出处短签）——卡片底部的引用丸。 */
    refs?: string[];
    /** 已读标记（ISO 时间）；缺省=未读，卡片上有未读点。 */
    read?: string;
    /** 事件归集的关联键（如 `appr:<session>:<id>`）——幂等去重 + 后续事件回找（审批 decided 划掉 asked 卡）。 */
    linkId?: string;
    /** 事件来源会话的 cwd（session.header.cwd，持久化字段）——按工作区分账的预留维度，先记后用。 */
    cwd?: string;
}
/** 「关注 X」追踪：用户点名的长期关注主题，绑一条宿主 schedule 定时去查。 */
export interface Watch {
    id: string;
    topic: string;
    prompt: string;
    /** 宿主 schedule 条目 id（schedule 服务缺失时为空——只记不跑）。 */
    scheduleId?: string;
    at: string;
    enabled: boolean;
}
export interface DiaryEntry {
    at: string;
    text: string;
    sessionId?: string;
}
export interface Diary {
    entries: DiaryEntry[];
    updatedAt: string;
}
export interface Store {
    items: FeedItem[];
    diaries: Record<string, Diary>;
    watches: Watch[];
    /** 专注模式：开着时主动型 preset 会话的模型调用被 llm/stream 闸安静短路。 */
    focus?: {
        on: boolean;
        since: string;
    };
}
export declare function loadStore(): Store;
export declare function saveStore(store: Store): void;
/** 本地日期键 YYYY-MM-DD（日记按本地日子归档）。 */
export declare function dayKey(date: Date): string;
/** 加一张动态卡片，返回它的 id。 */
export declare function addItem(store: Store, item: Omit<FeedItem, 'id' | 'at'> & {
    at?: string;
}): FeedItem;
/** 往某天的日记追加一条。date 缺省/非法时归今天。 */
export declare function addDiaryEntry(store: Store, date: string | undefined, text: string, sessionId?: string): {
    date: string;
    entry: DiaryEntry;
};
/** 删掉某天日记里的一条（按 at 精确匹配）。 */
export declare function deleteDiaryEntry(store: Store, date: string, at: string): boolean;
/** 登记一条「关注」追踪，返回它的 id。 */
export declare function addWatch(store: Store, watch: Omit<Watch, 'id' | 'at'>): Watch;
/** 按 id 摘一条 watch（返回被摘的，方便拿 scheduleId 去删宿主条目）。 */
export declare function removeWatch(store: Store, id: string): Watch | undefined;
