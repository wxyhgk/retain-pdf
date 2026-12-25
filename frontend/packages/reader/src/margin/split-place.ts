// 手机上书页从哪一行裂开（2026-12-25）：纯函数和量字的一小段，画在 PageSplit。

/** 一行字占的上下边（书页里的像素）和多宽。 */
export type TextRow = { top: number; bottom: number; width: number };

/** 往下最多找这么远；一行字的框比字高，上下各让掉这么多再算压没压到。 */
const REACH = 36;
const SHRINK = 0.2;

/** 从 `from` 往下找一道缝：不从字中间切过去。找不到干净的（两栏的行对不齐），切到的字最少的那一处。 */
export function splitAt(rows: readonly TextRow[], from: number, height: number): number {
  const lines = rows.map(({ top, bottom, width }) => ({ top: top + (bottom - top) * SHRINK, bottom: bottom - (bottom - top) * SHRINK, width }));
  const last = Math.min(height, from + REACH);
  let best = Math.min(from, height);
  let least = Infinity;
  for (let at = best; at <= last; at += 1) {
    const crossed = lines.reduce((sum, line) => (line.top < at && line.bottom > at ? sum + line.width : sum), 0);
    if (crossed >= least) continue;
    best = at;
    least = crossed;
    if (!crossed) {
      // 缝在两行中间最好看：干净的这一段有多高，切在正中（最多再往下 5 像素）。
      const next = Math.min(...lines.filter((line) => line.top >= at).map((line) => line.top), at + 10);
      return Math.min(height, Math.round((at + next) / 2));
    }
  }
  return best;
}

const ROWS = ".reader-layout-line, .textLayer span:not(.markedContent)";

/** 这一页上的字行；只要 `from` 附近的。 */
export function textRows(slot: Element, from: number): TextRow[] {
  const page = slot.getBoundingClientRect();
  return [...slot.querySelectorAll(ROWS)].flatMap((row) => {
    if (row.closest(".reader-split")) return [];
    const box = row.getBoundingClientRect();
    const top = box.top - page.top;
    const bottom = box.bottom - page.top;
    return box.width > 0 && bottom > from - 60 && top < from + 60 + REACH ? [{ top, bottom, width: box.width }] : [];
  });
}
