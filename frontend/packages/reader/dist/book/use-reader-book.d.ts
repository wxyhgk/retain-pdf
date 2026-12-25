import type { RegionPdfDocument } from "../pdf/RegionCanvas.js";
import { type ReaderBookPaper } from "../shared/state/reader-book-paper.js";
export type ReaderBookHandle = {
    goToPage: (page: number) => void;
    turn: (dir: 1 | -1) => void;
    zoomBy: (dir: 1 | -1) => void;
    zoomReset: () => void;
    toggleLamp: () => void;
    /** 合上、翻开。 */
    toggleShut: () => void;
};
type ReaderBookOptions = {
    persistenceKey: string;
    /** 只在原文、译文里能用（对照是两栏）。 */
    available: boolean;
    pane: "source" | "translated";
    documents: {
        source: RegionPdfDocument | null;
        translated: RegionPdfDocument | null;
    };
    /** 译文栏是用 HTML 画的时候没有现成的译文 PDF，开了书再读。 */
    loadTranslatedPdf: () => Promise<RegionPdfDocument | null>;
    currentPage: number;
    goToPage: (page: number) => void;
    handle: {
        current: ReaderBookHandle | null;
    };
};
export declare function useReaderBook({ persistenceKey, available, pane, documents, loadTranslatedPdf, currentPage, goToPage, handle }: ReaderBookOptions): {
    on: boolean;
    pane: "source" | "translated";
    pdf: RegionPdfDocument;
    page: number;
    pageTo: number;
    zoom: number;
    desk: boolean;
    lit: boolean;
    sheet: boolean;
    setSheet: import("react").Dispatch<import("react").SetStateAction<boolean>>;
    shut: boolean;
    onShut: import("react").Dispatch<import("react").SetStateAction<boolean>>;
    toggleShut: () => void;
    scope: string;
    paper: "antique" | "bright" | "coated" | "wove";
    setPaper: (next: ReaderBookPaper) => void;
    history: import("./use-book-history.js").BookHistory;
    handle: {
        current: ReaderBookHandle | null;
    };
    setOn: (next: boolean) => void;
    toggle: () => void;
    toggleLamp: () => void;
    onPage: (next: number, to: number) => void;
    onZoom: import("react").Dispatch<import("react").SetStateAction<number>>;
    onDesk: import("react").Dispatch<import("react").SetStateAction<boolean>>;
    onLit: import("react").Dispatch<import("react").SetStateAction<boolean>>;
};
export type ReaderBookState = ReturnType<typeof useReaderBook>;
export {};
//# sourceMappingURL=use-reader-book.d.ts.map