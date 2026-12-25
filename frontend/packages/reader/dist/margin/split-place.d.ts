/** 一行字占的上下边（书页里的像素）和多宽。 */
export type TextRow = {
    top: number;
    bottom: number;
    width: number;
};
/** 从 `from` 往下找一道缝：不从字中间切过去。找不到干净的（两栏的行对不齐），切到的字最少的那一处。 */
export declare function splitAt(rows: readonly TextRow[], from: number, height: number): number;
/** 这一页上的字行；只要 `from` 附近的。 */
export declare function textRows(slot: Element, from: number): TextRow[];
//# sourceMappingURL=split-place.d.ts.map