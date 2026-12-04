// 出处在原文页上的位置（2026-11-30）：后端给的框是 PDF 点、左上角原点，换成占整页的比例（0–1），书页上画高亮、浮卡里画缩略图都用它。
import type { ReaderCitation } from "../../contracts/ask.js";
import type { RegionFraction } from "../../pdf/RegionCanvas.js";

type Box = [number, number, number, number];

export function toFraction([x0, y0, x1, y1]: Box, size: { width: number; height: number }): RegionFraction {
  return { left: x0 / size.width, top: y0 / size.height, width: (x1 - x0) / size.width, height: (y1 - y0) / size.height };
}

/** 点了出处跳到哪一栏、哪一页（2026-12-04）：只看译文时原文栏不在屏幕上，跳译文栏（译文那一页，后端没给就按原文页号）；
 * 原文、对照跳原文栏。查不到、没页号的是 null。 */
export function citationTarget(
  citation: Pick<ReaderCitation, "found" | "page" | "translatedPage">,
  visibleMode: "source" | "compare" | "translated",
): { pane: "source" | "translated"; page: number } | null {
  if (!citation.found || !citation.page) return null;
  if (visibleMode === "translated") return { pane: "translated", page: citation.translatedPage || citation.page };
  return { pane: "source", page: citation.page };
}

/** 那几句的框（没有行框就用整块的框）。 */
export function citationBoxes(citation: ReaderCitation, size: { width: number; height: number } | null): RegionFraction[] {
  if (!size?.width || !size.height) return [];
  const boxes = citation.sentenceBoxes?.length ? citation.sentenceBoxes : citation.blockBox ? [citation.blockBox] : [];
  return boxes.map((box) => toFraction(box, size));
}

/** 缩略图画哪一块：那几句的行，上下各多留两行看上下文，左右按整段的宽；不画整段（长段落会撑满屏，2026-11-30 真机）。
 * 没有行框时退回整段的框，太扁的上下撑开到至少 minHeight。 */
export function previewRegion(citation: ReaderCitation, size: { width: number; height: number } | null, minHeight = 0.06): RegionFraction | null {
  if (!size?.width || !size.height) return null;
  const lines = citation.sentenceBoxes?.length ? citation.sentenceBoxes : citation.blockBox ? [citation.blockBox] : [];
  if (!lines.length) return null;
  const block = citation.blockBox;
  const heights = lines.map((box) => box[3] - box[1]).sort((a, b) => a - b);
  const lineHeight = citation.sentenceBoxes?.length ? heights[Math.floor(heights.length / 2)] : 0;
  let top = Math.min(...lines.map((box) => box[1])) - lineHeight * 2;
  let bottom = Math.max(...lines.map((box) => box[3])) + lineHeight * 2;
  if (block) {
    top = Math.max(top, block[1]);
    bottom = Math.min(bottom, block[3]);
  }
  const left = Math.min(...lines.map((box) => box[0]), block?.[0] ?? Infinity);
  const right = Math.max(...lines.map((box) => box[2]), block?.[2] ?? -Infinity);
  top /= size.height;
  bottom /= size.height;
  if (bottom - top < minHeight) {
    const grow = (minHeight - (bottom - top)) / 2;
    top = Math.max(0, top - grow);
    bottom = Math.min(1, bottom + grow);
  }
  const pad = 0.015;
  const x0 = Math.max(0, left / size.width - pad);
  const y0 = Math.max(0, top - pad);
  return { left: x0, top: y0, width: Math.min(1, right / size.width + pad) - x0, height: Math.min(1, bottom + pad) - y0 };
}

/** 框在缩略图里的位置（占缩略图的百分比）。 */
export function boxInRegion(box: RegionFraction, region: RegionFraction): { left: string; top: string; width: string; height: string } {
  const pct = (value: number) => `${(value * 100).toFixed(2)}%`;
  return {
    left: pct((box.left - region.left) / region.width),
    top: pct((box.top - region.top) / region.height),
    width: pct(box.width / region.width),
    height: pct(box.height / region.height),
  };
}
