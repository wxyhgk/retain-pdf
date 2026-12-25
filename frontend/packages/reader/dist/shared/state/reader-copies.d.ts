export type ReaderCopy = {
    text: string;
    page: number;
    pane: "source" | "translated";
    at: string;
};
type StorageLike = Pick<Storage, "getItem" | "setItem">;
export declare const COPIES_MOST = 30;
export declare const COPY_TEXT_LIMIT = 2000;
/** 新复制的在前。 */
export declare function readReaderCopies(scope: string, storage?: StorageLike | null): ReaderCopy[];
/** 同一页同一段又复制一次：只留一条，挪到最前面。 */
export declare function addReaderCopy(scope: string, entry: Omit<ReaderCopy, "at">, { storage, now }?: {
    storage?: StorageLike | null;
    now?: () => string;
}): ReaderCopy[];
export declare function announceReaderCopy(entry: Omit<ReaderCopy, "at">): void;
export declare function onReaderCopy(listener: (entry: Omit<ReaderCopy, "at">) => void): () => void;
export {};
//# sourceMappingURL=reader-copies.d.ts.map