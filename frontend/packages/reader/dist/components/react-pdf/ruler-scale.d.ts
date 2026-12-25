/** 从按下的地方起，往左拖到尺子头上是第 1 页、往右拖到尾是最后一页，中间按比例：从哪一页开始拖都到得了两头，也不会一拖就跳。 */
export declare function rulerPage({ start, from, x, left, right, pages }: {
    start: number;
    from: number;
    x: number;
    left: number;
    right: number;
    pages: number;
}): number;
/** 这一页在尺子上离头多远。 */
export declare function rulerX(page: number, pages: number, width: number): number;
/** 刻度隔几页画一道：两道之间至少 5 像素。 */
export declare function rulerStep(pages: number, width: number): number;
export type RulerLabel = {
    id: string;
    title: string;
    x: number;
    width: number;
    current: boolean;
};
/** 章名写在哪、能写多宽：到下一章为止，太挤的不写；手指所在的那一章一定写，压到的别的章让开。 */
export declare function rulerLabels(chapters: readonly {
    id: string;
    title: string;
    page: number | null;
}[], currentId: string | null, pages: number, width: number): RulerLabel[];
//# sourceMappingURL=ruler-scale.d.ts.map