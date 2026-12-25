import type { RegionPdfDocument } from "../pdf/RegionCanvas.js";
import { type BookMarks } from "./book-paint.js";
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
    /** 哪种纸（folio/paper.js 的名字）。 */
    paper: string;
    /** 不要动画（系统「减弱动态效果」）。 */
    still?: boolean;
    /** 翻到哪（一翻就报，不等落下）：眼前左边、右边那一页（一次看一页时是同一页）。 */
    onPage?: (page: number, to: number) => void;
    /** 书在屏幕上挪了、放大了、翻了（浮条要跟着走）。 */
    onMove?: () => void;
    /** 放大了多少（1 是整本刚好放下）。 */
    onZoom?: (zoom: number) => void;
    /** 画好一帧（桌上的按钮要跟着东西走）。 */
    onFrame?: () => void;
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
    /** 灯挪了位置，照在书上的光要重新算。 */
    readLight(): void;
    updateLight(): void;
    placeLightFrame(): void;
    /** 画布的大小变了（CSS 像素）。 */
    fit(): void;
    resize(): void;
    /** 桌上的东西重新摆一遍（两边让出多少地方由它定，书跟着变小一点）。 */
    setDesk(): void;
    /** 摊着的书现在在屏幕上的四个角：左上、右上、右下、左下。 */
    outline(): [number, number][];
    setBackground(css: string): void;
    /** 换一种纸：颜色、反光、翻起来的软硬马上变，纤维等贴图下载好；书的厚度下次打开再按新纸算（和 Folio 一样）。 */
    setPaper(type: string): void;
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
    /** 从头报一次翻到哪（刚接上时）。 */
    reportAgain(): void;
    onSpreadChanged(): void;
    updateBar(): void;
    saveSpread(): void;
    noteTurn(): void;
    dropPicked(): void;
    pickFlag(): any;
    armHold(): void;
    zoomBy(dir: 1 | -1): void;
    zoomReset(): void;
    /** 按住中键拖书（pdf/middle-drag.ts）：先停在眼前这儿，返回这时的位置。 */
    takeHold(): [number, number];
    /** 从 from 起跟着手走了 dx、dy 像素：不带缓动，贴着鼠标。 */
    carry([x, y]: [number, number], dx: number, dy: number): void;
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
    /** 每一页要画什么；换了就把眼前和预备着的几页对一遍，变了的才重画。 */
    setMarks(marksOf: (page: number) => BookMarks | null, color: (name: string) => string): void;
    refreshMarks(n: number): void;
    dropMarks(n: number): void;
    reassign(n: number): void;
    /** 画布上的一点压着哪一页的哪里；on 给了就一直算在那一页上（拖出页外也算）。书页正翻着、没压着页是 null。 */
    spotAt(x: number, y: number, on?: number | null): {
        page: number;
        x: number;
        y: number;
    } | null;
    /** 书页上的一处现在画在画布的哪一点；那一页没躺在眼前是 null。 */
    pointOf(page: number, x: number, y: number): [number, number] | null;
    /** 这一页的高 ÷ 宽；还没画过的页不知道。 */
    aspectOf(page: number): number | null;
    /** 这一页摊开时在右手边。 */
    onRightHand(page: number): boolean;
    /** 有一页正翻着。 */
    get flying(): boolean;
    /** 正翻着，或者鼠标在页边、页角翘着。 */
    get inTheAir(): boolean;
    dispose(): void;
}
//# sourceMappingURL=book-stage.d.ts.map