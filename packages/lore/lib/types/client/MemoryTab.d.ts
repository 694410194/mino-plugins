import type { LoreActions, Translate } from './LorePage.tsx';
export declare function MemoryTab({ t, actions, onShowVoice }: {
    t: Translate;
    actions?: Pick<LoreActions, 'newChat'>;
    onShowVoice?: () => void;
}): import("react/jsx-runtime").JSX.Element;
