import { type SelectionRect } from "../shared/content/selection-text.js";
/** 选区在书页文字层里的部分，按行收成色带（屏幕坐标）；每个字框先裁到它那一栏露出来的范围里（对照时栏可能左右滚着）。 */
export declare function selectionBands(selection: Selection | null): SelectionRect[];
/** 一段范围（不一定是用户选的，考考我标出处那一句也用）按行收成色带。 */
export declare function rangeBands(range: Range): SelectionRect[];
/** 一页上的几条矩形：x、y、w、h 都是这一页宽高的比例。 */
export type PageRect = {
    x: number;
    y: number;
    w: number;
    h: number;
};
/** 一页书在屏幕上的位置：left、top、宽、内容的高（HTML 页的页槽可能比页高，按 data-natural-height 算）。 */
export type PageBox = {
    page: number;
    pane: string;
    left: number;
    top: number;
    width: number;
    height: number;
};
export type PageRects = {
    page: number;
    pane: string;
    rects: PageRect[];
};
/** 色带按中心点落在哪一页分开，换成那一页的比例；落在页外的丢掉。按页出现的先后排。 */
export declare function bandsToPageRects(bands: readonly SelectionRect[], pages: readonly PageBox[]): PageRects[];
/** 一个页槽（[data-reader-page][data-reader-pane]）在屏幕上的位置；还没排出来（宽是 0）是 null。 */
export declare function pageBoxOf(slot: Element): PageBox | null;
/** 现在的选区按页分开的矩形（比例坐标）。 */
export declare function selectionPageRects(selection?: Selection | null): PageRects[];
//# sourceMappingURL=selection-bands.d.ts.map