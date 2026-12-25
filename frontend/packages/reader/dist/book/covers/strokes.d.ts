import type { Cover, CoverPen, TitlePlace } from "./types.js";
export type X = CanvasRenderingContext2D;
export type Pt = [number, number];
export declare const TAU: number;
export declare const sin: (x: number) => number, cos: (x: number) => number, PI: number, min: (...values: number[]) => number, max: (...values: number[]) => number, sqrt: (x: number) => number, abs: (x: number) => number, hypot: (...values: number[]) => number, floor: (x: number) => number, ceil: (x: number) => number, round: (x: number) => number, atan2: (y: number, x: number) => number;
export declare const at: (x: X, px: number, py: number, draw: () => void, turn?: number, sx?: number, sy?: number) => void;
/** 绕着原点转 n 份。 */
export declare const spin: (x: X, n: number, draw: (i: number) => void, from?: number) => void;
/** 左右对称：画一遍，再翻过来画一遍。 */
export declare const both: (x: X, draw: (side: number) => void) => void;
export declare const clamp: (v: number) => number;
export declare const pol: (r: number, a: number) => Pt;
export declare const range: (n: number) => number[];
/** 每次都一样的随机数。 */
export declare const dice: (seed: number) => () => number;
export declare const trace: (x: X, pts: readonly Pt[], close?: boolean) => void;
export declare const line: (x: X, pts: readonly Pt[], w: number, close?: boolean) => void;
export declare const fill: (x: X, pts: readonly Pt[]) => void;
export declare const ring: (x: X, cx: number, cy: number, r: number, w: number, a?: number, b?: number) => void;
export declare const disc: (x: X, cx: number, cy: number, r: number) => void;
export declare const oval: (x: X, cx: number, cy: number, rx: number, ry: number, w: number, turn?: number) => void;
export declare const box: (x: X, px: number, py: number, w: number, h: number, lw: number) => void;
/** 离边 d 的一圈框。 */
export declare const frame: ({ x, W, H }: CoverPen, d: number, w: number) => void;
/** 经过这些点的顺滑曲线。 */
export declare const smooth: (p: readonly Pt[], n?: number, close?: boolean) => Pt[];
/** 一笔：两头尖、中间粗（shape 自己定粗细，0 … 1）。 */
export declare const brush: (x: X, pts: readonly Pt[], w: number, shape?: (t: number) => number, n?: number) => any;
export declare const taper: (t: number) => number;
export declare const curl: (x: X, cx: number, cy: number, r: number, from: number, turns: number, dir: number, w: number, end?: number) => any;
/** SVG 写的形状，画在 1 单位里，放大 s 倍；w 是线宽（厘米），0 是填满。 */
export declare const shape: (x: X, d: string, s: number, w?: number) => void;
/** 把一块形状里头裁出来画。 */
export declare const within: (x: X, path: () => void, draw: () => void) => void;
export declare const rect: (x: X, a: number, b: number, w: number, h: number) => () => void;
export declare const round4: (x: X, a: number, b: number, w: number, h: number, r: number) => () => void;
/** 正多边形的顶点。 */
export declare const ngon: (n: number, r: number, from?: number) => Pt[];
/** 花瓣一圈：顶上有个小尖，r0 到 r1。 */
export declare const bloom: (x: X, n: number, r0: number, r1: number, wide: number, w: number, from?: number, tip?: number) => void;
/** 如意云头：正立着，宽约 2r，底在原点。 */
export declare const RUYI = "M0-1.25C.12-.95.42-1.02.62-.98 1-.9 1.16-.52.98-.24.8.04.42.02.32-.22.25-.42.42-.6.58-.52.46-.2.18-.06 0 .06-.18-.06-.46-.2-.58-.52-.42-.6-.25-.42-.32-.22-.42.02-.8.04-.98-.24-1.16-.52-1-.9-.62-.98-.42-1.02-.12-.95 0-1.25Z";
export declare const ruyi: (x: X, r: number, w?: number) => void;
/** 祥云：如意头拖一条尾巴，头朝左，长约 3.4s。 */
export declare const cloud: (x: X, s: number, w: number) => void;
/** 卷叶：从原点长出去，长 l，往 dir 那边卷。 */
export declare const leaf: (x: X, l: number, wide: number, dir?: number, w?: number) => void;
/** 梅花，五瓣。 */
export declare const plum: (x: X, r: number, w: number, turn?: number) => void;
/** 竹叶一撇。 */
export declare const blade: (x: X, l: number, w: number) => any;
/** 莲花，侧面，宽约 2r，底在原点。 */
export declare const lotus: (x: X, r: number, w: number, clear?: (d: () => void) => void) => void;
/** 鳞、青海波：一格半径 r 的水纹，填满 w × h。 */
export declare const seigaiha: (x: X, w: number, h: number, r: number, lw: number, rings?: number) => void;
/** 一层层的山：轮廓由几个峰定，从左到右 0 … 1，高 0 … 1。 */
export declare const ridge: (w: number, h: number, peaks: readonly Pt[], n?: number) => Pt[];
/** 盘旋的藤：沿着一条线，两边轮流长出卷须。pts 要顺滑。 */
export declare const vine: (x: X, pts: readonly Pt[], n: number, r: number, w: number, end?: (px: number, py: number, side: number, i: number) => void) => void;
/** 雷纹：方的回旋，边长 s，左上角在原点。 */
export declare const thunder: (x: X, s: number, w: number) => void;
/** 团寿。 */
export declare const shou: (x: X, r: number, w: number) => void;
type Place = Cover["title"];
/** 上面一块，h 是高占多少。 */
export declare const above: (m?: number, y?: number, h?: number, more?: Partial<TitlePlace>) => Place;
/** 下面一块。 */
export declare const below: (m?: number, y?: number, h?: number, more?: Partial<TitlePlace>) => Place;
/** 正中一块：宽、高各占多少，cy 是中心在哪。 */
export declare const middle: (w: number, h: number, cy?: number, more?: Partial<TitlePlace>) => Place;
export declare const cover: (key: string, name: string, cloth: string, title: Place, draw: Cover["draw"], more?: Partial<Cover>) => Cover;
/** 布色。 */
export declare const CLOTH: {
    readonly ink: "#2b2d33";
    readonly navy: "#1c2740";
    readonly azurite: "#1b3a50";
    readonly pine: "#1f3a32";
    readonly crimson: "#5a1d22";
    readonly ochre: "#5a3420";
    readonly rosewood: "#3a2022";
    readonly night: "#1a1e27";
    readonly plum: "#35293f";
    readonly cinnabar: "#76241f";
    readonly indigo: "#232f52";
    readonly forest: "#25352a";
    readonly tea: "#453326";
    readonly soy: "#48211d";
    readonly raven: "#27333a";
    readonly sandal: "#4a2c22";
    readonly slate: "#2d3a3f";
    readonly wine: "#431b2b";
    readonly moss: "#36391f";
    readonly iron: "#33302e";
};
/** 金色。 */
export declare const PALE = "#e2c48a";
export declare const RED = "#d99a4e";
export declare const COPPER = "#cc8c5a";
export {};
//# sourceMappingURL=strokes.d.ts.map