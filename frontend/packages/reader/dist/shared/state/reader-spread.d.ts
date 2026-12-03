export type ReaderSpread = "off" | "cover" | "pairs";
/** 阅读区（书页那一栏）至少这么宽才排两页；窄了照单页排，开关还记着，宽了自动回来。 */
export declare const SPREAD_MIN_STAGE_PX = 960;
export declare function normalizeReaderSpread(value: unknown): ReaderSpread | undefined;
/** 眼前真的按两页排吗：开着、不在对照、阅读区够宽（还没量出宽度时按够宽算，不因为一帧没量到就收回单页）。 */
export declare function effectiveSpread(spread: ReaderSpread, compareMode: boolean, stageWidth: number): ReaderSpread;
/** 这一页在第几行（从 0 起）。 */
export declare function spreadRowOf(page: number, spread: ReaderSpread): number;
/** 第 row 行最左边那一页。 */
export declare function spreadRowStart(row: number, spread: ReaderSpread): number;
/** 翻页键：双页时一次走一行，落在那一行左边的页上；单页就是 ±1。 */
export declare function stepSpreadPage(current: number, direction: 1 | -1, spread: ReaderSpread, numPages: number): number;
//# sourceMappingURL=reader-spread.d.ts.map