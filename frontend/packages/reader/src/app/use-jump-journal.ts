// 跳转的足迹（2026-11-30，用户：反复跳来跳去最累，要记住跳过的页）：用户自己点的跳转（目录、搜索、书签、引用、AI 回答里的页码和出处、
// 笔记、输入页码……）跳之前记下读到的地方。Alt+← 回去、Alt+→ 再过去；左栏「去过」列出最近去过的地方。
// 一串很快的连跳（搜索里连按回车、目录里点来点去）算一次出门：只记出门前那一处，回去回到那里。
// 「按住看一眼」（use-hold-peek）期间暂停记，松手回来像没去过。翻页键（J/K）、打开时恢复位置不算跳转。
import { useCallback, useEffect, useRef, useState } from "react";

import { applyPageScrollProgress, measurePageScrollProgress } from "../pdf/scroll-to-page.js";
import type { ReaderPaneId } from "../pdf/reader-dom-contract.js";
import type { JumpPlace, JumpSource } from "../shared/types/reader-jump.js";
import type { PageScrollProgress } from "../shared/types/reader-scroll.js";

export type { JumpPlace, JumpSource };

/** 上一跳之后这么久之内又跳，算同一次出门（毫秒）。 */
export const JUMP_CHAIN_MS = 1500;
const BACK_LIMIT = 50;
const VISITED_LIMIT = 30;
/** 跳过去以后等多久量落脚的地方（滚动到位）。 */
const SETTLE_MS = 450;

export type JumpHistory = { back: JumpPlace[]; forward: JumpPlace[]; visited: JumpPlace[] };

export const EMPTY_JUMP_HISTORY: JumpHistory = { back: [], forward: [], visited: [] };

/** 「去过」：同一页只留最新的一条，新的在前。 */
export function addVisited(visited: readonly JumpPlace[], place: JumpPlace): JumpPlace[] {
  return [place, ...visited.filter((entry) => entry.page !== place.page)].slice(0, VISITED_LIMIT);
}

/** 跳之前：记下读到的地方（连跳时不记，回去回到出门前）。 */
export function recordDeparture(history: JumpHistory, here: JumpPlace, chained: boolean): JumpHistory {
  const visited = addVisited(history.visited, here);
  if (chained) return { ...history, visited };
  const last = history.back[history.back.length - 1];
  const back = last && last.page === here.page && Math.abs(last.fraction - here.fraction) < 0.02 ? history.back : [...history.back, here].slice(-BACK_LIMIT);
  return { back, forward: [], visited };
}

/** 后退 / 前进一步：返回要去的地方和新的栈；那边是空的返回 null。 */
export function stepJumpHistory(history: JumpHistory, here: JumpPlace, direction: "back" | "forward"): { to: JumpPlace; history: JumpHistory } | null {
  const from = direction === "back" ? history.back : history.forward;
  if (!from.length) return null;
  const to = from[from.length - 1];
  const rest = from.slice(0, -1);
  return {
    to,
    history: direction === "back"
      ? { ...history, back: rest, forward: [...history.forward, here] }
      : { ...history, back: [...history.back, here], forward: rest },
  };
}

function isTyping(target: EventTarget | null): boolean {
  return Boolean((target as HTMLElement | null)?.closest?.("input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}

export function useJumpJournal({ shellEl, pane, resetKey }: { shellEl: HTMLElement | null; pane: ReaderPaneId; resetKey: string }) {
  const [history, setHistory] = useState<JumpHistory>(EMPTY_JUMP_HISTORY);
  const live = useRef({ shellEl, pane, history });
  live.current = { shellEl, pane, history };
  const lastJump = useRef(0);
  const paused = useRef(0);
  const settle = useRef<number | null>(null);

  useEffect(() => {
    setHistory(EMPTY_JUMP_HISTORY);
    lastJump.current = 0;
  }, [resetKey]);
  useEffect(() => () => { if (settle.current != null) window.clearTimeout(settle.current); }, []);

  const here = useCallback((): PageScrollProgress | null => measurePageScrollProgress(live.current.shellEl, live.current.pane), []);
  const restore = useCallback((place: PageScrollProgress): boolean => applyPageScrollProgress(live.current.shellEl, place, "auto", live.current.pane), []);

  /** 用户自己点的跳转在跳之前调一下。 */
  const mark = useCallback((source: JumpSource) => {
    if (paused.current) return;
    const position = here();
    if (!position) return;
    const now = Date.now();
    const chained = now - lastJump.current < JUMP_CHAIN_MS;
    lastJump.current = now;
    setHistory((current) => recordDeparture(current, { ...position, at: now, source: "跳走前" }, chained));
    if (settle.current != null) window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      settle.current = null;
      const landed = here();
      if (landed && !paused.current) setHistory((current) => ({ ...current, visited: addVisited(current.visited, { ...landed, at: Date.now(), source }) }));
    }, SETTLE_MS);
  }, [here]);

  /** 包一个跳转函数：先记再跳。 */
  const wrap = useCallback(<Args extends unknown[]>(source: JumpSource, jump: (...args: Args) => void) => (...args: Args) => {
    mark(source);
    jump(...args);
  }, [mark]);

  const step = useCallback((direction: "back" | "forward"): boolean => {
    const position = here();
    if (!position) return false;
    const result = stepJumpHistory(live.current.history, { ...position, at: Date.now(), source: "跳走前" }, direction);
    if (!result || !restore(result.to)) return false;
    lastJump.current = 0;
    setHistory(result.history);
    return true;
  }, [here, restore]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!event.altKey || event.metaKey || event.ctrlKey || event.shiftKey || event.defaultPrevented) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (isTyping(event.target)) return;
      // 只有真的走了才拦下（不然浏览器的 Alt+← 后退照旧）。
      if (step(event.key === "ArrowLeft" ? "back" : "forward")) event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  /** 「按住看一眼」期间不记。 */
  const pause = useCallback(() => {
    paused.current += 1;
    return () => { paused.current = Math.max(0, paused.current - 1); };
  }, []);

  return { history, mark, wrap, step, here, restore, pause };
}

export type JumpJournal = ReturnType<typeof useJumpJournal>;
