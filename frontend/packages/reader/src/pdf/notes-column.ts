// 右边钉住旁注时怎么给它留地方（纯函数）。旁注照旧画在书页外面（margin/），和书页一起滚，这里只保证那边够宽：
// 书页大小不变，往左挪；挪到头还不够才让出整条。放大到放不下时旁注让回去，收成号码。

/** 旁注这一条要这么宽（margin-place.ts 的 EDGE + WIDE_FROM 再多一点）。 */
export const NOTES_COLUMN_PX = 300;
/** 让出这一条以后书页至少还要这么宽，不够就当没钉住（记着，宽了自己回来）。 */
export const NOTES_MIN_PAGES_PX = 560;
/** 钉住的目录占多宽（toc.css 的 --reader-sidebar-width）。 */
export const TOC_COLUMN_PX = 248;

export const notesFit = (stageWidth: number): boolean => stageWidth - NOTES_COLUMN_PX >= NOTES_MIN_PAGES_PX;

/**
 * 书页右边垫多少（pad），旁注才够宽；垫完书页右边一共空多宽（blank，这一条的头照它对齐）。
 * `width` 是让出旁注以后的宽度，`pages` 是书页占多宽（双页是两张）。本来就空着一大截时少垫一点，书页尽量待在中间；
 * 对照时两栏平分 `width`，右边那栏外面整条留着。
 */
export function notesPad({ width, room, pages, compare = false }: { width: number; room: number; pages: number; compare?: boolean }): { pad: number; blank: number } {
  if (room <= 0) return { pad: 0, blank: 0 };
  const full = width + room;
  // 几栏平分（对照两栏）：书页在自己那一栏里居中，右边空着的 = pad + (一栏 − 书页) ÷ 2。
  const columns = compare ? 2 : 1;
  const enough = (room + pages / 2 - full / (2 * columns)) / (1 - 1 / (2 * columns));
  const pad = Math.round(Math.max(0, Math.min(room, full - pages * columns, enough)));
  return { pad, blank: Math.round(pad + Math.max(0, (full - pad) / columns - pages) / 2) };
}
