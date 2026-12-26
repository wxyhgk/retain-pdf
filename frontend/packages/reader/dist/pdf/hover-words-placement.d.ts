import type { ReaderRegionRect } from "../shared/data/reader-regions.js";
/** 一个词的宽（两个字）、一行多高；离字这么远。 */
export declare const WORD_WIDTH = 28;
export declare const WORD_ROW = 22;
export declare const WORDS_GAP = 10;
/** left / top：这几个字的左上角（相对这一页）；over：没有白边可写，横着写在这一段上面。 */
export type HoverWordsPlace = {
    side: "left" | "right" | "over";
    left: number;
    top: number;
};
export declare function placeHoverWords({ frame, others, glyphs, pageWidth, count }: {
    /** 这一段（贴着字的范围）。 */
    frame: ReaderRegionRect;
    /** 这一页别的块。 */
    others: readonly ReaderRegionRect[];
    /** 这一页文字层里的字。 */
    glyphs?: readonly ReaderRegionRect[];
    pageWidth: number;
    /** 几个词，竖着排。 */
    count: number;
}): HoverWordsPlace;
/** 鼠标从这一段斜着移向那几个字，要先经过白边：白边里挨着这一段的那一条都算没离开。 */
export declare function inWordsLane(frame: ReaderRegionRect, { side, left }: HoverWordsPlace, x: number, y: number): boolean;
//# sourceMappingURL=hover-words-placement.d.ts.map