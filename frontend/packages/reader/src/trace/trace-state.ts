// 翻译过程直播的状态（2026-11-30）：把后端推来的一条条过程事件（contracts/translation-trace.ts）收成「每一段现在在哪一步、经历过什么」
// 「每一页走到哪一步」「现在在干什么」。纯函数，按页分开存：一条事件只换掉它那一页，别的页的对象不变，书页层只重画动了的那页。
import type { ReaderTraceEvent, ReaderTraceRole, ReaderTraceStep } from "../contracts/translation-trace.js";

export type TraceItemStatus = "queued" | "skipped" | "sent" | "drafting" | "translated" | "retry" | "reviewing" | "done" | "kept";
export type TraceTone = "send" | "ok" | "term" | "edit" | "doubt" | "retry" | "kept" | "skip" | "done";
export type TraceHistoryEntry = { ts: number; text: string; tone: TraceTone };
export type TraceEdit = { before: string; after: string; reason: string };
export type TraceItem = {
  id: string;
  status: TraceItemStatus;
  /** 到目前为止的译文（出字、审校改过的）。 */
  draft: string;
  /** 一起交给模型的那一批（同一批的框一起亮）。 */
  batch: string | null;
  doubt: string | null;
  note: string | null;
  edits: TraceEdit[];
  terms: { source: string; target: string }[];
  history: TraceHistoryEntry[];
};
export type TracePage = {
  steps: Partial<Record<ReaderTraceStep, "active" | "done">>;
  items: Record<string, TraceItem>;
  /** 最近的几个一闪而过的效果（学到术语、审校改字），key 用 id。 */
  fx: TraceFx[];
};
export type TraceFx = { id: number; kind: "term" | "edit"; itemId: string; text: string };
export type TraceBatch = { role: ReaderTraceRole; section: number | null; ids: string[]; range: [number, number] };
export type TraceState = {
  started: boolean;
  finished: boolean;
  pages: Record<number, TracePage>;
  batches: Record<string, TraceBatch>;
  stage: string;
  thinking: string;
  counts: { terms: number; edits: number; doubts: number; retries: number; done: number };
  fxSeq: number;
};

export const EMPTY_TRACE: TraceState = Object.freeze({
  started: false,
  finished: false,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0,
}) as TraceState;

const STEP_NAMES: Record<ReaderTraceStep, string> = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" };
const ROUTE_TEXT = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" } as const;
const FX_KEEP = 6;

