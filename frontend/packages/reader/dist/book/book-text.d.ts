import type { RegionPdfDocument } from "../pdf/RegionCanvas.js";
export type Caret = {
    node: Text;
    offset: number;
};
type Piece = {
    node: Text;
    left: number;
    top: number;
    right: number;
    bottom: number;
};
type FlatPage = {
    page: number;
    slot: HTMLElement;
    width: number;
    height: number;
    pieces: Piece[];
};
export declare class BookText {
    private host;
    private pane;
    private pdf;
    private pages;
    private wanted;
    private serial;
    constructor(host: HTMLElement, pane: "source" | "translated", pdf: RegionPdfDocument);
    /** 眼前换成这几页；翻走的那几页连同上面的选区一起拿掉。 */
    show(numbers: readonly number[]): Promise<void>;
    private lay;
    slotOf(page: number): FlatPage | null;
    pageOfSlot(slot: Element): FlatPage | null;
    /** 这一处（页宽高的比例）压着字；行和行之间、紧挨着字的也算（从那里起手拖是要选字，不是翻页）。 */
    onText(page: number, x: number, y: number): boolean;
    /** 这一处压着 pattern 认的词。 */
    onWord(page: number, x: number, y: number, pattern: RegExp | null | undefined): boolean;
    /** 离这一处最近的字缝。同一行里先认近的那一段（双栏时不跳到另一栏），没有同一行的再认上下最近的。 */
    caretAt(page: number, x: number, y: number): Caret | null;
    /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
    wordAt(page: number, x: number, y: number): {
        start: Caret;
        end: Caret;
    } | null;
    clear(): void;
}
/** 一段文字里 offset 处的词 [起, 止)。 */
export declare function wordRange(text: string, offset: number): [number, number];
/** 两个字缝谁在前。 */
export declare function before(a: Caret, b: Caret): boolean;
export {};
//# sourceMappingURL=book-text.d.ts.map