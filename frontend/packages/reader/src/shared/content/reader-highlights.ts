// 高亮的纯函数（2026-12-03）：哪几条画在这一页这一栏、点在哪一条上、同一处划过没有。扩展在 extensions/builtin/highlights.tsx。
import type { ReaderHighlight } from "../../contracts/highlights.js";

/** 这一页这一栏要画的：栏对得上；译文上的只画正在读的那一版（没记版本的、宿主没给版本的照画）。 */
export function highlightsOnPage(
  highlights: readonly ReaderHighlight[],
  page: number,
  pane: string,
  versionId: string | null,
): ReaderHighlight[] {
  return highlights.filter((highlight) => highlight.page === page && highlight.pane === pane
    && !(pane === "translated" && highlight.versionId && versionId && highlight.versionId !== versionId));
}

/** 点（这一页的比例坐标）落在哪一条高亮上：后划的盖在上面，先找它；slack 是上下左右多算的一点（比例）。 */
export function hitHighlight(highlights: readonly ReaderHighlight[], x: number, y: number, slack = 0.002): ReaderHighlight | null {
  for (let index = highlights.length - 1; index >= 0; index -= 1) {
    const highlight = highlights[index];
    if (highlight.rects.some((rect) => x >= rect.x - slack && x <= rect.x + rect.w + slack && y >= rect.y - slack && y <= rect.y + rect.h + slack)) return highlight;
  }
  return null;
}

/** 同一页同一栏同一段字划过了（不再划一份）。 */
export function findSameHighlight(highlights: readonly ReaderHighlight[], page: number, pane: string, text: string): ReaderHighlight | null {
  const target = `${text || ""}`.trim();
  return highlights.find((highlight) => highlight.page === page && highlight.pane === pane && highlight.text.trim() === target) ?? null;
}
