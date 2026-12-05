/**
 * mino-lore 的共享小组件：时钟 hook、相对时间格式化、骨架屏、滚动落点高亮。
 * 纯展示 —— 数据都从 props 进来。
 */
import { Component, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
/** 与 LorePage.Translate 同形的本地声明——shared 不反向 import 页面组件。 */
export type TranslateFn = (key: string, params?: Record<string, string | number>) => string;
export declare function useNow(): number;
export declare function pad2(n: number): string;
/** HH:mm 本地时间。 */
export declare function hhmm(isoOrMs: string | number | undefined): string;
/** YYYY-MM-DD 本地日期键（与 host dayKey 一致）。 */
export declare function dayKey(d: Date): string;
/** 动态卡按 Today 的简报批次分桶：晨间（05-12）/下午（12-18）/晚间（18-05）。 */
export declare function batchOf(iso: string): 'morning' | 'afternoon' | 'evening';
/** 相对时间（本地化）：刚刚 / N 分钟前 / N 小时前 / M/D HH:mm（跨天带日期）。 */
export declare function relTime(iso: string, nowMs: number, t: TranslateFn): string;
/** 任务时长：Ns / N分Ns / N时N分Ns。 */
export declare function durationText(ms: number): string;
/** 区块加载骨架屏（Today skeleton 对应物）：role=status + aria-busy + shimmer 行。 */
export declare function Loading({ label, rows }: {
    label: string;
    rows?: number;
}): import("react/jsx-runtime").JSX.Element;
/**
 * scrollToSection 深链状态机（Today 复刻，today-feed-deepdive §4）：
 * 32ms tick 找目标——目标在场但停泊（data-batch-state="pending"，场外 -10000px）
 * 就先调批次激活器 forceReveal 原子挂载（跳过入场动画），下个 tick 布局稳定后再滚；
 * 找到 → scrollIntoView → data-lore-section-highlight 置位 1600ms；
 * 任何用户滚动意图（wheel/touchstart/方向键/PageUp/PageDown/Home/End/空格）立即取消。
 * 总预算 25s。数据面无分页游标（api.summary 全量返回），不存在 fetchNextPage 分支。
 */
export interface ScrollTarget {
    id?: string;
    batchId?: string;
}
export declare function registerBatchActivator(fn: (batchId: string) => boolean): () => void;
export declare function scrollToSection(target: ScrollTarget, behavior?: ScrollBehavior): void;
/**
 * Today 卡片的指针追光（解包 TOHVBq 协议）：pointer 相对卡心求方位角写
 * --cursor-angle，按到最近边的归一化距离写 --edge-proximity（>0.3 才显光，
 * 离开归零）。事件挂在卡根元素上，CSS 里 .edgeLight 子层消费这两个 var。
 */
export declare function edgeGlowHandlers<E extends HTMLElement>(): {
    onPointerMove: (e: ReactPointerEvent<E>) => void;
    onPointerLeave: (e: ReactPointerEvent<E>) => void;
};
/** 指标色阶（Today F-02 实读值）：<=0或非数 → 灰，<30 → 橙，<=60 → 蓝，>60 → 青。 */
export declare function metricColor(value: number): string;
/** 尝试把 metric 卡 value 解析成数字（「86」/「86.5」/「-3」都算，带单位的返回 null）。 */
export declare function metricNumber(value: string): number | null;
/**
 * 卡片级错误边界（Today data-today-card-fallback 对应物）：
 * 单卡渲染挂掉不炸整个信息流，局部显示兜底 + 重试。
 */
interface CardBoundaryProps {
    t: TranslateFn;
    children: ReactNode;
}
interface CardBoundaryState {
    failed: boolean;
}
export declare class CardBoundary extends Component<CardBoundaryProps, CardBoundaryState> {
    state: CardBoundaryState;
    static getDerivedStateFromError(): CardBoundaryState;
    render(): ReactNode;
}
export {};
