import type { LocalizedText } from '@deepseek-ai/dsh-package-manifest';
import { type PluginNavigationFace } from './api.ts';
import type { Translate } from './index.tsx';
export interface ConnectorsPageProps {
    /** pluginNavigation 缝的活引用——provide 可能晚到，渲染时现取。 */
    getNav: () => PluginNavigationFace | undefined;
    /** 官方 LocalizedText 解析（ctx.locale.resolveText）。 */
    resolveText: (text: LocalizedText | undefined) => string;
    t: Translate;
    /** 注入的 zh 判定（locale.bind 拿不到语言代码时由注册处给定）。 */
    zh: boolean;
}
export declare function ConnectorsPage({ getNav, resolveText, t, zh }: ConnectorsPageProps): import("react/jsx-runtime").JSX.Element;
