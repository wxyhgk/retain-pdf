// 出处在原文页上的位置（2026-11-30）：后端给的框是 PDF 点、左上角原点，换成占整页的比例（0–1），书页上画高亮、浮卡里画缩略图都用它。
import type { ReaderCitation } from "../../contracts/ask.js";
import type { RegionFraction } from "../../pdf/RegionCanvas.js";

type Box = [number, number, number, number];

export function toFraction([x0, y0, x1, y1]: Box, size: { width: number; height: number }): RegionFraction {
  return { left: x0 / size.width, top: y0 / size.height, width: (x1 - x0) / size.width, height: (y1 - y0) / size.height };
}

/** 那几句的框（没有行框就用整块的框）。 */
export function citationBoxes(citation: ReaderCitation, size: { width: number; height: number } | null): RegionFraction[] {
  if (!size?.width || !size.height) return [];
  const boxes = citation.sentenceBoxes?.length ? citation.sentenceBoxes : citation.blockBox ? [citation.blockBox] : [];
  return boxes.map((box) => toFraction(box, size));
}

/** 缩略图画哪一块：整段和那几句的外框，太扁的上下多留一些，至少有几行高。 */
export function previewRegion(citation: ReaderCitation, size: { width: number; height: number } | null, minHeight = 0.06): RegionFraction | null {
  if (!size?.width || !size.height) return null;
  const boxes = [...(citation.blockBox ? [citation.blockBox] : []), ...(citation.sentenceBoxes ?? [])];
  if (!boxes.length) return null;
  const left = Math.min(...boxes.map((box) => box[0])) / size.width;
  const right = Math.max(...boxes.map((box) => box[2])) / size.width;
  let top = Math.min(...boxes.map((box) => box[1])) / size.height;
  let bottom = Math.max(...boxes.map((box) => box[3])) / size.height;
  if (bottom - top < minHeight) {
    const grow = (minHeight - (bottom - top)) / 2;
    top = Math.max(0, top - grow);
    bottom = Math.min(1, bottom + grow);
  }
  const pad = 0.015;
  const x0 = Math.max(0, left - pad);
  const y0 = Math.max(0, top - pad);
  return { left: x0, top: y0, width: Math.min(1, right + pad) - x0, height: Math.min(1, bottom + pad) - y0 };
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
