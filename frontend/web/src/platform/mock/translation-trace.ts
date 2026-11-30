// 演示模式的翻译过程直播（2026-11-30）：拿样例书（live-sample.ts）编一段 agent 按节翻的过程，约 30 秒放完：
// 读版面 → 第 1 节（第 1–2 页）一起交给模型、逐字出字、学到术语、标一段拿不准 → 审校改一处 → 排版落定 → 第 2 节（漏了一段、重交）……
// 字段照后端草案 translation_trace.v1（contracts/translation-trace.ts）。跨页的一批按页各发一条，同一个 batch_id。
// 只给 ?mock= 用；实时译文的演示（live-translation.ts）照这里每页排好版的时间提交那一页。
import type { ReaderTraceEvent, ReaderTranslationTracePort } from "@retainpdf/reader/contracts";

import { mockLiveSampleBlocks } from "./live-sample.js";

/** 去掉 ts 的事件（按种类分开去，union 上直接 Omit 会把各种类的字段都丢掉）。 */
type Unstamped = ReaderTraceEvent extends infer E ? (E extends unknown ? Omit<E, "ts"> : never) : never;
type Scripted = { at: number; event: Unstamped };
type Block = ReturnType<typeof mockLiveSampleBlocks>[number][number];

const OCR_START = 400;
const DRAFT_TICK = 110;
const DRAFT_CHUNK = 7;

/** 审校要改的：译者先交的是 before，审校改成 after（after 在最终译文里）。 */
const REVIEW: Record<string, { before: string; after: string; reason: string; category: string }> = {
  "mock-live-p0-b2": { before: "所以翻译后的页面能够与源文本逐行比较", after: "所以译文页可以和原文逐行对照", reason: "去翻译腔，句子改短", category: "style" },
  "mock-live-p2-b1": { before: "实时覆盖层", after: "实时叠加", reason: "和前文的说法统一", category: "number_term" },
};
const TERMS: Record<string, [string, string, string][]> = {
  "mock-live-p0-b1": [["machine translation", "机器翻译", "term"], ["layout", "版式", "term"]],
  "mock-live-p0-b2": [["formula", "公式", "term"]],
  "mock-live-p1-b1": [["block", "块", "term"]],
  "mock-live-p2-b1": [["overlay", "实时叠加", "term"]],
  "mock-live-p2-b2": [["glossary", "术语表", "term"]],
};
const DOUBT: Record<string, string> = {
  "mock-live-p1-b2": "「committed」照程序里的说法译成「提交」，一般读者可能看不懂",
};
/** 第一次交回来时漏了的段（重交一次）。 */
const MISSING = new Set(["mock-live-p3-b1"]);
const SECTIONS = [
  {
    pages: [0, 1],
    thinking: ["通读这一节：讲跨语言读论文、页面怎么处理，说明文，口气平实", "「layout」指页面排版，译「版式」；「block」统一译「块」", "第 2 页末段的 committed 是程序里的说法，先照字面译，标一下拿不准"],
    review: "审校：对照原文看意思，第 1 页第 3 段太书面",
  },
  {
    pages: [2, 3],
    thinking: ["这一节讲检查结果和局限，沿用前一节定的术语", "「overlay」前文已经定成「实时叠加」"],
    review: "审校：「实时覆盖层」和前文不一致",
  },
];

function draftOf(block: Block): string {
  const review = REVIEW[block.itemId];
  return review ? block.translated.replace(review.after, review.before) : block.translated;
}

