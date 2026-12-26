import { type RoomLamp, type RoomWindow } from "../shared/state/reader-book-light.js";
export type DeskThing = "cup" | "eraser" | "lamp" | "pad";
/** 笔筒里的一支；每种颜色的钢笔各是一支。 */
export type DeskPen = "pencil" | "danger" | "accent" | "ok" | "highlighter";
export type DeskHeld = DeskPen | "eraser" | "pad" | null;
/** 一样东西现在占着屏幕上哪一块（中心、宽高、转了多少）。 */
export type DeskSpot = {
    key: string;
    x: number;
    y: number;
    w: number;
    h: number;
    turn: number;
};
export declare class Desk {
    private stage;
    private scene;
    private camera;
    /** 书没放大时的位置（stage.lightFrame），东西都按它摆。 */
    private frame;
    private group;
    private raycaster;
    /** 东西摆在哪；画出来的还要加上往边上让的那一段。 */
    private at;
    private tuck;
    private things;
    private pens;
    private eraserHand;
    /** 从那叠便签上揭起来的一张，和它在书页上的影子。 */
    private sheet;
    private sheetShade;
    private sheetHand;
    private lights;
    /** 窗光、炉火、蜡烛、油灯。 */
    private room;
    /** 火苗、雨、树影自己在动：一秒要画几次。 */
    fps: number;
    private ground;
    private underPen;
    private halo;
    private spot;
    private streak;
    private saved;
    private layout;
    private size;
    private pointer;
    private held;
    private hovered;
    private dark;
    private level;
    private press;
    private stale;
    /** 给 Folio 的那盏灯（booklight.js 认的样子）。 */
    private light;
    constructor(stage: any);
    /** 桌上摆得下：笔就在桌上拿，底栏不用再摆一排。 */
    get on(): boolean;
    get lit(): boolean;
    get lamp(): RoomLamp;
    get window(): RoomWindow;
    /** 屏幕变了：看书的两边（或者上下）还有没有地方，有就摆上。 */
    arrange(): void;
    /** 有地方存便签才摆那一叠。 */
    lay(pad: boolean): void;
    /** 便签是后来添的：以前挪过别的东西的，它平常的地方可能已经占了，让开。 */
    private clearPad;
    private usual;
    private put;
    /** 摆在那儿的话，最高的地方（笔尖、灯罩）在屏幕多高。 */
    private topOf;
    /** 灯罩在底座的哪一侧（朝着书）。 */
    private get headX();
    /** 按着拖：东西跟着走。grab 是按下那一下离它脚下多远。 */
    drag(thing: DeskThing, x: number, y: number): void;
    /** 东西的脚下现在在屏幕哪一点。 */
    footOf(thing: DeskThing): [number, number];
    /** 摆在那儿占着屏幕上哪一块：左、上、右、下。 */
    private boxOf;
    /** 松手：和别的东西叠在一起就往上或往下让开一点（叠着就拿不到底下那样了），再记住。 */
    settle(moved: DeskThing): void;
    private clear;
    private save;
    hold(held: DeskHeld): void;
    /** 鼠标在画布的哪一点（手指离开、不在书桌上是 null）。 */
    point(at: [number, number] | null): void;
    hover(key: string | null): void;
    /** 手里的东西正跟着鼠标画出来：光标不用再画一个。 */
    get follows(): boolean;
    /** 换一样灯就点着它；换窗外的天，台灯先关上（它亮着是夜里，看不见窗外）。 */
    setLight(next: {
        lamp?: RoomLamp;
        window?: RoomWindow;
    }): void;
    toggleLamp(): void;
    /** 笔的颜色跟皮肤走；dark：深色皮肤（关了灯屋里更暗）。 */
    dress(colors: Record<string, [number, number, number]>, dark: boolean): void;
    private touch;
    update(dt: number): boolean;
    /** 书铺到它底下了，又没指着它：往边上让。 */
    private crowded;
    /** 鼠标就在它那儿：按它现在画在哪算，从身子一直到屏幕边（只认身子的话，它一挪开就不算指着了，会来回晃）。 */
    private near;
    /** 让开的时候挪多远（厘米）：中间差不多在屏幕边上，露一多半；灯多让一点，灯罩本来就往里伸。 */
    private aside;
    private pose;
    /** 揭起来的那张便签：捏着上边的正中，和贴下去以后一样大（书放大了它也大）。 */
    private poseSheet;
    private castOf;
    /** 笔在纸上的影子：从笔尖起，背着光斜出去。 */
    private shadeUnder;
    private aimLights;
    /** 画之前：屋里的天光还剩多少、灯多亮，交给书（booklight.js）和桌上的东西。 */
    shine(): void;
    /** 正拿在手里的（和它的影子）。 */
    private inHand;
    /** 画在书的上面一层。between：翻着的纸，画在桌上的东西上面、手里拿着的下面。 */
    draw(between?: () => void): void;
    /** 自己的相机：和书没放大、没移动时的那台一样。 */
    private sync;
    private screenOf;
    private pxPerCm;
    /** 屏幕上这一点压着离桌面 z 那么高的哪里。 */
    private tableAt;
    /** 笔尖：在鼠标那一点的视线上，差不多是书页那么高。 */
    private tipAt;
    /** 每样东西现在占着哪一块：上面盖着看不见的按钮（ReaderBookDesk），点、拖、提示、键盘都走它。 */
    spots(): DeskSpot[];
    /** 屏幕上这一点指着哪支笔：插在一起的几支互相叠着，按离笔身中线最近的算；都不挨着就是笔筒。 */
    penAt(x: number, y: number): DeskPen | "cup";
    dispose(): void;
}
//# sourceMappingURL=desk.d.ts.map