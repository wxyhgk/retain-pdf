import { type ReactElement } from "react";
import type { ReaderAskAnchor, ReaderAskPort } from "../contracts/ask.js";
import type { ReaderMenuContext, ReaderMenuItem } from "../extensions/types.js";
import type { PdfOutlineNode } from "../pdf/pdf-outline.js";
import type { RegionPdfDocument } from "../pdf/RegionCanvas.js";
import { type ReaderMetadata, type ReaderRegion } from "../shared/data/reader-regions.js";
import type { AskMark } from "./ReaderAskMarks.js";
import type { ReaderNote } from "../contracts/ask.js";
import type { JumpSource } from "../shared/types/reader-jump.js";
export declare function useReaderAsk({ port, documentId, jobId, versionId, regions, metadata, bookmarks, hoveredItemId, resetKey, goToPage, pageCount, editBlock, jumpToBlock, pdfDocuments, loadTranslatedPdf, currentPage, visibleMode, activePanel, panelHost, }: {
    port: ReaderAskPort | null;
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
    /** 阅读页右边停着的面板（Markdown）；停上了提问窗就不贴右边（右边只停一个）。 */
    activePanel?: string | null;
    /** 阅读页右边停靠栏里放面板的元素：提问窗贴右边时画进去。 */
    panelHost?: HTMLElement | null;
}): {
    marks: AskMark[];
    onMark: (mark: AskMark) => Promise<void>;
    menuItems: (context: ReaderMenuContext) => ReaderMenuItem[];
    panel: ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
    overlay: ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
    cropping: boolean;
    toggleCrop: () => void;
    open: () => Promise<void>;
    toggle: () => void;
    showing: boolean;
    reserveRight: number;
    enabled: boolean;
    notes: {
        enabled: boolean;
        notes: ReaderNote[];
        open: import("./notes/use-reader-notes.js").OpenNote;
        setOpen: import("react").Dispatch<import("react").SetStateAction<import("./notes/use-reader-notes.js").OpenNote>>;
        draft: import("../contracts/ask.js").ReaderNoteAnchor;
        error: string;
        setError: import("react").Dispatch<import("react").SetStateAction<string>>;
        create: (anchor: import("../contracts/ask.js").ReaderNoteAnchor, body: string, source?: ReaderNote["source"]) => Promise<ReaderNote>;
        save: (noteId: string, body: string) => Promise<void>;
        remove: (noteId: string) => Promise<void>;
        startDraft: (anchor: import("../contracts/ask.js").ReaderNoteAnchor) => void;
        close: () => void;
    };
    showNote: (note: ReaderNote) => void;
    backToConversation: (note: ReaderNote) => any;
    citationFlash: import("./citations/use-reader-citations.js").CitationFlash;
    openCitation: (ref: string) => Promise<void>;
};
/** 是不是同一处（同一页、同一栏、同一块、选的字一样）：同一段再点「提问」不问换不换。 */
export declare function sameSpot(a: ReaderAskAnchor, b: ReaderAskAnchor): boolean;
/** 「换成这段 / 再加一段」那一行写的：第几页、选了多少字（没选字写那一块）。 */
export declare function offerLabel(anchor: ReaderAskAnchor): string;
//# sourceMappingURL=use-reader-ask.d.ts.map