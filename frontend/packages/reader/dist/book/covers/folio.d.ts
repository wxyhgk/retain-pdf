import type { Cover, CoverPen } from "./types.js";
type Strip = (x: CanvasRenderingContext2D, at: (u: number, v: number) => number[], n: number, w: number) => void;
/** 一圈凹下去的花边（夹在两条线中间，四角各一朵小花），里面一条金线。unit：花边一格有多宽（按它的高算）。 */
export declare function folioFrame({ x, W, H, k, blind, foil }: CoverPen, run: Strip, unit: number): void;
export declare const FOLIO_COVERS: readonly Cover[];
export {};
//# sourceMappingURL=folio.d.ts.map