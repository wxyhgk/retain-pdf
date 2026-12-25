import type { ReaderHighlight, ReaderHighlightInput, ReaderHighlightsPort } from "../contracts/highlights.js";
/** 存在后端的一份东西读到哪一步了；message 是没读出来的原因。 */
export type ReaderLoadState = {
    status: "loading" | "ready" | "failed";
    message: string;
};
export type ReaderHighlights = {
    highlights: readonly ReaderHighlight[];
    /** 划一条，返回存好的；没成是 null（原因在 error 里）。 */
    add: (input: ReaderHighlightInput) => Promise<ReaderHighlight | null>;
    /** 标成重点、取消重点；没成是 false。 */
    setImportant: (highlightId: string, important: boolean) => Promise<boolean>;
    /** 删一条；没删成是 false。 */
    remove: (highlightId: string) => Promise<boolean>;
    /** 打开时那一次列没列出来（批注面板写「读不出来 · 重试」用）。 */
    load: ReaderLoadState;
    reload: () => void;
    /** 上一次没成的原因（几秒后自己清掉）。 */
    error: string;
};
export declare function useReaderHighlights(port: ReaderHighlightsPort | null, documentId: string): ReaderHighlights;
//# sourceMappingURL=use-reader-highlights.d.ts.map