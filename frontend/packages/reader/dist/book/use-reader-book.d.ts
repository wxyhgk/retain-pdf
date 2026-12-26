import type { RegionPdfDocument } from "../pdf/RegionCanvas.js";
import { type ReaderBookPaper } from "../shared/state/reader-book-paper.js";
import type { RoomLamp, RoomWindow } from "../shared/state/reader-book-light.js";
export type BookLight = {
    lamp: RoomLamp;
    window: RoomWindow;
};
export type ReaderBookHandle = {
    goToPage: (page: number) => void;
    turn: (dir: 1 | -1) => void;
    zoomBy: (dir: 1 | -1) => void;
    zoomReset: () => void;
    toggleLamp: () => void;
    /** 换桌上的灯、换窗外的天。 */
    setLight: (next: Partial<BookLight>) => void;
    /** 合上、翻开。 */
    toggleShut: () => void;
};
type ReaderBookOptions = {
    documentId: string;
    /** 任务自带的书名（封面先用书库里的，use-book-title.ts）；没有是空的。 */
    jobTitle: string;
    persistenceKey: string;
    /** 只在原文、译文里能用（对照是两栏）。 */
    available: boolean;
    /** 一次只看一页（底栏「双页」关着，one-page.ts）；开着是摊开两页。 */
    single: boolean;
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
export declare function useReaderBook({ documentId, jobTitle, persistenceKey, available, single, pane, documents, loadTranslatedPdf, currentPage, goToPage, handle }: ReaderBookOptions): {
    on: boolean;
    single: boolean;
    keptZoom: import("react").RefObject<number>;
    title: string;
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
    onShut: (next: boolean) => void;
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
    onZoom: (next: number) => void;
    onDesk: import("react").Dispatch<import("react").SetStateAction<boolean>>;
    lamp: "candle" | "desk" | "oil";
    window: "day" | "fire" | "rain" | "sun";
    setLight: (next: Partial<BookLight>) => void;
    onLight: (now: BookLight & {
        lit: boolean;
    }) => void;
};
export type ReaderBookState = ReturnType<typeof useReaderBook>;
export {};
//# sourceMappingURL=use-reader-book.d.ts.map