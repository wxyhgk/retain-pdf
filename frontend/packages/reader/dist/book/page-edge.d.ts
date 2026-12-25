export type PageEdge = {
    /** 从这儿翻开，眼前左边、右边那一页。 */
    page: number;
    to: number;
    /** 这一张的切口在屏幕上的线：上头、下头。 */
    line: [number, number, number, number];
    /** 指着的地方。 */
    x: number;
    y: number;
};
/**
 * least：露出来的那条在屏幕上至少多宽才算（手指按不准，要宽一些）；slack：偏出去这么远以内都算按在边上（按着滑的时候）。
 * 书正翻着、合着、没压着切口是 null。
 */
export declare function pageEdgeAt(stage: any, x: number, y: number, least: number, slack?: number): PageEdge | null;
//# sourceMappingURL=page-edge.d.ts.map