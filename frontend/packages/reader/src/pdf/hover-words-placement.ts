// 鼠标停在一段上，旁边出的「改」「放大」几个小字写在哪（2026-12-26，以前是一圈框加三颗圆钮）：
// 写在这一段左边的白边里、和第一行齐；左边有字（双栏的右边那栏）就写右边；两边都有字，写在这一段上面，垫一块纸色。
// 「字」是文字层里的 span，竖排的页边印章（Downloaded from…）不算；页眉、页码不在任何块里，所以不能只按块的范围算。
import type { ReaderRegionRect } from "../shared/data/reader-regions.js";

/** 一个词的宽（两个字）、一行多高；离字这么远。 */
export const WORD_WIDTH = 28;
export const WORD_ROW = 22;
export const WORDS_GAP = 10;
/** 手机上白边窄：挤到离纸边、离字这么近还算放得下。 */
const LEAST_GAP = 2;

/** left / top：这几个字的左上角（相对这一页）；over：没有白边可写，横着写在这一段上面。 */
export type HoverWordsPlace = { side: "left" | "right" | "over"; left: number; top: number };

const right = (rect: ReaderRegionRect) => rect.left + rect.width;
const bottom = (rect: ReaderRegionRect) => rect.top + rect.height;
const meets = (a: ReaderRegionRect, b: ReaderRegionRect) =>
  Math.min(right(a), right(b)) - Math.max(a.left, b.left) > 1 && Math.min(bottom(a), bottom(b)) - Math.max(a.top, b.top) > 1;
const isVerticalStamp = (glyph: ReaderRegionRect) => glyph.height > 40 && glyph.height > glyph.width * 2.5;

export function placeHoverWords({ frame, others, glyphs = [], pageWidth, count }: {
  /** 这一段（贴着字的范围）。 */
  frame: ReaderRegionRect;
  /** 这一页别的块。 */
  others: readonly ReaderRegionRect[];
  /** 这一页文字层里的字。 */
  glyphs?: readonly ReaderRegionRect[];
  pageWidth: number;
  /** 几个词，竖着排。 */
  count: number;
}): HoverWordsPlace {
  const taken = [...others.filter((other) => !meets(other, frame)), ...glyphs.filter((glyph) => glyph.width > 0 && glyph.height > 0 && !isVerticalStamp(glyph) && !meets(glyph, frame))];
  const free = (left: number) => !taken.some((rect) => meets({ left, top: frame.top, width: WORD_WIDTH, height: count * WORD_ROW }, rect));
  const before = Math.max(LEAST_GAP, frame.left - WORDS_GAP - WORD_WIDTH);
  if (before + WORD_WIDTH + LEAST_GAP <= frame.left && free(before)) return { side: "left", left: before, top: frame.top };
  const after = Math.min(pageWidth - LEAST_GAP - WORD_WIDTH, right(frame) + WORDS_GAP);
  if (after >= right(frame) + LEAST_GAP && free(after)) return { side: "right", left: after, top: frame.top };
  return { side: "over", left: Math.max(0, frame.left), top: Math.max(0, frame.top - WORD_ROW) };
}

/** 鼠标从这一段斜着移向那几个字，要先经过白边：白边里挨着这一段的那一条都算没离开。 */
export function inWordsLane(frame: ReaderRegionRect, { side, left }: HoverWordsPlace, x: number, y: number): boolean {
  if (side === "over" || y < frame.top - LEAST_GAP || y > bottom(frame) + LEAST_GAP) return false;
  return side === "left" ? x >= left && x <= frame.left + LEAST_GAP : x >= right(frame) - LEAST_GAP && x <= left + WORD_WIDTH;
}
