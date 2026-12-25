// 书上一块 → 图片（带进提问的截图、放上白板的图）：有这一栏的 pdf.js 文档就重新画（清楚），没有就从屏幕上那张画布裁。
import { READER_PAGE_ATTR, READER_PANE_ATTR } from "./reader-dom-contract.js";
import type { RegionFraction, RegionPdfDocument } from "./RegionCanvas.js";
import { cropCanvasImage, renderRegionImage } from "./region-image.js";

export type CaptureDocuments = {
  source: RegionPdfDocument | null;
  translated: RegionPdfDocument | null;
  /** 译文栏用 HTML 画时没有译文 PDF：截译文时现下一份，不从屏幕上截（屏幕的画布是底下的原文页）。 */
  loadTranslated?: () => Promise<RegionPdfDocument | null>;
};

export async function captureRegion(docs: CaptureDocuments, { page, pane, region, canvas }: {
  page: number;
  pane: "source" | "translated";
  region: RegionFraction;
  canvas?: HTMLCanvasElement | null;
}): Promise<Blob> {
  const pdf = docs[pane] ?? (pane === "translated" ? await docs.loadTranslated?.() ?? null : null);
  if (pdf) return renderRegionImage(pdf, page, region);
  const onScreen = canvas ?? document.querySelector<HTMLCanvasElement>(`[${READER_PANE_ATTR}="${pane}"] [${READER_PAGE_ATTR}="${page}"] canvas`);
  if (!onScreen) throw new Error(`第 ${page} 页还没画出来，翻到那一页再试`);
  return cropCanvasImage(onScreen, region);
}
