import type { ReaderLiveTranslationLayoutPage } from "../contracts/live-translation.js";
import type { ReaderTraceEvent, ReaderTranslationTracePort } from "../contracts/translation-trace.js";
import { type TraceState } from "./trace-state.js";
export type TraceStore = ReturnType<typeof createTraceStore>;
export declare function createTraceStore(): {
    get: () => TraceState;
    subscribe: (listener: () => void) => () => void;
    push(event: ReaderTraceEvent, record?: boolean): void;
    finish(): void;
    reset(keepRecord?: boolean): void;
    recorded: () => ReaderTraceEvent[];
};
/** 照记下来的时间放一遍（speed 倍速）；返回停下的函数。 */
export declare function replayTrace(store: TraceStore, speed: number, onEnd: () => void): () => void;
/** 一页的过程（书页层用）：别的页变了不重画。 */
export declare function useTracePage(store: TraceStore, pageIdx: number): import("./trace-state.js").TracePage;
export declare function useTraceState(store: TraceStore): TraceState;
export declare function useTranslationTrace({ port, jobId, live, resetKey }: {
    port: ReaderTranslationTracePort | null;
    jobId: string;
    /** 翻译还在跑（有实时译文）：这时才连推送。 */
    live: boolean;
    resetKey: string;
}): {
    store: {
        get: () => TraceState;
        subscribe: (listener: () => void) => () => void;
        push(event: ReaderTraceEvent, record?: boolean): void;
        finish(): void;
        reset(keepRecord?: boolean): void;
        recorded: () => ReaderTraceEvent[];
    };
    started: boolean;
    shown: boolean;
    setShown: import("react").Dispatch<import("react").SetStateAction<boolean>>;
    layout: Map<number, ReaderLiveTranslationLayoutPage>;
    replaying: boolean;
    replay: (speed: number) => void;
};
export type TranslationTrace = ReturnType<typeof useTranslationTrace>;
//# sourceMappingURL=use-translation-trace.d.ts.map