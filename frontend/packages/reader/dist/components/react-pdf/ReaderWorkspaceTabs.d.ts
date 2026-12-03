import { type ReactElement, type ReactNode } from "react";
import type { LiveTranslationState } from "../../shared/data/live-translation-state.js";
export type ReaderWorkspaceView = "reading" | "compare" | "markdown" | "ai";
export type ReaderWorkspaceMode = "source" | "compare" | "translated";
export type ReaderWorkspaceTabsProps = {
    mode: ReaderWorkspaceMode;
    documentReady: boolean;
    /**
     * 「无可并排的最终译文」(sourceOnly || !translatedUrl)。
     * 与 FAB 的 sourceOnly（无 job）语义不同：禁对照/译文页签看这个。
     */
    sourceViewOnly?: boolean;
    onModeChange: (mode: ReaderWorkspaceMode) => void;
    liveTranslation?: {
        visible: boolean;
        state: LiveTranslationState;
        onToggle: () => void;
        /** 最近译好的那一页（1 起）和跳过去的办法；已经在那一页、或没有时不显示按钮。 */
        latestPage?: number | null;
        currentPage?: number;
        onJumpToLatest?: () => void;
    } | null;
    /** 这次看着它翻完了：顶栏左边换成「翻译完成 · 看对照」。 */
    completion?: {
        onOpenCompare: () => void;
    } | null;
    /** 左上角的胶囊：返回（2026-11-28 起顶栏不再占一行，浮在书页区上面：左上一颗胶囊、正上方页签）。 */
    start?: ReactNode;
    /** 「对照」后面紧跟的东西（对比版本的 ▾，ReaderBarTools place="compare"；只有一份译文时没有）。 */
    compareExtra?: ReactNode;
    /** 双页开关（2026-12-03）：只在原文、译文时画在页签最后；fits=false 是阅读区太窄，开着也照单页排。 */
    spread?: {
        on: boolean;
        fits: boolean;
        onToggle: () => void;
    } | null;
};
export declare function liveTranslationStatusCopy(state: LiveTranslationState): string;
export declare function isReaderWorkspaceDisabled(input: {
    id: ReaderWorkspaceMode;
    documentReady: boolean;
    /** 「无可并排的最终译文」；有 live 译文时对照仍可开 */
    sourceViewOnly: boolean;
    liveTranslationAvailable: boolean;
}): boolean;
export declare function ReaderWorkspaceTabs(props: ReaderWorkspaceTabsProps): ReactElement;
//# sourceMappingURL=ReaderWorkspaceTabs.d.ts.map