// 按住看一眼（2026-11-30，用户定）：在能跳的地方（书里的引用、AI 回答里的页码和出处、目录、搜索结果、书签、待改、笔记、「去过」）
// 按住不放，书页翻到那一处；按住时滚轮照样能看；松手（或拖出去松、切走窗口、按 Esc）回到原来读的地方，像没去过（足迹里不记）。
// 很快按下松开是普通的点：照旧跳过去、留在那里。只认鼠标和笔，触屏的长按以后做手机版再说。
import { useEffect, useRef, useState, type ReactElement } from "react";

import type { PageScrollProgress } from "../shared/types/reader-scroll.js";
import type { JumpJournal } from "./use-jump-journal.js";

/** 按下多久算按住（毫秒）。 */
export const HOLD_PEEK_MS = 250;
/** 按下后挪动超过这么多像素就不算按住（是在拖、在选字）。 */
const MOVE_TOLERANCE_PX = 6;
/** 能按住看一眼的东西：自己标了 data-reader-peek 的，加上书里的引用和提问窗里的页码、出处角标。 */
export const PEEK_SELECTOR = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";

type Peek = { from: PageScrollProgress; release: () => void };

export function useHoldPeek(journal: Pick<JumpJournal, "here" | "restore" | "pause">): { peekingFrom: number | null } {
  const [peekingFrom, setPeekingFrom] = useState<number | null>(null);
  const live = useRef(journal);
  live.current = journal;

  useEffect(() => {
    let timer: number | null = null;
    let start: { x: number; y: number; target: HTMLElement } | null = null;
    let peek: Peek | null = null;
    let swallowClick = false;
    let swallowTimer: number | null = null;

    const clearTimer = () => {
      if (timer != null) window.clearTimeout(timer);
      timer = null;
    };
    const finish = () => {
      clearTimer();
      start = null;
      if (!peek) return;
      const { from, release } = peek;
      peek = null;
      // 跳过去时可能还在滚（平滑滚动、页还没画好）：回原处多试几帧。
      let tries = 0;
      const back = () => {
        if (!live.current.restore(from) && tries < 6) {
          tries += 1;
          requestAnimationFrame(back);
          return;
        }
        requestAnimationFrame(() => { live.current.restore(from); release(); });
      };
      back();
      setPeekingFrom(null);
      // 松手后浏览器还会补一个 click：吞掉，别又跳一次。
      swallowClick = true;
      if (swallowTimer != null) window.clearTimeout(swallowTimer);
      swallowTimer = window.setTimeout(() => { swallowClick = false; }, 400);
    };

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0 || event.pointerType === "touch" || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = (event.target as Element | null)?.closest?.(PEEK_SELECTOR) as HTMLElement | null;
      if (!target) return;
      // 书里的引用在文字层里：按下不让开始选字。
      if (target.classList.contains("reader-xref")) event.preventDefault();
      start = { x: event.clientX, y: event.clientY, target };
      clearTimer();
      timer = window.setTimeout(() => {
        timer = null;
        const from = live.current.here();
        if (!start || !from) return;
        const release = live.current.pause();
        peek = { from, release };
        setPeekingFrom(from.page);
        window.getSelection?.()?.removeAllRanges();
        start.target.click();
      }, HOLD_PEEK_MS);
    };
    const onMove = (event: PointerEvent) => {
      if (!start || peek) return;
      if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > MOVE_TOLERANCE_PX) {
        clearTimer();
        start = null;
      }
    };
    const onUp = () => {
      if (peek) finish();
      else {
        clearTimer();
        start = null;
      }
    };
    const onClick = (event: MouseEvent) => {
      if (!swallowClick) return;
      swallowClick = false;
      event.preventDefault();
      event.stopPropagation();
    };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape" && peek) finish(); };

    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointermove", onMove, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    window.addEventListener("blur", onUp);
    window.addEventListener("click", onClick, true);
    window.addEventListener("keydown", onKey, true);
    return () => {
      clearTimer();
      if (swallowTimer != null) window.clearTimeout(swallowTimer);
      peek?.release();
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      window.removeEventListener("blur", onUp);
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("keydown", onKey, true);
    };
  }, []);

  return { peekingFrom };
}

/** 按住时书页上方的一行：松手回到第几页。 */
export function ReaderPeekHint({ page }: { page: number | null }): ReactElement | null {
  if (!page) return null;
  return <div className="reader-peek-hint" role="status">按住在看 · 松手回到第 {page} 页</div>;
}
