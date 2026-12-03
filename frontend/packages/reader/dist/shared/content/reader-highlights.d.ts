import type { ReaderHighlight } from "../../contracts/highlights.js";
/** 这一页这一栏要画的：栏对得上；译文上的只画正在读的那一版（没记版本的、宿主没给版本的照画）。 */
export declare function highlightsOnPage(highlights: readonly ReaderHighlight[], page: number, pane: string, versionId: string | null): ReaderHighlight[];
/** 点（这一页的比例坐标）落在哪一条高亮上：后划的盖在上面，先找它；slack 是上下左右多算的一点（比例）。 */
export declare function hitHighlight(highlights: readonly ReaderHighlight[], x: number, y: number, slack?: number): ReaderHighlight | null;
/** 同一页同一栏同一段字划过了（不再划一份）。 */
export declare function findSameHighlight(highlights: readonly ReaderHighlight[], page: number, pane: string, text: string): ReaderHighlight | null;
//# sourceMappingURL=reader-highlights.d.ts.map