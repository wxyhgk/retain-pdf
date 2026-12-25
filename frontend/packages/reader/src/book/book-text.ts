// 「书本」的字：摊在眼前的一两页，各铺一份看不见的 pdf.js 文字层（和上下滚的书页同一种），放在屏幕外面。
// 选字就是在它上面落浏览器自己的选区，所以复制、整个选公式、提问、高亮都照旧；屏幕上看到的选区另外画进纸里（book-paint.ts）。
import { pdfjs } from "react-pdf";

import type { RegionPdfDocument } from "../pdf/RegionCanvas.js";
import { wordInText } from "../pdf/word-in-text.js";
import { READER_PAGE_ATTR, READER_PANE_ATTR } from "../pdf/reader-dom-contract.js";

/** 平铺的页有多宽（CSS 像素）：和平常看书差不多大，字框量得准。 */
const FLAT_WIDTH = 900;

export type Caret = { node: Text; offset: number };
type Piece = { node: Text; left: number; top: number; right: number; bottom: number };
type FlatPage = { page: number; slot: HTMLElement; width: number; height: number; pieces: Piece[] };

type TextPage = {
  getViewport(options: { scale: number }): { width: number; height: number };
  getTextContent(): Promise<unknown>;
};

export class BookText {
  private pages = new Map<number, FlatPage>();
  private wanted = "";
  private serial = 0;

  constructor(private host: HTMLElement, private pane: "source" | "translated", private pdf: RegionPdfDocument) {}

  /** 眼前换成这几页；翻走的那几页连同上面的选区一起拿掉。 */
  async show(numbers: readonly number[]): Promise<void> {
    const key = numbers.join(",");
    if (key === this.wanted) return;
    this.wanted = key;
    const serial = ++this.serial;
    for (const [n, flat] of this.pages) {
      if (numbers.includes(n)) continue;
      flat.slot.remove();
      this.pages.delete(n);
    }
    for (const n of numbers) {
      if (this.pages.has(n)) continue;
      const flat = await this.lay(n);
      if (serial !== this.serial) return;
      this.pages.set(n, flat);
      // 按页码先后排：选区能从左页一直拖到右页。
      const after = [...this.pages.values()].find((other) => other.page > n);
      this.host.insertBefore(flat.slot, after?.slot ?? null);
      flat.slot.style.left = `${(n % 2) * (FLAT_WIDTH + 40)}px`;
      flat.pieces = measure(flat.slot);
    }
  }

  private async lay(n: number): Promise<FlatPage> {
    const page = (await this.pdf.getPage(n)) as unknown as TextPage;
    const scale = FLAT_WIDTH / page.getViewport({ scale: 1 }).width;
    const viewport = page.getViewport({ scale });
    const slot = document.createElement("div");
    slot.className = "reader-book-flat-page";
    slot.setAttribute(READER_PAGE_ATTR, `${n}`);
    slot.setAttribute(READER_PANE_ATTR, this.pane);
    slot.style.width = `${viewport.width}px`;
    slot.style.height = `${viewport.height}px`;
    const layer = document.createElement("div");
    layer.className = "textLayer";
    layer.style.setProperty("--scale-factor", `${scale}`);
    slot.append(layer);
    const content = await page.getTextContent();
    await new pdfjs.TextLayer({ textContentSource: content as never, container: layer, viewport: viewport as never }).render();
    return { page: n, slot, width: viewport.width, height: viewport.height, pieces: [] };
  }

  slotOf(page: number): FlatPage | null {
    return this.pages.get(page) ?? null;
  }

  pageOfSlot(slot: Element): FlatPage | null {
    for (const flat of this.pages.values()) if (flat.slot === slot) return flat;
    return null;
  }

  /** 这一处（页宽高的比例）压着字；行和行之间、紧挨着字的也算（从那里起手拖是要选字，不是翻页）。 */
  onText(page: number, x: number, y: number): boolean {
    const flat = this.pages.get(page);
    if (!flat) return false;
    const px = x * flat.width;
    const py = y * flat.height;
    return flat.pieces.some((piece) => {
      const high = piece.bottom - piece.top;
      return px >= piece.left - high && px <= piece.right + high && py >= piece.top - 0.6 * high && py <= piece.bottom + 0.6 * high;
    });
  }

