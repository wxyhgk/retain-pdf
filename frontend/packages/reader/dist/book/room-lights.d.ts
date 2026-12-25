import type { RoomLamp, RoomWindow } from "../shared/state/reader-book-light.js";
export declare class RoomLights {
    private app;
    private still;
    /** 给 booklight.js：两盏正照着书的灯。 */
    slots: any[];
    pagesRead: number;
    /** 画蜡烛、油灯的那一层，坐标是屋里的。 */
    readonly group: any;
    /** 火苗、窗各自现在有多亮，给桌上的东西用。 */
    flame: any;
    far: any;
    private sources;
    private cards;
    private beams;
    private last;
    constructor(app: any, still: boolean);
    private source;
    private get active();
    /** 翻页带起的风吹到火苗。 */
    gust(dir: number, strength: number): void;
    /** 台灯能亮了：窗的光已经收掉。 */
    get deskFree(): boolean;
    /** 该亮的亮、该灭的灭，走一步；返回一秒要画几次（0：不用自己动）。desk：台灯现在多亮。 */
    update(window: RoomWindow, lamp: RoomLamp, lit: boolean, desk: number): number;
    /** 同一处的几样光一次一样：上一样差不多灭了，下一样才亮。 */
    private turn;
    /** 屋里还剩多少天光（day）、窗口来的还有多少（key），各乘什么颜色。desk：台灯多亮。 */
    room(desk: number, dark: boolean): {
        day: number;
        key: number;
        tint: [number, number, number];
        night: number;
    };
    /** 摆好位置，把强弱交给书。frame：书桌到屋里；at：灯在桌上哪里；size：桌上的东西画多大；up：桌面多高；desk：台灯（亮着才给）。 */
    place(frame: any, at: {
        x: number;
        y: number;
    }, size: number, up: number, desk: {
        light: any;
        color: any;
        power: number;
    } | null): void;
    /** 窗的图案怎么落下来：屋里的一点到图上的一点（太阳的光是平行的）。 */
    private aimBeam;
    /** 画之前：窗的图案走到这一刻；蜡烛、油灯摆上桌。kind：桌上现在摆的是哪一样（没点着也摆着）；show：桌上摆得下。 */
    draw(renderer: any, kind: RoomLamp, show: boolean): void;
    /** 蜡烛、油灯没点着时也要知道摆在哪。 */
    stand(kind: RoomLamp, frame: any, at: {
        x: number;
        y: number;
    }, size: number, up: number): void;
    /**
     * 灯自己的坐标到屋里。灯是照片，拍的时候镜头在它的一个固定方向上；我们摆的地方看过去角度不一样，
     * 现画的火苗、蜡烛身子会和照片错开，所以越高的地方越往回斜一点，斜到和照片对上。
     */
    private standAt;
    dispose(): void;
}
//# sourceMappingURL=room-lights.d.ts.map