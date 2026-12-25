export declare const READER_BOOK_PAPERS: readonly [{
    readonly key: "wove";
    readonly label: "米白";
}, {
    readonly key: "bright";
    readonly label: "亮白";
}, {
    readonly key: "antique";
    readonly label: "仿古";
}, {
    readonly key: "coated";
    readonly label: "铜版";
}];
export type ReaderBookPaper = (typeof READER_BOOK_PAPERS)[number]["key"];
export declare const DEFAULT_BOOK_PAPER: ReaderBookPaper;
export declare function normalizeBookPaper(value: unknown): ReaderBookPaper | undefined;
//# sourceMappingURL=reader-book-paper.d.ts.map