  /** 这一处压着 pattern 认的词。 */
  onWord(page: number, x: number, y: number, pattern: RegExp | null | undefined): boolean {
    const flat = this.pages.get(page);
    if (!flat || !pattern) return false;
    const { left, top } = flat.slot.getBoundingClientRect();
    return Boolean(wordInText(flat.slot, pattern, left + x * flat.width, top + y * flat.height));
  }

  /** 离这一处最近的字缝。同一行里先认近的那一段（双栏时不跳到另一栏），没有同一行的再认上下最近的。 */
  caretAt(page: number, x: number, y: number): Caret | null {
    const flat = this.pages.get(page);
    if (!flat?.pieces.length) return null;
    const px = x * flat.width;
    const py = y * flat.height;
    let best: Piece | null = null;
    let least = Infinity;
    for (const piece of flat.pieces) {
      const dx = Math.max(0, piece.left - px, px - piece.right);
      const dy = Math.max(0, piece.top - py, py - piece.bottom);
      const far = dy === 0 && dx < flat.width / 4 ? dx / 100 : dx + 3 * dy;
      if (far < least) [best, least] = [piece, far];
    }
    return best ? { node: best.node, offset: offsetAt(best.node, flat.slot.getBoundingClientRect().left + px) } : null;
  }

  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(page: number, x: number, y: number): { start: Caret; end: Caret } | null {
    const caret = this.caretAt(page, x, y);
    if (!caret) return null;
    const [from, to] = wordRange(caret.node.data, caret.offset);
    return { start: { node: caret.node, offset: from }, end: { node: caret.node, offset: to } };
  }

  clear(): void {
    this.serial += 1;
    this.wanted = "";
    this.pages.clear();
    this.host.replaceChildren();
  }
}

/** 一段文字里 offset 处的词 [起, 止)。 */
export function wordRange(text: string, offset: number): [number, number] {
  const at = Math.min(Math.max(0, offset), Math.max(0, text.length - 1));
  const Segmenter = (Intl as { Segmenter?: typeof Intl.Segmenter }).Segmenter;
  if (Segmenter) {
    for (const { segment, index, isWordLike } of new Segmenter(undefined, { granularity: "word" }).segment(text)) {
      if (at < index + segment.length) return isWordLike === false && !segment.trim() ? [index, index] : [index, index + segment.length];
    }
  }
  return [at, Math.min(text.length, at + 1)];
}

/** 两个字缝谁在前。 */
export function before(a: Caret, b: Caret): boolean {
  if (a.node === b.node) return a.offset <= b.offset;
  return Boolean(a.node.compareDocumentPosition(b.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}

function measure(slot: HTMLElement): Piece[] {
  const origin = slot.getBoundingClientRect();
  const out: Piece[] = [];
  const walker = document.createTreeWalker(slot, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    if (!node.data.trim() || !node.parentElement) continue;
    const box = node.parentElement.getBoundingClientRect();
    if (box.width < 0.5) continue;
    out.push({ node, left: box.left - origin.left, top: box.top - origin.top, right: box.right - origin.left, bottom: box.bottom - origin.top });
  }
  return out;
}

/** 屏幕横坐标落在这段字的第几个字缝（字从左往右排，二分着量）。 */
function offsetAt(node: Text, clientX: number): number {
  const range = document.createRange();
  const right = (offset: number) => {
    range.setStart(node, 0);
    range.setEnd(node, offset);
    return range.getBoundingClientRect().right;
  };
  let low = 0;
  let high = node.length;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (right(middle) <= clientX) low = middle;
    else high = middle;
  }
  const from = low ? right(low) : node.parentElement?.getBoundingClientRect().left ?? 0;
  const offset = clientX > (from + right(high)) / 2 ? high : low;
  // 不落在一个字的两半中间（数学字母、生僻字占两个码元）。
  return /[\uDC00-\uDFFF]/.test(node.data[offset] ?? "") ? offset + 1 : offset;
}
