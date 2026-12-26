import { type ReactElement } from "react";
import type { ReaderAskAnchor, ReaderAskPort } from "../contracts/ask.js";
import type { ReaderMenuContext, ReaderMenuItem } from "../extensions/types.js";
import type { PdfOutlineNode } from "../pdf/pdf-outline.js";
import type { RegionPdfDocument } from "../pdf/RegionCanvas.js";
import { type ReaderMetadata, type ReaderRegion } from "../shared/data/reader-regions.js";
import { type AskMark } from "./use-ask-marks.js";
import type { MarginView } from "./margin-room.js";
import { type PageRect } from "../pdf/selection-bands.js";
import type { ReaderAnnotationsState } from "../annotations/annotations-state.js";
import type { ReaderNotesState } from "./notes/use-reader-notes.js";
import type { ReaderNote } from "../contracts/ask.js";
import type { JumpSource } from "../shared/types/reader-jump.js";
export { offerLabel, sameSpot } from "./ask-context.js";
export declare function useReaderAsk({ port, notes, documentId, jobId, versionId, regions, metadata, bookmarks, hoveredItemId, resetKey, goToPage, pageCount, editBlock, jumpToBlock, pdfDocuments, loadTranslatedPdf, currentPage, visibleMode, activePanel, panelHost, marginView, margin, bridge, }: {
    port: ReaderAskPort | null;
    /** 这本书的笔记（annotations/annotations-state 里开的那一份，笔记面板也用它）。 */
    notes: ReaderNotesState;
    documentId: string;
    jobId: string;
    versionId: string | null;
    regions: readonly ReaderRegion[];
    metadata: ReaderMetadata | null;
    bookmarks: readonly PdfOutlineNode[];
    /** 悬停框现在认出的块。 */
    hoveredItemId: () => string | null;
    resetKey: string;
    goToPage: (page: number, pane?: "source" | "translated", source?: JumpSource) => void;
    pageCount: number;
    /** 改这一块的译文（这本书现在不能改是 null）。 */
    editBlock: ((itemId: string, draft?: string) => void) | null;
    jumpToBlock: (itemId: string, pane?: "source" | "translated") => void;
    /** 各栏读好的 PDF（截图按要的清晰度重新画）。 */
    pdfDocuments: {
        source: RegionPdfDocument | null;
        translated: RegionPdfDocument | null;
    };
    /** 译文栏用 HTML 画时没有译文 PDF（pdfDocuments.translated 是 null）：截译文时现下一份，不从屏幕上截（屏幕的画布是底下的原文页）。 */
    loadTranslatedPdf?: () => Promise<RegionPdfDocument | null>;
    currentPage: () => number;
    visibleMode: "source" | "compare" | "translated";
    /** 阅读页右边停着的面板（Markdown）；刚停上时提问那一栏让给它（右边只停一个）。 */
    activePanel?: string | null;
    /** 阅读页右边停靠栏里放面板的元素：提问那一栏画进去。 */
    panelHost?: HTMLElement | null;
    /** 页边写不写得下（margin-room.ts）；开着哪一条、别的扩展能做的（考考我）。 */
    marginView: MarginView;
    margin: ReaderAnnotationsState["margin"];
    bridge: ReaderAnnotationsState["bridge"];
}): {
    marks: AskMark[];
    pointOf: (itemId: string | null, pane: "source" | "translated", page: number) => {
        x: number;
        y: number;
    };
    onMark: (mark: AskMark) => Promise<void>;
    onFollow: (before: readonly AskMark[]) => void;
    place: {
        live: import("./use-ask-place.js").LiveAsk;
        mark: string;
        margin: import("@retainpdf/ask/window").AskMarginPlace;
        progress: import("@retainpdf/ask/window").AskProgress;
        setProgress: import("react").Dispatch<import("react").SetStateAction<import("@retainpdf/ask/window").AskProgress>>;
        setHost: import("react").Dispatch<import("react").SetStateAction<HTMLElement>>;
        docked: boolean;
        opened: boolean;
        start: (anchor: ReaderAskAnchor, rects: readonly PageRect[], before?: readonly AskMark[]) => ((next: ReaderAskAnchor) => void) | null;
        openDock: () => Promise<void>;
        expand: () => void;
        closeDock: () => void;
        collapse: () => void;
        onAsked: (context: import("@retainpdf/ask").AskContext) => void;
        onStored: (records: readonly import("@retainpdf/contracts/ask-conversations").AskConversationMessageRecord[], turn: Pick<import("@retainpdf/ask").AskTurnRecord, "context"> | undefined) => ReaderAskAnchor["point"];
    };
    menuItems: (context: ReaderMenuContext) => ReaderMenuItem[];
    panel: ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
    overlay: ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
    cropping: boolean;
    toggleCrop: () => void;
    toggle: () => void;
    showing: boolean;
    reserveRight: number;
    enabled: boolean;
    backToConversation: (note: ReaderNote) => any;
    citationFlash: import("./citations/use-reader-citations.js").CitationFlash;
    openCitation: (ref: string) => Promise<void>;
};
//# sourceMappingURL=use-reader-ask.d.ts.map