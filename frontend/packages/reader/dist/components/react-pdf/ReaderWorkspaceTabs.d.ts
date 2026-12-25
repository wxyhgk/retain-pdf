import { type ReactElement, type ReactNode } from "react";
import { SourceIcon } from "@retainpdf/icons";
import type { LiveTranslationState } from "../../shared/data/live-translation-state.js";
import type { StudyToggle } from "../../study/use-study-version.js";
export type ReaderWorkspaceView = "reading" | "compare" | "markdown" | "ai";
export type ReaderWorkspaceMode = "source" | "compare" | "translated";
export declare const READER_WORKSPACES: readonly [{
    readonly id: "source";
    readonly label: "原文";
    readonly Icon: import("@retainpdf/icons").Icon;
}, {
    readonly id: "compare";
    readonly label: "对照";
    readonly Icon: import("@retainpdf/icons").Icon;
}, {
    readonly id: "translated";
    readonly label: "译文";
    readonly Icon: import("@retainpdf/icons").Icon;
}];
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
    /** 这本书生成过学习版时，「译文」后面多一个「学习版」（study/use-study-version）。 */
    study?: StudyToggle | null;
};
export declare function liveTranslationStatusCopy(state: LiveTranslationState): string;
export declare function isReaderWorkspaceDisabled(input: {
    id: ReaderWorkspaceMode;
    documentReady: boolean;
    /** 「无可并排的最终译文」；有 live 译文时对照仍可开 */
    sourceViewOnly: boolean;
    liveTranslationAvailable: boolean;
}): boolean;
export type ReaderView = {
    key: ReaderWorkspaceMode | "study";
    label: string;
    Icon: typeof SourceIcon;
    active: boolean;
    disabled: boolean;
    /** 悬停的说明：不能用时是原因。 */
    title: string;
    pick: () => void;
};
/** 看哪一份：原文、对照、译文，生成过学习版时后面还有「学习版」。「书本」的顶栏、四个角、手机那条线画的是同一份。 */
export declare function readerViews({ mode, documentReady, sourceViewOnly, liveTranslation, onModeChange, study }: Pick<ReaderWorkspaceTabsProps, "mode" | "documentReady" | "sourceViewOnly" | "liveTranslation" | "onModeChange" | "study">): ReaderView[];
/** 翻译的进度（点它开关叠层）和跳到最新；翻完后换成「翻译完成 · 看对照」。「书本」的顶栏挂在页签右边，平时在书页区顶上单独一小条（ReaderCorners、ReaderLine）。 */
export declare function ReaderLiveStrip({ liveTranslation, completion }: Pick<ReaderWorkspaceTabsProps, "liveTranslation" | "completion">): ReactElement | null;
export declare function ReaderWorkspaceTabs(props: ReaderWorkspaceTabsProps): ReactElement;
//# sourceMappingURL=ReaderWorkspaceTabs.d.ts.map