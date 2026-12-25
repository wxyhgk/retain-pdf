// 选区按行收成色带（2026-12-03 从 ReaderSelectionLayer 挪出来）：选字层画自己的选区、高亮扩展存成这一页上的几条矩形，都用它。
// selectionBands 是屏幕坐标；selectionPageRects 再按书页分开、换成这一页宽高的比例（0–1），缩放、切模式都不错位（和画笔一样）。
import { READER_NATURAL_HEIGHT_ATTR, READER_PAGE_ATTR, READER_PANE_ATTR, READER_PDF_PANE_CLASS } from "./reader-dom-contract.js";
import { SELECTABLE_LAYER } from "./page-selection.js";
import { mergeSelectionRects, type SelectionRect } from "../shared/content/selection-text.js";

/** 选区在书页文字层里的部分，按行收成色带（屏幕坐标）；每个字框先裁到它那一栏露出来的范围里（对照时栏可能左右滚着）。 */
export function selectionBands(selection: Selection | null): SelectionRect[] {
  return !selection || selection.isCollapsed || !selection.rangeCount ? [] : rangeBands(selection.getRangeAt(0));
}

/** 一段范围（不一定是用户选的，考考我标出处那一句也用）按行收成色带。 */
export function rangeBands(range: Range): SelectionRect[] {
  const common = range.commonAncestorContainer;
  const nodes: Text[] = common.nodeType === 3 ? [common as Text] : (() => {
    const out: Text[] = [];
    const walker = document.createTreeWalker(common, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) if (range.intersectsNode(node)) out.push(node as Text);
    return out;
  })();
  const rects: SelectionRect[] = [];
  const clips = new Map<Element, DOMRect>();
  for (const node of nodes) {
    const layer = node.parentElement?.closest(SELECTABLE_LAYER);
    if (!layer) continue;
    const pane = layer.closest(`.${READER_PDF_PANE_CLASS}`) ?? layer;
    let clip = clips.get(pane);
    if (!clip) {
      clip = pane.getBoundingClientRect();
      clips.set(pane, clip);
    }
    const part = document.createRange();
    part.selectNodeContents(node);
    if (node === range.startContainer) part.setStart(node, range.startOffset);
    if (node === range.endContainer) part.setEnd(node, range.endOffset);
    // 只有空格的那几段（pdf.js 把行尾的空格也放成一段，宽度常常拉到栏外）不画：色带只盖字。
    if (!part.toString().trim()) continue;
    for (const rect of part.getClientRects()) {
      const left = Math.max(rect.left, clip.left);
      const right = Math.min(rect.right, clip.right);
      if (right - left > 0.5) rects.push({ left, top: rect.top, right, bottom: rect.bottom });
    }
  }
  // HTML 页照版面画的那层里，公式是一个嵌套的 SVG（没有字）：选区碰到它就整个算进色带。
  const scope = common.nodeType === 1 ? (common as Element) : common.parentElement;
  for (const math of scope?.querySelectorAll<SVGElement>(".reader-layout-page svg.reader-layout-math") ?? []) {
    if (!range.intersectsNode(math)) continue;
    const rect = math.getBoundingClientRect();
    if (rect.width > 0.5) rects.push({ left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom });
  }
  return mergeSelectionRects(rects);
}

/** 一页上的几条矩形：x、y、w、h 都是这一页宽高的比例。 */
export type PageRect = { x: number; y: number; w: number; h: number };
/** 一页书在屏幕上的位置：left、top、宽、内容的高（HTML 页的页槽可能比页高，按 data-natural-height 算）。 */
export type PageBox = { page: number; pane: string; left: number; top: number; width: number; height: number };
export type PageRects = { page: number; pane: string; rects: PageRect[] };

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** 色带按中心点落在哪一页分开，换成那一页的比例；落在页外的丢掉。按页出现的先后排。 */
export function bandsToPageRects(bands: readonly SelectionRect[], pages: readonly PageBox[]): PageRects[] {
  const out = new Map<string, PageRects>();
  for (const band of bands) {
    const cx = (band.left + band.right) / 2;
    const cy = (band.top + band.bottom) / 2;
    const box = pages.find((page) => cx >= page.left && cx <= page.left + page.width && cy >= page.top && cy <= page.top + page.height);
    if (!box || box.width <= 0 || box.height <= 0) continue;
    const x = clamp01((band.left - box.left) / box.width);
    const y = clamp01((band.top - box.top) / box.height);
    const rect = { x, y, w: clamp01((band.right - box.left) / box.width) - x, h: clamp01((band.bottom - box.top) / box.height) - y };
    if (rect.w <= 0 || rect.h <= 0) continue;
    const key = `${box.pane}:${box.page}`;
    const entry = out.get(key) ?? { page: box.page, pane: box.pane, rects: [] };
    entry.rects.push(rect);
    out.set(key, entry);
  }
  return [...out.values()];
}

/** 一个页槽（[data-reader-page][data-reader-pane]）在屏幕上的位置；还没排出来（宽是 0）是 null。 */
export function pageBoxOf(slot: Element): PageBox | null {
  const rect = slot.getBoundingClientRect();
  if (!rect.width) return null;
  const offsetWidth = (slot as HTMLElement).offsetWidth || 0;
  const scale = offsetWidth ? rect.width / offsetWidth : 1;
  const natural = Number(slot.getAttribute(READER_NATURAL_HEIGHT_ATTR)) || 0;
  return {
    page: Number(slot.getAttribute(READER_PAGE_ATTR)) || 0,
    pane: slot.getAttribute(READER_PANE_ATTR) || "",
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: natural ? natural * scale : rect.height,
  };
}

/** 现在的选区按页分开的矩形（比例坐标）。 */
export function selectionPageRects(selection: Selection | null = globalThis.getSelection?.() ?? null): PageRects[] {
  const bands = selectionBands(selection);
  if (!bands.length) return [];
  const pages: PageBox[] = [];
  for (const slot of document.querySelectorAll(`[${READER_PAGE_ATTR}][${READER_PANE_ATTR}]`)) {
    const box = pageBoxOf(slot);
    if (box) pages.push(box);
  }
  return bandsToPageRects(bands, pages);
}
