// 「书本」里动过的笔的撤销、重做：写的、擦的、荧光笔划的高亮在一条线上，底栏那排笔旁边的两颗按钮和 ⌘Z / ⇧⌘Z 用。
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { isReaderPanelTarget } from "../hooks/use-reader-keyboard.js";

type Step = { undo: () => unknown; redo: () => unknown };
export type BookHistory = { push: (step: Step) => void; undo: () => void; redo: () => void; canUndo: boolean; canRedo: boolean };

export function useBookHistory(on: boolean, scope: string): BookHistory {
  const done = useRef<Step[]>([]);
  const undone = useRef<Step[]>([]);
  const busy = useRef<Promise<unknown>>(Promise.resolve());
  const [, redraw] = useState(0);
  const changed = useCallback(() => redraw((count) => count + 1), []);
  useEffect(() => {
    done.current = [];
    undone.current = [];
    changed();
  }, [scope, changed]);
  const push = useCallback((step: Step) => {
    done.current = [...done.current.slice(-49), step];
    undone.current = [];
    changed();
  }, [changed]);
  // 高亮要等后端存好、删好：一步一步来，连着按不会乱。
  const go = useCallback((from: typeof done, to: typeof done, way: "undo" | "redo") => {
    const step = from.current.pop();
    if (!step) return;
    to.current.push(step);
    busy.current = busy.current.then(() => step[way]()).catch(() => {});
    changed();
  }, [changed]);
  const undo = useCallback(() => go(done, undone, "undo"), [go]);
  const redo = useCallback(() => go(undone, done, "redo"), [go]);

  useEffect(() => {
    if (!on) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.key.toLowerCase() !== "z") return;
      if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable='true']")) return;
      // 焦点在右边的面板里（白板……）：⌘Z 是它自己的。
      if (isReaderPanelTarget(event.target)) return;
      const stack = event.shiftKey ? undone : done;
      if (!stack.current.length) return;
      event.preventDefault();
      // 画笔扩展自己也听 ⌘Z（上下滚的书页上用），这里管了就不让它再撤一次。
      event.stopImmediatePropagation();
      if (event.shiftKey) redo();
      else undo();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [on, undo, redo]);

  const canUndo = done.current.length > 0;
  const canRedo = undone.current.length > 0;
  return useMemo(() => ({ push, undo, redo, canUndo, canRedo }), [push, undo, redo, canUndo, canRedo]);
}
