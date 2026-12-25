// 按住页码左右拖出来的尺子（ReaderRuler）：手指在哪算第几页、刻度隔几页画一道、章名放得下就写。都是纯函数。

/** 从按下的地方起，往左拖到尺子头上是第 1 页、往右拖到尾是最后一页，中间按比例：从哪一页开始拖都到得了两头，也不会一拖就跳。 */
export function rulerPage({ start, from, x, left, right, pages }: { start: number; from: number; x: number; left: number; right: number; pages: number }): number {
  const room = x < from ? from - left : right - from;
  const part = room > 0 ? Math.min(1, Math.abs(x - from) / room) : 1;
  const page = x < from ? start - part * (start - 1) : start + part * (pages - start);
  return Math.min(Math.max(Math.round(page), 1), Math.max(pages, 1));
}

/** 这一页在尺子上离头多远。 */
export function rulerX(page: number, pages: number, width: number): number {
  return pages > 1 ? ((Math.min(Math.max(page, 1), pages) - 1) / (pages - 1)) * width : 0;
}

/** 刻度隔几页画一道：两道之间至少 5 像素。 */
export function rulerStep(pages: number, width: number): number {
  const gap = width / Math.max(pages - 1, 1);
  return [1, 2, 5, 10, 20, 50, 100].find((step) => step * gap >= 5) ?? 200;
}

export type RulerLabel = { id: string; title: string; x: number; width: number; current: boolean };

/** 章名写在哪、能写多宽：到下一章为止，太挤的不写；手指所在的那一章一定写，压到的别的章让开。 */
export function rulerLabels(chapters: readonly { id: string; title: string; page: number | null }[], currentId: string | null, pages: number, width: number): RulerLabel[] {
  const GAP = 12;
  const LEAST = 44;
  const MOST = 180;
  const marks = chapters.flatMap(({ id, title, page }) => (page === null ? [] : [{ id, title, x: rulerX(page, pages, width) }]));
  const at = marks.findIndex((mark) => mark.id === currentId);
  const own = at < 0 ? null : { ...marks[at]!, width: Math.min(MOST, width) };
  // 靠近尾巴的往回挪一点，别伸出去。
  if (own) own.x = Math.max(0, Math.min(own.x, width - Math.min(own.width, own.title.length * 14)));
  return marks.flatMap((mark, index): RulerLabel[] => {
    if (own && index === at) return [{ ...own, current: true }];
    const next = marks[index + 1]?.x ?? width;
    const stop = own && index < at ? Math.min(next, own.x) : next;
    const room = Math.min(MOST, stop - mark.x - GAP);
    const under = own && index > at && mark.x < own.x + Math.min(own.width, own.title.length * 14) + GAP;
    return room < LEAST || under ? [] : [{ ...mark, width: room, current: false }];
  });
}
