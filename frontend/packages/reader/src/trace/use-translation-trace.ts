// 翻译过程直播（2026-11-30）：连宿主的过程推送、收进状态（trace-state.ts）、记下来回放；书页层按页订阅，一帧最多通知一次。
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import type { ReaderLiveTranslationLayoutPage } from "../contracts/live-translation.js";
import type { ReaderTraceEvent, ReaderTranslationTracePort } from "../contracts/translation-trace.js";
import { readerLiveTranslation } from "../external.js";
import { applyTrace, EMPTY_TRACE, finishTrace, type TraceState } from "./trace-state.js";

/** 回放时两条事件之间最多等多久（毫秒，按 1× 算）：真翻译里排队、等模型的空档不照原样等。 */
const REPLAY_MAX_GAP_MS = 1800;

export type TraceStore = ReturnType<typeof createTraceStore>;

export function createTraceStore() {
  let state: TraceState = EMPTY_TRACE;
  let recorded: ReaderTraceEvent[] = [];
  const listeners = new Set<() => void>();
  let scheduled = false;
  const notify = () => {
    if (scheduled) return;
    scheduled = true;
    const run = () => {
      scheduled = false;
      listeners.forEach((listener) => listener());
    };
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(run);
    else setTimeout(run, 16);
  };
  return {
    get: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    push(event: ReaderTraceEvent, record = true) {
      if (record) recorded.push(event);
      state = applyTrace(state, event);
      notify();
    },
    finish() {
      state = finishTrace(state);
      notify();
    },
    reset(keepRecord = true) {
      state = EMPTY_TRACE;
      if (!keepRecord) recorded = [];
      notify();
    },
    recorded: () => recorded,
  };
}

/** 照记下来的时间放一遍（speed 倍速）；返回停下的函数。 */
export function replayTrace(store: TraceStore, speed: number, onEnd: () => void): () => void {
  const events = [...store.recorded()];
  store.reset();
  const timers: ReturnType<typeof setTimeout>[] = [];
  let at = 0;
  events.forEach((event, index) => {
    const gap = index ? Math.min(Math.max(event.ts - events[index - 1].ts, 0), REPLAY_MAX_GAP_MS) : 0;
    at += gap / speed;
    timers.push(setTimeout(() => store.push(event, false), at));
  });
  timers.push(setTimeout(() => { store.finish(); onEnd(); }, at + 200));
  return () => timers.forEach(clearTimeout);
}

/** 一页的过程（书页层用）：别的页变了不重画。 */
export function useTracePage(store: TraceStore, pageIdx: number) {
  return useSyncExternalStore(store.subscribe, () => store.get().pages[pageIdx]);
}

export function useTraceState(store: TraceStore): TraceState {
  return useSyncExternalStore(store.subscribe, store.get);
}

export function useTranslationTrace({ port, jobId, live, resetKey }: {
  port: ReaderTranslationTracePort | null;
  jobId: string;
  /** 翻译还在跑（有实时译文）：这时才连推送。 */
  live: boolean;
  resetKey: string;
}) {
  const store = useMemo(() => createTraceStore(), [resetKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const started = useSyncExternalStore(store.subscribe, () => store.get().started);
  const [shown, setShown] = useState(true);
  const [layout, setLayout] = useState<Map<number, ReaderLiveTranslationLayoutPage>>(new Map());
  const [replaying, setReplaying] = useState(false);
  const stopReplay = useRef<(() => void) | null>(null);
  // 翻译中（live）才连；连上就一直接到推送结束（任务结束时宿主那边 resolve），翻完 live 变 false 也不断，换书才断。
  const [armedKey, setArmedKey] = useState("");
  useEffect(() => { if (live) setArmedKey(resetKey); }, [live, resetKey]);
  const armed = armedKey === resetKey;
  useEffect(() => {
    if (!port || !jobId || !armed) return;
    const controller = new AbortController();
    void port.stream(jobId, { signal: controller.signal, onEvent: (event) => store.push(event) })
      .then(() => { if (!controller.signal.aborted) store.finish(); }, () => {});
    return () => controller.abort();
  }, [port, jobId, armed, store]);

  // 有过程了才取版面（每一段在书页上的位置）。
  useEffect(() => {
    if (!started || !jobId) return;
    const live = readerLiveTranslation();
    if (!live) return;
    const controller = new AbortController();
    live.fetchLayout(jobId, { signal: controller.signal }).then(
      (value) => setLayout(new Map(value.pages.map((page) => [page.page_idx, page]))),
      () => {},
    );
    return () => controller.abort();
  }, [started, jobId]);

  useEffect(() => () => stopReplay.current?.(), [store]);

  const replay = useCallback((speed: number) => {
    stopReplay.current?.();
    setShown(true);
    setReplaying(true);
    stopReplay.current = replayTrace(store, speed, () => setReplaying(false));
  }, [store]);

  return { store, started, shown, setShown, layout, replaying, replay };
}

export type TranslationTrace = ReturnType<typeof useTranslationTrace>;
