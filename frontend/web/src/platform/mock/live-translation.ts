// mock 模式下「翻译中看实时译文」的样例：一份 4 页的英文原文 PDF，加上对得上位置的版面和中文译文。
// 什么时候哪一页「译好」跟着翻译过程直播的演示脚本（translation-trace.ts，2026-11-30）：过程里那一页排好版，
// 这里就提交那一页，书页上的框落定和译文叠上来对得上。
// 只给 ?mock= 用，不连后端；截说明书的图、看阅读页的样子都靠它。

import type {
  ReaderLiveTranslationCommitEvent,
  ReaderLiveTranslationLayout,
  ReaderLiveTranslationPageSnapshot,
  ReaderLiveTranslationPort,
} from "@retainpdf/reader/contracts";

import { BODY_LEADING, MARGIN_X, PAGE_HEIGHT, PAGE_WIDTH, placePage, SAMPLE_PAGES } from "./live-sample.js";
import { mockTraceCommitTimes } from "./translation-trace.js";

// 翻译过程直播的演示和这里的提交时间是一套，从这里一起拿。
export { mockTranslationTracePort } from "./translation-trace.js";

function escapePdfText(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

/** 4 页英文原文。偏移量算准了写进 xref，pdf.js 不用走修复路径。 */
export function mockLiveSourcePdfBytes(): Uint8Array<ArrayBuffer> {
  const objects: string[] = [];
  const pageIds: number[] = [];
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
  let next = 4;
  SAMPLE_PAGES.forEach((_, pageIdx) => {
    const ops: string[] = ["BT"];
    for (const block of placePage(pageIdx)) {
      const leading = block.kind === "title" ? 24 : BODY_LEADING;
      block.lines.forEach((line, lineIdx) => {
        const baseline = PAGE_HEIGHT - (block.top + block.size + lineIdx * leading);
        ops.push(`/F1 ${block.size} Tf 1 0 0 1 ${MARGIN_X} ${baseline} Tm (${escapePdfText(line)}) Tj`);
      });
    }
    ops.push(`/F1 9 Tf 1 0 0 1 ${PAGE_WIDTH / 2 - 4} 40 Tm (${pageIdx + 1}) Tj`, "ET");
    const stream = ops.join("\n");
    const contentId = next++;
    const pageId = next++;
    objects[contentId] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
    objects[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Contents ${contentId} 0 R /Resources << /Font << /F1 3 0 R >> >> >>`;
    pageIds.push(pageId);
  });
  objects[2] = `<< /Type /Pages /Count ${pageIds.length} /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] >>`;
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  for (let id = 1; id < objects.length; id += 1) {
    offsets[id] = pdf.length;
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let id = 1; id < objects.length; id += 1) pdf += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(pdf);
}

export function mockLiveTranslationLayout(): ReaderLiveTranslationLayout {
  return {
    pages: SAMPLE_PAGES.map((_, pageIdx) => ({
      page_idx: pageIdx,
      width: PAGE_WIDTH,
      height: PAGE_HEIGHT,
      blocks: placePage(pageIdx).map((block) => ({
        item_id: block.itemId,
        bbox: [MARGIN_X - 2, block.top, PAGE_WIDTH - MARGIN_X + 2, block.bottom] as [number, number, number, number],
        source_text: block.source,
        kind: block.kind,
        typography: { font_size_pt: block.size, leading_em: 1.45 },
      })),
    })),
  };
}

function snapshot(pageIdx: number): ReaderLiveTranslationPageSnapshot {
  return {
    attempt: 1,
    generation: 1,
    page_idx: pageIdx,
    page_hash: `mock-live-${pageIdx}`,
    items: placePage(pageIdx).map((block) => ({
      item_id: block.itemId,
      translated_text: block.translated,
      status: "translated",
    })),
  };
}

function wait(ms: number, signal?: AbortSignal): Promise<boolean> {
  return new Promise((resolve) => {
    if (signal?.aborted) return resolve(false);
    const timer = setTimeout(() => resolve(true), ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      resolve(false);
    }, { once: true });
  });
}

export const mockLiveTranslationPort: ReaderLiveTranslationPort = {
  fetchLayout: async () => mockLiveTranslationLayout(),
  fetchPage: async (_jobId, pageIdx) => {
    if (!SAMPLE_PAGES[pageIdx]) throw new Error(`mock live page ${pageIdx} does not exist`);
    return snapshot(pageIdx);
  },
  // 断线重连时带 afterSeq，从那之后接着发；全发完就一直挂着，像真的流一样等任务结束。
  streamEvents: async (_jobId, options) => {
    const order = mockTraceCommitTimes();
    let previous = 0;
    for (const [index, { pageIdx, at }] of order.entries()) {
      const seq = index + 1;
      if (seq <= (options.afterSeq || 0)) continue;
      if (!await wait(Math.max(0, at - previous), options.signal)) return;
      previous = at;
      const event: ReaderLiveTranslationCommitEvent = {
        event: "translation_units_committed",
        seq,
        attempt: 1,
        generation: 1,
        page_idx: pageIdx,
        page_hash: `mock-live-${pageIdx}`,
        changed_item_ids: placePage(pageIdx).map((block) => block.itemId),
      };
      await options.onEvent(event);
    }
    await new Promise<void>((resolve) => {
      if (options.signal?.aborted) return resolve();
      options.signal?.addEventListener("abort", () => resolve(), { once: true });
    });
  },
};
