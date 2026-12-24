// 双页阅读开关（2026-12-03）：按书记住（和模式、缩放存在一起），没存过当关。
// 开关之前先 beforeChange()（记下读到哪），排完由阅读锚点按「模式:spread」那个键滚回去（useReadingAnchor）。

import { useCallback, useEffect, useRef, useState } from "react";
import { loadReaderViewState, saveReaderViewState } from "../shared/state/reader-view-state.js";
import type { ReaderSpread } from "../shared/state/reader-spread.js";

export type ReaderSpreadApi = {
  /** 用户选的（对照、窄屏时眼前不一定按两页排，见 effectiveSpread）。 */
  spread: ReaderSpread;
  setSpread: (next: ReaderSpread) => void;
  /** 关 ↔ 开（开的时候回到上次用的那种：封面单独或成对）。 */
  toggleSpread: () => void;
};

export function useReaderSpread(persistenceKey: string, beforeChange?: () => void): ReaderSpreadApi {
  const [spread, setState] = useState<ReaderSpread>(() => loadReaderViewState(persistenceKey)?.spread ?? "off");
  const lastOnRef = useRef<ReaderSpread>(spread === "off" ? "cover" : spread);
  const keyRef = useRef(persistenceKey);
  const spreadRef = useRef(spread);
  spreadRef.current = spread;
  const beforeChangeRef = useRef(beforeChange);
  beforeChangeRef.current = beforeChange;

  useEffect(() => {
    if (keyRef.current === persistenceKey) return;
    keyRef.current = persistenceKey;
    const saved = loadReaderViewState(persistenceKey)?.spread ?? "off";
    if (saved !== "off") lastOnRef.current = saved;
    setState(saved);
  }, [persistenceKey]);

  const setSpread = useCallback((next: ReaderSpread) => {
    if (next === spreadRef.current) return;
    beforeChangeRef.current?.();
    if (next !== "off") lastOnRef.current = next;
    spreadRef.current = next;
    saveReaderViewState(keyRef.current, { spread: next });
    setState(next);
  }, []);

  const toggleSpread = useCallback(() => {
    setSpread(spreadRef.current === "off" ? lastOnRef.current : "off");
  }, [setSpread]);

  return { spread, setSpread, toggleSpread };
}
