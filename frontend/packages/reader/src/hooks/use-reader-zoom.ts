// 阅读器缩放。用户自己调过的按书记着，只看一栏、两页并排（对照、双页）各记各的；没调过的用默认大小，
// 默认多大由外壳量好书页区以后告诉这里（setZoomFrame，pdf/reader-zoom.ts 的 comfortZoom），窗口、钉住的目录变了跟着变。
// 变更时保持视口中心不偏右 / 上跳。

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import {
  clampReaderZoom,
  defaultZoomForMode,
  preserveScrollCenter,
  readerViewportWidth,
} from "../pdf/reader-zoom.js";
import {
  loadReaderViewState,
  saveReaderViewState,
} from "../shared/state/reader-view-state.js";

export type ReaderZoomChangeOptions = {
  /** 默认 true：按比例把视口中心钉住。滚轮缩放自己按鼠标位置对齐，传 false。 */
  keepScroll?: boolean;
};

export type ReaderZoomChange = (zoom: number, options?: ReaderZoomChangeOptions) => void;

/** paired：两页并排（对照、双页）；zoom：这样排默认多大。 */
export type ReaderZoomFrame = { paired: boolean; zoom: number };

export type ReaderZoomApi = {
  userZoom: number;
  /** 没自己调过时的默认大小；调过是 null。 */
  autoZoom: number | null;
  onZoomChange: ReaderZoomChange;
  resetZoom: () => void;
  setZoomFrame: (frame: ReaderZoomFrame) => void;
};

type Chosen = { page: number | null; pair: number | null };

function loadChosen(scope: string): Chosen {
  const saved = loadReaderViewState(scope);
  return { page: saved?.pageZoom ?? null, pair: saved?.pairZoom ?? null };
}

export function useReaderZoom(
  initialMode?: string,
  shellRef?: RefObject<HTMLElement | null>,
  persistenceKey = "",
): ReaderZoomApi {
  const [chosen, setChosen] = useState(() => loadChosen(persistenceKey));
  // 外壳还没量好之前按模式和视口估一个。
  const [frame, setFrame] = useState<ReaderZoomFrame>(() => ({
    paired: initialMode === "compare",
    zoom: defaultZoomForMode(initialMode, readerViewportWidth()),
  }));
  const own = frame.paired ? chosen.pair : chosen.page;
  const userZoom = own ?? frame.zoom;
  const now = useRef({ zoom: userZoom, frame, scope: persistenceKey });
  now.current.zoom = userZoom;
  now.current.frame = frame;
  const pendingRatioRef = useRef(1);

  useEffect(() => {
    if (now.current.scope === persistenceKey) return;
    now.current.scope = persistenceKey;
    pendingRatioRef.current = 1;
    setChosen(loadChosen(persistenceKey));
  }, [persistenceKey]);

  const setZoomFrame = useCallback((next: ReaderZoomFrame) => {
    // 不按比例钉视口中心：换模式自己会冻结并恢复阅读位置（beginModeSwitch），窗口变宽变窄由 use-keep-page-on-resize 管。
    setFrame((old) => (old.paired === next.paired && Math.abs(old.zoom - next.zoom) < 0.0005 ? old : next));
  }, []);

  const change = useCallback((value: number | null, keepScroll: boolean) => {
    const { zoom: before, frame: { paired, zoom: fallback }, scope } = now.current;
    const next = value ?? fallback;
    if (value !== null && Math.abs(next - before) < 0.0005) return;
    pendingRatioRef.current = keepScroll ? next / (before || 1) : 1;
    now.current.zoom = next;
    saveReaderViewState(scope, paired ? { pairZoom: value ?? undefined } : { pageZoom: value ?? undefined });
    setChosen((old) => (paired ? { ...old, pair: value } : { ...old, page: value }));
  }, []);
  const onZoomChange = useCallback<ReaderZoomChange>((zoom, options) => change(clampReaderZoom(zoom), options?.keepScroll !== false), [change]);
  const resetZoom = useCallback(() => change(null, true), [change]);

  // 页宽变更提交后，按比例把滚动钉回视口中心
  useLayoutEffect(() => {
    const ratio = pendingRatioRef.current;
    if (Math.abs(ratio - 1) < 0.001) {
      return;
    }
    pendingRatioRef.current = 1;
    preserveScrollCenter(shellRef?.current, ratio);
  }, [userZoom, shellRef]);

  return { userZoom, autoZoom: own === null ? frame.zoom : null, onZoomChange, resetZoom, setZoomFrame };
}
