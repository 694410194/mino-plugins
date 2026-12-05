/**
 * mino-lore 宿主半：自有 JSON 存储 + /mino-lore/api/* 路由 + 两个模型工具。
 *
 * - `lore_post`：模型把「做完了什么 / 值得留意什么」投到用户的「小本本」页；
 * - `diary_write`：模型往某天的日记里写一条。
 * 页面数据（动态、定时任务、日记）由本插件自己的路由聚合；记忆系统由
 * dsh-mnemon 全权管理（它的 Memory System 面板），本插件只放入口深链。
 */
import type { Context } from '@deepseek-ai/cordis';
export declare const name = "mino-lore";
export declare const inject: string[];
export declare function apply(ctx: Context): void;
