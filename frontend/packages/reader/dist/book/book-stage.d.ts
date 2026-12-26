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
    /** 按它挑封面（covers/）：同一本书每次都是同一张。 */
    bookId: string;
    /** 书名，烫在封面上；没有就只有花饰。 */
    title: string;
    /** 一次只看一页（one-page.ts）；zoom 是上次看单页时放多大。 */
    single?: boolean;
    zoom?: number;
    /** 不要动画（系统「减弱动态效果」）。 */
    still?: boolean;
    /** 翻到哪（一翻就报，不等落下）：眼前左边、右边那一页（一次看一页时是同一页）。 */
    onPage?: (page: number, to: number) => void;
    /** 书在屏幕上挪了、放大了、翻了（浮条要跟着走）。 */
    onMove?: () => void;
    /** 放大了多少（1 是整本刚好放下）。 */
    onZoom?: (zoom: number) => void;
    /** 书合上了、翻开了（一动手就报）。 */
    onShut?: (shut: boolean) => void;
    /** 画好一帧（桌上的按钮要跟着东西走）。 */
    onFrame?: () => void;
};
export declare class BookStage {
    [key: string]: any;
    constructor(options: BookStageOptions);
    /** 单页、双页换来换去：停在眼前这一页，书不重开。zoom：单页上次放多大。 */
    setSingle(single: boolean, zoom?: number): void;
    /** 一打开就放这么大（单页记着的），从页顶看起。 */
    zoomIn(zoom?: number): void;
    /** 书在它的位置上：摊开着按书缝摆，合着的挪到正中。 */
    placeBook(): void;
    invalidate(): void;
    wake(): void;
    frame: (ms: number) => void;
    /** 只有火苗、雨、树影在动：按它要的快慢画，别的都不用跟着算。 */
    nextLight(): void;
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
    /** 合上：封面盖过来，书挪到正中。手里正翻着的先落下。 */
    shut(): void;
    /** 正翻着的都落下，手里的放开。 */
    private settle;
    unshut(): void;
    /** 去这一页；书合着就在那儿翻开。 */
    openAt(page: number): void;
    setTitle(title: string): void;
    /** 第一次合上才画。字体没下载完先用系统的字，来了再换。 */
    dressCover(): Promise<void>;
    private swing;
    /** 封面在动：合上去、翻开来。书一边合一边挪到正中（摊开的桌面淡出以后才挪，不然桌上的光跟着跑）。 */
    swingCover(dt: number): boolean;
    /** 画布上的这一点压着合上的书。 */
    onCover(x: number, y: number): boolean;
    /** 合着的书摆在正中：一次看一页的窄屏上放大一些。 */
    setRest(): any;
    /** 夹着书签的页。 */
    setFlags(pages: readonly number[]): void;
    /** 一次看一页时页顶正对着顶栏，要给书签让出地方；摊开两页时顶栏两边本来就空着。 */
    get wantsFlagRoom(): boolean;
    /** 指着书侧面的书页：记下是哪一张，返回指着没有。at 是 null 就是不指了。 */
    pointEdge(at: [number, number] | null, least?: number, slack?: number): boolean;
    /** 鼠标指着的那条抬起来一点。 */
    raiseFlag(key: string | null): void;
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
    /** 一页画成整张纸那么大，字像油墨印上去的；大小和书不一样的页（折页、横页）按比例放进纸里居中。 */
    paintPage(n: number, height: number, press: {
        spread: number;
        uneven: number;
    }): Promise<HTMLCanvasElement>;
    showPage(n: number, canvas: HTMLCanvasElement, height: number, press: string): void;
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