/** 编出整段过程（at 是从开始算的毫秒）。 */
export function buildMockTraceScript(): { events: Scripted[]; commitAt: Map<number, number> } {
  const pages = mockLiveSampleBlocks();
  const events: Scripted[] = [];
  const commitAt = new Map<number, number>();
  const stored = new WeakSet<object>();
  const add = (at: number, event: Unstamped, keep = true) => {
    const full = { engine: "agent", attempt: 1, ...event } as Unstamped;
    if (keep) stored.add(full);
    events.push({ at, event: full });
  };
  const ids = (pageIdx: number, skip: Set<string> = new Set()) => pages[pageIdx].map((block) => block.itemId).filter((id) => !skip.has(id));

  pages.forEach((_, pageIdx) => {
    add(OCR_START + pageIdx * 150, { type: "page_step", page_idx: pageIdx, step: "ocr", phase: "start" });
    add(OCR_START + 700 + pageIdx * 200, { type: "page_step", page_idx: pageIdx, step: "ocr", phase: "end" });
  });
  let t = OCR_START + 700 + pages.length * 200 + 400;

  SECTIONS.forEach((section, sectionIndex) => {
    const number = sectionIndex + 1;
    const range: [number, number] = [section.pages[0], section.pages[section.pages.length - 1]];
    const batch = `s${number}-translate`;
    const size = section.pages.reduce((sum, pageIdx) => sum + ids(pageIdx, MISSING).length, 0);
    for (const pageIdx of section.pages) add(t, { type: "page_step", page_idx: pageIdx, step: "translate", phase: "start" });
    add(t, { type: "thinking", page_idx: range[0], batch_id: batch, text: section.thinking[0] }, false);
    t += 500;
    for (const pageIdx of section.pages) {
      add(t, { type: "batch_sent", page_idx: pageIdx, item_ids: ids(pageIdx, MISSING), batch_id: batch, page_range: range, section: number, role: "translator", batch_size: size });
    }
    t += 900;
    // 按段的顺序逐字出来。
    let thought = 1;
    for (const pageIdx of section.pages) {
      for (const block of pages[pageIdx]) {
        if (MISSING.has(block.itemId)) continue;
        const chars = [...draftOf(block)];
        for (let end = DRAFT_CHUNK; end < chars.length + DRAFT_CHUNK; end += DRAFT_CHUNK) {
          add(t, { type: "item_draft", page_idx: pageIdx, item_ids: [block.itemId], batch_id: batch, text_so_far: chars.slice(0, end).join("") }, false);
          t += DRAFT_TICK;
        }
        for (const [source, target, category] of TERMS[block.itemId] ?? []) {
          t += 250;
          add(t, { type: "term_learned", page_idx: pageIdx, item_ids: [block.itemId], source, target, category, status: "candidate", action: "add" });
        }
        if (DOUBT[block.itemId]) {
          t += 250;
          add(t, { type: "item_doubt", page_idx: pageIdx, item_ids: [block.itemId], source: "translator", reason: DOUBT[block.itemId] });
        }
        if (section.thinking[thought] && block.kind === "title") {
          add(t, { type: "thinking", page_idx: pageIdx, batch_id: batch, text: section.thinking[thought] }, false);
          thought += 1;
        }
        t += 200;
      }
    }
    if (section.thinking[thought]) add(t, { type: "thinking", page_idx: range[0], batch_id: batch, text: section.thinking[thought] }, false);
    for (const pageIdx of section.pages) {
      const missing = ids(pageIdx).filter((id) => MISSING.has(id));
      add(t, { type: "batch_done", page_idx: pageIdx, batch_id: batch, elapsed_ms: t - 1400, ok_ids: ids(pageIdx, MISSING), missing_ids: missing });
    }
    // 漏了的重交一次。
    for (const pageIdx of section.pages) {
      for (const block of pages[pageIdx].filter((entry) => MISSING.has(entry.itemId))) {
        t += 700;
        add(t, { type: "item_route", page_idx: pageIdx, item_ids: [block.itemId], route: "resubmit", reason: "整节交回来时这一段没有段号" });
        t += 500;
        add(t, { type: "batch_sent", page_idx: pageIdx, item_ids: [block.itemId], batch_id: `${batch}-retry`, page_range: [pageIdx, pageIdx], section: number, role: "fallback", attempt_no: 2 });
        t += 600;
        const chars = [...draftOf(block)];
        for (let end = DRAFT_CHUNK; end < chars.length + DRAFT_CHUNK; end += DRAFT_CHUNK) {
          add(t, { type: "item_draft", page_idx: pageIdx, item_ids: [block.itemId], batch_id: `${batch}-retry`, text_so_far: chars.slice(0, end).join("") }, false);
          t += DRAFT_TICK;
        }
        add(t, { type: "batch_done", page_idx: pageIdx, batch_id: `${batch}-retry`, elapsed_ms: 1800, ok_ids: [block.itemId] });
      }
    }
    t += 500;
    for (const pageIdx of section.pages) {
      add(t, { type: "page_step", page_idx: pageIdx, step: "translate", phase: "end" });
      add(t, { type: "page_step", page_idx: pageIdx, step: "review", phase: "start" });
    }
    // 审校：整节一次，改要改的那几处。
    const reviewBatch = `s${number}-review`;
    add(t, { type: "thinking", page_idx: range[0], batch_id: reviewBatch, text: section.review }, false);
    const reviewSize = section.pages.reduce((sum, pageIdx) => sum + ids(pageIdx).length, 0);
    for (const pageIdx of section.pages) add(t, { type: "batch_sent", page_idx: pageIdx, item_ids: ids(pageIdx), batch_id: reviewBatch, page_range: range, section: number, role: "reviewer", batch_size: reviewSize });
    t += 2200;
    for (const pageIdx of section.pages) {
      for (const block of pages[pageIdx]) {
        const review = REVIEW[block.itemId];
        if (!review) continue;
        add(t, { type: "review_change", page_idx: pageIdx, item_ids: [block.itemId], category: review.category, before: review.before, after: review.after, reason: review.reason, verdict: "must_fix" });
        t += 1600;
      }
    }
    for (const pageIdx of section.pages) add(t, { type: "batch_done", page_idx: pageIdx, batch_id: reviewBatch, elapsed_ms: 2600, ok_ids: ids(pageIdx) });
    t += 700;
    for (const pageIdx of section.pages) {
      add(t, { type: "page_step", page_idx: pageIdx, step: "review", phase: "end" });
      add(t, { type: "page_step", page_idx: pageIdx, step: "render", phase: "start" });
      t += 600;
      add(t, { type: "page_step", page_idx: pageIdx, step: "render", phase: "end" });
      commitAt.set(pageIdx, t - 150);
      t += 300;
    }
    t += 600;
  });
  // 按时间排（同一刻的保持写的先后），存库的再按这个顺序编 seq。
  events.sort((a, b) => a.at - b.at);
  let seq = 0;
  for (const entry of events) if (stored.has(entry.event)) entry.event = { ...entry.event, seq: ++seq };
  return { events, commitAt };
}

/** 实时译文的演示照这个时间提交每一页（按时间先后）。 */
export function mockTraceCommitTimes(): { pageIdx: number; at: number }[] {
  return [...buildMockTraceScript().commitAt].map(([pageIdx, at]) => ({ pageIdx, at })).sort((a, b) => a.at - b.at);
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

export const mockTranslationTracePort: ReaderTranslationTracePort = {
  stream: async (_jobId, options) => {
    const { events } = buildMockTraceScript();
    const start = Date.now();
    for (const { at, event } of events) {
      if (!await wait(Math.max(0, start + at - Date.now()), options.signal)) return;
      options.onEvent({ ...event, ts: start + at } as ReaderTraceEvent);
    }
  },
};
