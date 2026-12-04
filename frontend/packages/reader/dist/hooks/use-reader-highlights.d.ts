import type { ReaderHighlight, ReaderHighlightInput, ReaderHighlightsPort } from "../contracts/highlights.js";
export type ReaderHighlights = {
    highlights: readonly ReaderHighlight[];
    add: (input: ReaderHighlightInput) => Promise<void>;
    remove: (highlightId: string) => Promise<void>;
    /** 上一次没成的原因（几秒后自己清掉）。 */
    error: string;
};
export declare function useReaderHighlights(port: ReaderHighlightsPort | null, documentId: string): ReaderHighlights;
//# sourceMappingURL=use-reader-highlights.d.ts.map