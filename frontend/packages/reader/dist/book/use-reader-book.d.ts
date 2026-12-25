import type { RegionPdfDocument } from "../pdf/RegionCanvas.js";
export type ReaderBookHandle = {
    goToPage: (page: number) => void;
    turn: (dir: 1 | -1) => void;
    zoomBy: (dir: 1 | -1) => void;
    zoomReset: () => void;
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
    pdf: RegionPdfDocument;
    page: number;
    zoom: number;
    handle: {
        current: ReaderBookHandle | null;
    };
    setOn: (next: boolean) => void;
    toggle: () => void;
    onPage: (next: number) => void;
    onZoom: import("react").Dispatch<import("react").SetStateAction<number>>;
};
export type ReaderBookState = ReturnType<typeof useReaderBook>;
export {};
//# sourceMappingURL=use-reader-book.d.ts.map