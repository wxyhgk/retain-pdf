import type { ReaderRegion } from "../data/reader-regions.js";
import type { ReaderTextMark } from "./reader-text-marks.js";
export type ReaderRef = {
    number: number;
    itemId: string;
    page: number; /** 那一条的原文，不带前面的号。 */
    text: string;
};
export type RefIndex = ReadonlyMap<number, ReaderRef>;
export declare const READER_REF_CLASS = "reader-ref";
export declare const READER_REF_ATTR = "data-ref";
export declare function buildRefIndex(regions: readonly ReaderRegion[]): RefIndex;
/** 「13, 18」「3–5」→ 一个个号；有一个认不出就整个不要。 */
export declare function citedNumbers(text: string, index: RefIndex): number[];
/** 一段字里认得出的文献号。文献表自己那几条开头的号不标。 */
export declare function refTextMarks(text: string, page: number, index: RefIndex): ReaderTextMark[];
//# sourceMappingURL=reader-refs.d.ts.map