import { type RefObject } from "react";
import { type ReaderZoomFrame } from "./use-reader-zoom.js";
import { type ReaderSpread } from "../shared/state/reader-spread.js";
import type { PageRowHeights } from "../pdf/usePageRowSync.js";
import type { ReaderMode, ReaderSessionState } from "./use-reader-session.js";
import type { ProtectedPdfFile } from "../pdf/useProtectedPdfFile.js";
import type { ReaderPaneModel } from "./use-reader-pane-model.js";
import { type ReaderRegion } from "../shared/data/reader-regions.js";
import { type RevisedBlocks } from "./use-reader-revised-blocks.js";
import type { LiveTranslationState } from "../shared/data/live-translation-state.js";
/** 跳到某一段后那一段亮多久：页还在画的那一两秒也算在里面，太短就看不到（读书走查 9）；最后一秒淡出（react-pdf.css）。 */
export declare const CITATION_HIGHLIGHT_MS = 4500;
/**
 * 无 region 命中时的页码回退：区分 0 基与 1 基来源再换算。
 * - number：视为 0 基 page_idx，+1；
 * - page_idx（0 基）：+1；
 * - page（1 基）：直用，page_idx 缺席时才看它；
 * - 非法/缺席返回 null。
 */
export declare function resolveReaderAnchorFallbackPage(target: ReaderAnchorTarget): number | null;
export type ReaderAnchorTarget = number | {
    page_idx?: number;
    page?: number;
    block_id?: string;
    image_url?: string;
    snippet?: string;
};
export type ReaderReactController = {
    session: ReaderSessionState;
    boot: ReaderSessionState["boot"];
    sourceOnly: boolean;
    mode: ReaderMode;
    userZoom: number;
    /** 没自己调过时的默认大小；调过是 null。 */
    autoZoom: number | null;
    onZoomChange: (zoom: number) => void;
    /** 回到默认大小（不再记着自己调过的）。 */
    resetZoom: () => void;
    /** 外壳量好以后告诉这里：是不是两页并排、默认多大（comfortZoom）。 */
    setZoomFrame: (frame: ReaderZoomFrame) => void;
    /** 双页：用户选的、眼前真的按哪种排（对照、窄了是 off）、开关。 */
    spread: ReaderSpread;
    layoutSpread: ReaderSpread;
    toggleSpread: () => void;
    shell: {
        bindShell: (node: HTMLDivElement | null) => void;
        shellEl: HTMLElement | null;
        shellWidth: number;
        /** 右边钉着旁注时让出多宽、放不放得下（use-reader-shell）。 */
        notesRoom: number;
        notesFit: boolean;
        shellRef: RefObject<HTMLDivElement | null>;
    };
    panes: ReaderPaneModel;
    sessionFiles: {
        sourceUrl: string;
        translatedUrl: string;
        sourceFile: ProtectedPdfFile | null;
        translatedFile: ProtectedPdfFile | null;
    };
    rowHeights: PageRowHeights;
    currentPage: number;
    goToPage: (page: number, pane?: "source" | "translated") => void;
    activeRegion: ReaderRegion | null;
    jumpToAnchor: (target: ReaderAnchorTarget, pane?: "source" | "translated") => void;
    setModeKeepingPage: (next: ReaderMode) => void;
    showHud: boolean;
    download: ReaderSessionState["download"];
    /** stable local persistence scope for reading position/layout */
    viewStateKey: string;
    liveTranslation: LiveTranslationState;
    liveTranslationAvailable: boolean;
    /** 改过的块（阅读页块编号 → 改过几次），译文栏画标记用。 */
    revisedBlocks: RevisedBlocks;
};
export declare function shouldTrackLiveTranslation(input: {
    jobId: string;
    sourceUrl: string;
    workflow: string;
}): boolean;
export declare function shouldEnableLiveTranslation(input: {
    jobId: string;
    sourceUrl: string;
    translatedUrl: string;
    jobStatus: string;
    workflow: string;
}): boolean;
/** notesPinned：右边钉着旁注（use-side-pins）。 */
export declare function useReaderReactController(notesPinned?: boolean): ReaderReactController;
//# sourceMappingURL=use-reader-react-controller.d.ts.map