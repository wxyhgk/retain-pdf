// 提问窗怎么摆（2026-12-26 起只有两种，不再有浮窗）：贴在宿主右边那一栏（左边框拖宽窄，宽度记在本机）、放大盖满。
// 写在书页边上是另一种画法（margin-thread.tsx），不归这里。贴右边时占多宽交给宿主（onLayout），宿主给书页让出右边。
import { useCallback, useEffect, useRef, useState } from "react";

import type { AskWindowMode } from "./AskHeader.js";
import { loadWindowMemory, saveWindowMemory } from "./window-memory.js";

const DOCK_WIDTH = 440;

export function useWindowLayout(onLayout?: (layout: { mode: AskWindowMode; width: number }) => void) {
  const [mode, setMode] = useState<AskWindowMode>("dock");
  const [dockWidth, setDockWidth] = useState(() => loadWindowMemory().dockWidth || DOCK_WIDTH);
  // 浏览器窗口大小变了重新量。
  const [viewport, setViewport] = useState(() => globalThis.innerWidth || 1200);
  useEffect(() => {
    const onResize = () => setViewport(globalThis.innerWidth || 1200);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const width = Math.min(dockWidth, viewport - 16);
  const listener = useRef(onLayout);
  listener.current = onLayout;
  useEffect(() => {
    listener.current?.({ mode, width });
  }, [mode, width]);
  // 拖的时候跟着变，松手记住。
  const resizeDock = useCallback((next: number, done: boolean) => {
    setDockWidth(next);
    if (done) saveWindowMemory({ dockWidth: next });
  }, []);
  return { mode, width, changeMode: setMode, resizeDock };
}
