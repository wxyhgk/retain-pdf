// 双页阅读（2026-12-03 用户：「增加双页阅读」「双页只能非对照阅读中用」；方案 docs/ops/planning/reader-redesign/20261203-双页阅读.md）。
// 一行两页照旧上下滚：cover 是第 1 页单独一行（靠右，和纸书一样），然后 2-3、4-5……；pairs 是 1-2、3-4……
// 缩放不另算：页宽照旧是「阅读区宽 × 缩放」，默认 50% 时两页正好铺满阅读区（和对照两栏一样）。

export type ReaderSpread = "off" | "cover" | "pairs";

/** 阅读区（书页那一栏）至少这么宽才排两页；窄了照单页排，开关还记着，宽了自动回来。 */
export const SPREAD_MIN_STAGE_PX = 960;

export function normalizeReaderSpread(value: unknown): ReaderSpread | undefined {
  return value === "off" || value === "cover" || value === "pairs" ? value : undefined;
}

/** 眼前真的按两页排吗：开着、不在对照、阅读区够宽（还没量出宽度时按够宽算，不因为一帧没量到就收回单页）。 */
export function effectiveSpread(spread: ReaderSpread, compareMode: boolean, stageWidth: number): ReaderSpread {
  if (spread === "off" || compareMode) return "off";
  if (Number.isFinite(stageWidth) && stageWidth > 0 && stageWidth < SPREAD_MIN_STAGE_PX) return "off";
  return spread;
}

/** 这一页在第几行（从 0 起）。 */
export function spreadRowOf(page: number, spread: ReaderSpread): number {
  const p = Math.max(1, Math.floor(page));
  if (spread === "cover") return p === 1 ? 0 : Math.floor(p / 2);
  if (spread === "pairs") return Math.floor((p - 1) / 2);
  return p - 1;
}

/** 第 row 行最左边那一页。 */
export function spreadRowStart(row: number, spread: ReaderSpread): number {
  const r = Math.max(0, Math.floor(row));
  if (spread === "cover") return r === 0 ? 1 : 2 * r;
  if (spread === "pairs") return 2 * r + 1;
  return r + 1;
}

/** 翻页键：双页时一次走一行，落在那一行左边的页上；单页就是 ±1。 */
export function stepSpreadPage(current: number, direction: 1 | -1, spread: ReaderSpread, numPages: number): number {
  const last = Math.max(1, Math.floor(numPages) || 1);
  const target = spreadRowStart(spreadRowOf(current, spread) + direction, spread);
  return Math.min(last, Math.max(1, target));
}
