import { type RefObject } from "react";
export type BarFit = 0 | 1 | 2 | 3;
/** 中间那组要在正中，所以两边都按宽的那边算。 */
export declare function barNeed(start: number, center: number, end: number): number;
/** 眼下这一档放不下就再收一档；更松的某一档（以前量过）又放得下了就回去。 */
export declare function nextBarFit(fit: BarFit, needs: readonly (number | undefined)[], room: number, last?: BarFit): BarFit;
/** contents：栏里的东西换了一批（开合「书本」、拿起放下笔）时变，从头量起。name：三组的类名前半截；last：最多收到第几档。 */
export declare function useBarFit(bar: RefObject<HTMLElement | null>, contents: string, name?: string, last?: BarFit): BarFit;
//# sourceMappingURL=use-bar-fit.d.ts.map