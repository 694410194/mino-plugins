/**
 * 「连接器」页的分组与显示名表。
 *
 * 分组按索引 metadata.category（conn-*）映射成 Today 式三面：
 * 聊天工具 / 连接设备 / 连接应用。NAME_MAP 给 conn-* 包中文显示名——
 * 索引 title 目前等于包名，等索引富化出真 title 后此表退兜底。
 */
/** 三个分组（渲染序）。 */
export declare const GROUPS: readonly ["chat", "device", "app"];
export type ConnectorGroup = typeof GROUPS[number];
/** 索引类目 → 分组。 */
export declare const GROUP_OF_CATEGORY: Record<string, ConnectorGroup>;
/** conn-* 包的中文显示名（无名时回退去前缀的包名）。 */
export declare const NAME_ZH: Record<string, string>;
/** 显示名：zh 查表，en 去前缀驼峰化。 */
export declare function displayName(name: string, zh: boolean): string;
