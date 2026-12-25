/** 引文里公式之外的几截字。 */
export declare function quotePieces(quote: string): string[];
/** near：这个位置在不在出处那一块里（同一句话一页上可能出现两次）。找不到是 null，标整块。 */
export declare function quoteRange(layer: Element, quote: string, near?: (range: Range) => boolean): Range | null;
//# sourceMappingURL=quote-range.d.ts.map