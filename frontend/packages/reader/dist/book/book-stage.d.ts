import type { RegionPdfDocument } from "../pdf/RegionCanvas.js";
export type BookStageOptions = {
    canvas: HTMLCanvasElement;
    pdf: RegionPdfDocument;
    numPages: number;
    /** 书页宽 ÷ 高。 */
    aspect: number;
    page: number;
    /** 桌面的颜色（和阅读区底色一样），CSS 颜色。 */
    background: string;
    /** 上下让出多少（浮着的两条栏）。 */
    room: {
        top: number;
        bottom: number;
    };
    /** 不要动画（系统「减弱动态效果」）。 */
    still?: boolean;
    /** 翻到哪（一翻就报，不等落下）：眼前左边那一页。 */
    onPage?: (page: number) => void;
    /** 放大了多少（1 是整本刚好放下）。 */
    onZoom?: (zoom: number) => void;
};
export declare class BookStage {
    [key: string]: any;
    constructor(options: BookStageOptions);
    invalidate(): void;
    frame: (ms: number) => void;
    update(dt: number, time: number): boolean;
    /** 书摆到阅读的位置；now 直接到位。还在动就返回 true。 */
    placePose(now: boolean, dt?: number): boolean;
    moveCamera(): boolean;
    draw(): void;
    updateLight(): void;
    placeLightFrame(): void;
    /** 画布的大小变了（CSS 像素）。 */
    fit(): void;
    resize(): void;
    setBackground(css: string): void;
    applyPaper(): void;
    /** 新书：没有年月留下的痕迹，只有纸本身一点起伏。 */
    ageLeaf(leaf: any): void;
    spreadPages(s?: any): any;
    spreadWith(n: number): any;
    sideWith(n: number): 0 | 1;
    leafWith(n: number): number;
    sidesOf(k: number): number[];
    /** 翻到有这一页的那一面：隔一面是翻一页，远的几页一起翻过去。 */
    goToPage(page: number): void;
    goToSpread(s: number, side: number): void;
    /** 不带动画地换到那一面。 */
    land(s: number): void;
    /** 按键、按钮翻一页。 */
    turn(dir: 1 | -1): void;
    report(s?: any): void;
    onSpreadChanged(): void;
    updateBar(): void;
    saveSpread(): void;
    noteTurn(): void;
    dropPicked(): void;
    pickFlag(): any;
    armHold(): void;
    zoomBy(dir: 1 | -1): void;
    zoomReset(): void;
    onZoomSettled(): void;
    computeTexHeight(): void;
    assignLeafTextures(leaf: any): void;
    waiting(n: number): any;
    prefetchSpread(s: number, priority?: number): void;
    requestPage(n: number, priority: number, height?: any): void;
    pump(): Promise<void>;
    /** 一页画成整张纸那么大；大小和书不一样的页（折页、横页）按比例放进纸里居中。 */
    paintPage(n: number, height: number): Promise<HTMLCanvasElement>;
    showPage(n: number, canvas: HTMLCanvasElement, height: number): void;
    /** 只留眼前和前后各两面的图。 */
    evictPages(): void;
    dispose(): void;
}
//# sourceMappingURL=book-stage.d.ts.map