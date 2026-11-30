/**
 * 翻译过程直播（2026-11-30，docs/ops/planning/translation-agent/20261130-翻译过程直播.md）：
 * 翻译时每一段、每一页在后端经历了什么。字段照后端给的草案 translation_trace.v1（还没进契约）：
 * 公共字段 seq、ts、engine、attempt、page_idx（从 0 起）、item_ids；type 分十一种（后端 SSE 是 event: translation_trace，payload 里 type 分种类）。
 * 出字（item_draft）、思考（thinking）、作废（batch_reset）只走实时推送不存库，没有 seq。
 * 一批跨几页时按页各发一条（同一个 batch_id，item_ids 只放那一页的），batch_size 写整批几段。
 * item_route 的去向字段叫 route（草案里叫 kind，11-30 和后端定了改 route）。
 */
export type ReaderTraceStep = "ocr" | "translate" | "review" | "render";
export type ReaderTraceRole = "translator" | "reviewer" | "fallback";
export type ReaderTraceRoute = "resubmit" | "to_single" | "keep_origin" | "dead_letter";
type Common = {
    seq?: number;
    /** 毫秒时间戳。 */
    ts: number;
    engine?: "legacy" | "agent";
    attempt?: number;
    page_idx: number;
    item_ids?: string[];
};
export type ReaderTraceEvent = Common & ({
    type: "page_step";
    step: ReaderTraceStep;
    phase: "start" | "end";
} | {
    type: "items_skipped";
    items: {
        item_id: string;
        reason: string;
    }[];
} | {
    type: "batch_sent";
    batch_id: string;
    page_range: [number, number];
    section?: number | null;
    role: ReaderTraceRole;
    attempt_no?: number;
    cached?: boolean;
    batch_size?: number;
} | {
    type: "batch_done";
    batch_id: string;
    elapsed_ms: number;
    ok_ids: string[];
    missing_ids?: string[];
    invalid_ids?: string[];
} | {
    type: "item_route";
    route: ReaderTraceRoute;
    reason: string;
} | {
    type: "term_learned";
    source: string;
    target: string;
    category: string;
    status: "candidate" | "approved";
    action?: string;
} | {
    type: "review_change";
    category: string;
    before: string;
    after: string;
    reason: string;
    verdict?: string;
} | {
    type: "item_doubt";
    source: "translator" | "program";
    reason: string;
} | {
    type: "batch_reset";
    batch_id: string;
    reason: string;
} | {
    type: "item_draft";
    batch_id: string;
    text_so_far: string;
} | {
    type: "thinking";
    batch_id?: string;
    text: string;
});
export type ReaderTraceStreamOptions = {
    signal?: AbortSignal;
    afterSeq?: number;
    onEvent: (event: ReaderTraceEvent) => void;
};
/** 宿主给的翻译过程。stream：实时推，任务结束时 resolve；没有过程可看（不是翻译中、后端还不发）就直接 resolve。 */
export type ReaderTranslationTracePort = {
    stream: (jobId: string, options: ReaderTraceStreamOptions) => Promise<void>;
};
export {};
//# sourceMappingURL=translation-trace.d.ts.map