import type { ReaderTraceEvent, ReaderTraceRole, ReaderTraceStep } from "../contracts/translation-trace.js";
export type TraceItemStatus = "queued" | "skipped" | "sent" | "drafting" | "translated" | "retry" | "reviewing" | "done" | "kept";
export type TraceTone = "send" | "ok" | "term" | "edit" | "doubt" | "retry" | "kept" | "skip" | "done";
export type TraceHistoryEntry = {
    ts: number;
    text: string;
    tone: TraceTone;
};
export type TraceEdit = {
    before: string;
    after: string;
    reason: string;
};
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
    terms: {
        source: string;
        target: string;
    }[];
    history: TraceHistoryEntry[];
};
export type TracePage = {
    steps: Partial<Record<ReaderTraceStep, "active" | "done">>;
    items: Record<string, TraceItem>;
    /** 最近的几个一闪而过的效果（学到术语、审校改字），key 用 id。 */
    fx: TraceFx[];
};
export type TraceFx = {
    id: number;
    kind: "term" | "edit";
    itemId: string;
    text: string;
};
export type TraceBatch = {
    role: ReaderTraceRole;
    section: number | null;
    ids: string[];
    range: [number, number];
};
export type TraceState = {
    started: boolean;
    finished: boolean;
    pages: Record<number, TracePage>;
    batches: Record<string, TraceBatch>;
    stage: string;
    thinking: string;
    counts: {
        terms: number;
        edits: number;
        doubts: number;
        retries: number;
        done: number;
    };
    fxSeq: number;
};
export declare const EMPTY_TRACE: TraceState;
/** 收一条过程事件。 */
export declare function applyTrace(state: TraceState, event: ReaderTraceEvent): TraceState;
/** 推送结束：任务翻完了（或断了）。 */
export declare function finishTrace(state: TraceState): TraceState;
/** 一页的步骤走到哪：几步做完了、正在做哪一步。 */
export declare function pageProgress(page: TracePage | undefined): {
    done: number;
    active: ReaderTraceStep | null;
};
export declare const TRACE_STEP_NAMES: Record<ReaderTraceStep, string>;
//# sourceMappingURL=trace-state.d.ts.map