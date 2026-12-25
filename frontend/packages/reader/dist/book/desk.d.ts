export type DeskThing = "cup" | "eraser" | "lamp";
/** 笔筒里的一支；每种颜色的钢笔各是一支。 */
export type DeskPen = "pencil" | "danger" | "accent" | "ok" | "highlighter";
export type DeskHeld = DeskPen | "eraser" | null;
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
    private group;
    private things;
    private pens;
    private eraserHand;
    private lights;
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
    /** 看得见、够得着：笔就在桌上拿，底栏不用再摆一排。 */
    get on(): boolean;
    get lit(): boolean;
    /** 屏幕变了：看书的两边（或者上下）还有没有地方，有就摆上。 */
    arrange(): void;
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
    /** 松手：记住。 */
    settle(): void;
    private save;
    hold(held: DeskHeld): void;
    /** 鼠标在画布的哪一点（手指离开、不在书桌上是 null）。 */
    point(at: [number, number] | null): void;
    hover(key: string | null): void;
    /** 手里的东西正跟着鼠标画出来：光标不用再画一个。 */
    get follows(): boolean;
    toggleLamp(): void;
    /** 笔的颜色跟皮肤走；dark：深色皮肤（关了灯屋里更暗）。 */
    dress(colors: Record<string, [number, number, number]>, dark: boolean): void;
    private touch;
    update(dt: number): boolean;
    private pose;
    private castOf;
    /** 笔在纸上的影子：从笔尖起，背着光斜出去。 */
    private shadeUnder;
    private aimLights;
    /** 画之前：屋里的天光还剩多少、灯多亮，交给书（booklight.js）和桌上的东西。 */
    shine(): void;
    private screenOf;
    private pxPerCm;
    private tableAt;
    /** 笔尖：在鼠标那一点的视线上，刚好高过书页。 */
    private tipAt;
    /** 每样东西现在占着哪一块：上面盖着看不见的按钮（ReaderBookDesk），点、拖、提示、键盘都走它。 */
    spots(): DeskSpot[];
    /** 屏幕上这一点指着哪支笔：插在一起的几支互相叠着，按离笔身中线最近的算；都不挨着就是笔筒。 */
    penAt(x: number, y: number): DeskPen | "cup";
    dispose(): void;
}
//# sourceMappingURL=desk.d.ts.map