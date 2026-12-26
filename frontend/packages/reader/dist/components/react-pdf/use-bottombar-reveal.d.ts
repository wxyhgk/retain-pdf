import { type RefObject } from "react";
export declare const BOTTOMBAR_ZONE_PX = 72;
export declare const BOTTOMBAR_FIRST_SHOW_MS = 2000;
export type BarSide = "start" | "end";
type Span = {
    left: number;
    right: number;
};
/** 左右两颗胶囊哪颗伸进了书页的正文。pages：眼前的几张书页。 */
export declare function coveringSides(sides: Readonly<Record<BarSide, Span | null>>, pages: readonly Span[]): BarSide[];
/** 一次滚动以后露不露：travel 是这个方向上一共滚了多少（往下为正）。null 是照旧。 */
export declare function revealAfterScroll(travel: number): boolean | null;
/** 底栏露不露，藏的时候左右哪颗跟着淡。`bar` 的父元素（书页区）上听滚动、鼠标。 */
export declare function useBottomBarReveal(bar: RefObject<HTMLElement | null>): {
    shown: boolean;
    covering: string;
};
export {};
//# sourceMappingURL=use-bottombar-reveal.d.ts.map