function emptyItem(id: string): TraceItem {
  return { id, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}

function pageRange([from, to]: [number, number]): string {
  return from === to ? `第 ${from + 1} 页` : `第 ${from + 1}–${to + 1} 页`;
}

/** 换掉一页里的几段（没有的先建）。 */
function patchItems(state: TraceState, pageIdx: number, ids: readonly string[], change: (item: TraceItem) => TraceItem): TraceState {
  if (!ids.length) return state;
  const page = state.pages[pageIdx] ?? { steps: {}, items: {}, fx: [] };
  const items = { ...page.items };
  for (const id of ids) items[id] = change(items[id] ?? emptyItem(id));
  return { ...state, pages: { ...state.pages, [pageIdx]: { ...page, items } } };
}

function log(item: TraceItem, ts: number, text: string, tone: TraceTone, patch: Partial<TraceItem> = {}): TraceItem {
  return { ...item, ...patch, history: [...item.history, { ts, text, tone }] };
}

function addFx(state: TraceState, pageIdx: number, fx: Omit<TraceFx, "id">): TraceState {
  const page = state.pages[pageIdx] ?? { steps: {}, items: {}, fx: [] };
  const id = state.fxSeq + 1;
  return { ...state, fxSeq: id, pages: { ...state.pages, [pageIdx]: { ...page, fx: [...page.fx, { ...fx, id }].slice(-FX_KEEP) } } };
}

function batchLabel(batch: TraceBatch): string {
  if (batch.role === "reviewer") return `审校${pageRange(batch.range)}`;
  if (batch.role === "fallback") return "重交漏掉的段";
  return batch.section ? `第 ${batch.section} 节 · 翻译${pageRange(batch.range)}` : `翻译${pageRange(batch.range)}`;
}

/** 收一条过程事件。 */
export function applyTrace(state: TraceState, event: ReaderTraceEvent): TraceState {
  const ts = event.ts;
  const page = event.page_idx;
  const ids = event.item_ids ?? [];
  const next: TraceState = state.started ? state : { ...state, started: true };
  switch (event.type) {
    case "page_step": {
      const current = next.pages[page] ?? { steps: {}, items: {}, fx: [] };
      let out: TraceState = {
        ...next,
        pages: { ...next.pages, [page]: { ...current, steps: { ...current.steps, [event.step]: event.phase === "start" ? "active" : "done" } } },
      };
      if (event.phase === "start" && (event.step === "ocr" || event.step === "render")) out = { ...out, stage: `${STEP_NAMES[event.step]}第 ${page + 1} 页` };
      if (event.step === "render" && event.phase === "end") {
        const landing = Object.values(out.pages[page].items).filter((item) => item.status !== "skipped" && item.status !== "kept" && item.status !== "done");
        out = patchItems(out, page, landing.map((item) => item.id), (item) => log(item, ts, "排好版，落到书页上", "done", { status: "done" }));
        out = { ...out, counts: { ...out.counts, done: out.counts.done + landing.length } };
      }
      return out;
    }
    case "items_skipped": {
      let out = next;
      for (const { item_id, reason } of event.items) {
        out = patchItems(out, page, [item_id], (item) => log(item, ts, `不用翻：${reason}`, "skip", { status: "skipped", note: reason }));
      }
      return out;
    }
    case "batch_sent": {
      const known = next.batches[event.batch_id];
      const batch: TraceBatch = { role: event.role, section: event.section ?? null, ids: [...(known?.ids ?? []), ...ids], range: event.page_range };
      const others = (event.batch_size ?? ids.length) - 1;
      const text = event.role === "reviewer"
        ? `交给审校（这一批 ${event.batch_size ?? ids.length} 段）`
        : event.role === "fallback"
          ? "单独重交给模型"
          : `${others ? `和 ${others} 段一起` : "单独"}交给模型${batch.section ? `（第 ${batch.section} 节）` : ""}`;
      const out = patchItems({ ...next, batches: { ...next.batches, [event.batch_id]: batch }, stage: batchLabel(batch) }, page, ids, (item) => log(
        item, ts, `${text}${event.cached ? " · 缓存里有" : ""}`, "send",
        { status: event.role === "reviewer" ? "reviewing" : "sent", batch: event.batch_id },
      ));
      return out;
    }
    case "item_draft":
      return patchItems(next, page, ids.slice(0, 1), (item) => ({ ...item, status: item.status === "reviewing" ? "reviewing" : "drafting", draft: event.text_so_far }));
    case "batch_reset":
      return patchItems(next, page, next.batches[event.batch_id]?.ids ?? ids, (item) => log(item, ts, `作废重来：${event.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const seconds = `${(event.elapsed_ms / 1000).toFixed(1)} 秒`;
      const reviewer = next.batches[event.batch_id]?.role === "reviewer";
      let out = patchItems(next, page, event.ok_ids, (item) => log(item, ts, reviewer ? `审校看完 · ${seconds}` : `译好了 · ${seconds}`, "ok", { status: "translated" }));
      const missing = [...(event.missing_ids ?? []), ...(event.invalid_ids ?? [])];
      out = patchItems(out, page, missing, (item) => log(item, ts, (event.missing_ids ?? []).includes(item.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" }));
      return out;
    }
    case "item_route": {
      const kept = event.route === "keep_origin" || event.route === "dead_letter";
      const out = patchItems(next, page, ids, (item) => log(item, ts, `${ROUTE_TEXT[event.route]}：${event.reason}`, kept ? "kept" : "retry", {
        status: kept ? "kept" : "retry",
        note: kept ? event.reason : item.note,
      }));
      return { ...out, counts: { ...out.counts, retries: out.counts.retries + (kept ? 0 : ids.length) } };
    }
    case "term_learned": {
      let out = patchItems(next, page, ids.slice(0, 1), (item) => log(item, ts, `学到术语：${event.source} → ${event.target}`, "term", { terms: [...item.terms, { source: event.source, target: event.target }] }));
      out = { ...out, counts: { ...out.counts, terms: out.counts.terms + 1 } };
      return ids[0] ? addFx(out, page, { kind: "term", itemId: ids[0], text: `${event.source} → ${event.target}` }) : out;
    }
    case "review_change": {
      let out = patchItems(next, page, ids.slice(0, 1), (item) => log(item, ts, `审校改了：${event.before} → ${event.after}（${event.reason}）`, "edit", {
        draft: item.draft.includes(event.before) ? item.draft.replace(event.before, event.after) : item.draft,
        edits: [...item.edits, { before: event.before, after: event.after, reason: event.reason }],
      }));
      out = { ...out, counts: { ...out.counts, edits: out.counts.edits + 1 } };
      return ids[0] ? addFx(out, page, { kind: "edit", itemId: ids[0], text: event.reason }) : out;
    }
    case "item_doubt": {
      const out = patchItems(next, page, ids.slice(0, 1), (item) => log(item, ts, `拿不准：${event.reason}`, "doubt", { doubt: event.reason }));
      return { ...out, counts: { ...out.counts, doubts: out.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...next, thinking: event.text };
    default:
      return next;
  }
}

/** 推送结束：任务翻完了（或断了）。 */
export function finishTrace(state: TraceState): TraceState {
  return state.started ? { ...state, finished: true, stage: "翻完了", thinking: "" } : state;
}

/** 一页的步骤走到哪：几步做完了、正在做哪一步。 */
export function pageProgress(page: TracePage | undefined): { done: number; active: ReaderTraceStep | null } {
  const order: ReaderTraceStep[] = ["ocr", "translate", "review", "render"];
  const steps = page?.steps ?? {};
  return {
    done: order.filter((step) => steps[step] === "done").length,
    active: order.find((step) => steps[step] === "active") ?? null,
  };
}

export const TRACE_STEP_NAMES = STEP_NAMES;
