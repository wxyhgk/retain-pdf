// 停在一段上时，那几个小字和对照的配对线画在哪（2026-12-26 以前是一圈框和工具条）。
//
// - 贴着字算（2026-11-20）：译文比原文短时，按原文块算下半截全是空的。文字层里落在这一块里的字（.textLayer 的 span）
//   取并集，收到字的范围（不超出原块）；没有文字层（关了、还没画好）就照原块。命中还按原块算。
// - 小字写在白边里、不挡字：hover-words-placement.ts。

import { useLayoutEffect, useState, type RefObject } from "react";

import { readerRegionKindForRegion, type ReaderRegionRect } from "../shared/data/reader-regions.js";
import type { ReaderTextHoverTarget } from "./ReaderTextHoverLayer.js";
import { placeHoverWords, type HoverWordsPlace } from "./hover-words-placement.js";

const right = (rect: ReaderRegionRect) => rect.left + rect.width;
const bottom = (rect: ReaderRegionRect) => rect.top + rect.height;

/**
 * 收到字的范围：中心落在原块里的字取并集，四边各留 pad。没有字就照原块。
 * 最多比原块往外多出 slack：排版有时把首行画得比原块上沿还高一点，线不能压在字上。
 */
export function tightenHoverRect(rect: ReaderRegionRect, glyphs: readonly ReaderRegionRect[], pad = 3, slack = 6): ReaderRegionRect {
  let left = Infinity;
  let top = Infinity;
  let maxRight = -Infinity;
  let maxBottom = -Infinity;
  for (const glyph of glyphs) {
    if (glyph.width <= 0 || glyph.height <= 0) continue;
    const cx = glyph.left + glyph.width / 2;
    const cy = glyph.top + glyph.height / 2;
    if (cx < rect.left || cx > right(rect) || cy < rect.top || cy > bottom(rect)) continue;
    left = Math.min(left, glyph.left);
    top = Math.min(top, glyph.top);
    maxRight = Math.max(maxRight, right(glyph));
    maxBottom = Math.max(maxBottom, bottom(glyph));
  }
  if (!Number.isFinite(left)) return rect;
  const tight = {
    left: Math.max(rect.left - slack, left - pad),
    top: Math.max(rect.top - slack, top - pad),
    width: 0,
    height: 0,
  };
  tight.width = Math.min(right(rect) + slack, maxRight + pad) - tight.left;
  tight.height = Math.min(bottom(rect) + slack, maxBottom + pad) - tight.top;
  // 字太少（一两个字的碎块）时收得太小反而看不清是哪块：小于原块三成就照原块。
  if (tight.width * tight.height < rect.width * rect.height * 0.3 && tight.height < 24) return rect;
  return tight;
}

/** 文字层里每个字块（span）相对这一页的位置。 */
function glyphRects(host: HTMLElement): ReaderRegionRect[] {
  const origin = host.getBoundingClientRect();
  return Array.from(host.querySelectorAll<HTMLElement>(".textLayer span")).flatMap((span) => {
    if (!span.textContent?.trim()) return [];
    const box = span.getBoundingClientRect();
    return [{ left: box.left - origin.left, top: box.top - origin.top, width: box.width, height: box.height }];
  });
}

export type HoverPresentation = { rect: ReaderRegionRect; place: HoverWordsPlace } | null;

/** count：要写几个词（没有就不用找地方，照样给出范围）。画面绘制前量好（layout effect）。 */
export function useHoverPresentation(
  hostRef: RefObject<HTMLElement | null>,
  target: ReaderTextHoverTarget | null,
  targets: readonly ReaderTextHoverTarget[],
  pageWidth: number,
  count: number,
): HoverPresentation {
  const [presentation, setPresentation] = useState<HoverPresentation>(null);
  useLayoutEffect(() => {
    if (!target) {
      setPresentation(null);
      return;
    }
    const host = hostRef.current;
    const glyphs = host ? glyphRects(host) : [];
    // 图片按整块算（图里的标注字不算）。
    const isFigure = readerRegionKindForRegion(target.highlight.region) === "figure";
    const rect = glyphs.length && !isFigure ? tightenHoverRect(target.rect, glyphs) : target.rect;
    const others = targets.filter((other) => other.itemId !== target.itemId).map((other) => other.rect);
    setPresentation({ rect, place: placeHoverWords({ frame: rect, others, glyphs, pageWidth, count: Math.max(1, count) }) });
  }, [count, hostRef, pageWidth, target, targets]);
  return presentation && target ? presentation : null;
}
