// 底栏什么时候露出来（2026-12-26 用户同意的「底下淡掉」，以前一直显示）：正中那颗胶囊压着正文最后两三行，往下读的时候让开。
// - 往下滚就淡掉，往回滚一点就出来，出来以后不靠倒计时收，等下一次往下滚；
// - 鼠标到书页区最底下 BOTTOMBAR_ZONE_PX 以内、键盘 Tab 到上面就出来，还在那儿时不收；
// - 刚打开至少露 BOTTOMBAR_FIRST_SHOW_MS，让人知道它在哪。
// 左右两颗只在压着正文时跟着淡（对照、双页、窄窗口），藏的那一下量一次。弹出开着、正在填页码、触屏没有悬停：不藏，在 CSS 里判断（hud.css）。
import { useEffect, useRef, useState, type RefObject } from "react";

import { pageSlotSelector, READER_SCROLL_SHELL_CLASS } from "../../pdf/reader-dom-contract.js";

export const BOTTOMBAR_ZONE_PX = 72;
export const BOTTOMBAR_FIRST_SHOW_MS = 2000;
/** 一个方向上滚过这么多才算数：触控板抬手时会往回弹一点。 */
const DOWN_PX = 24;
const UP_PX = 40;
/** 论文的白边大约占页宽这么多：胶囊只压着白边不算压着字。 */
const PAPER_MARGIN = 0.08;

export type BarSide = "start" | "end";
type Span = { left: number; right: number };

/** 左右两颗胶囊哪颗伸进了书页的正文。pages：眼前的几张书页。 */
export function coveringSides(sides: Readonly<Record<BarSide, Span | null>>, pages: readonly Span[]): BarSide[] {
  const texts = pages.map(({ left, right }) => ({ left: left + (right - left) * PAPER_MARGIN, right: right - (right - left) * PAPER_MARGIN }));
  return (["start", "end"] as const).filter((side) => {
    const bar = sides[side];
    return bar !== null && texts.some((text) => bar.left < text.right && bar.right > text.left);
  });
}

/** 一次滚动以后露不露：travel 是这个方向上一共滚了多少（往下为正）。null 是照旧。 */
export function revealAfterScroll(travel: number): boolean | null {
  if (travel >= DOWN_PX) return false;
  return travel <= -UP_PX ? true : null;
}

function measureSides(bar: HTMLElement, stage: HTMLElement): BarSide[] {
  const span = (element: Element | null): Span | null => {
    const box = element?.getBoundingClientRect();
    return box && box.width > 0 ? { left: box.left, right: box.right } : null;
  };
  const floor = bar.getBoundingClientRect().top;
  const pages = [...stage.querySelectorAll(pageSlotSelector())].map((page) => page.getBoundingClientRect())
    .filter((box) => box.width > 0 && box.top < floor + bar.offsetHeight && box.bottom > floor - stage.clientHeight);
  return coveringSides({ start: span(bar.firstElementChild), end: span(bar.lastElementChild) }, pages);
}

/** 底栏露不露，藏的时候左右哪颗跟着淡。`bar` 的父元素（书页区）上听滚动、鼠标。 */
export function useBottomBarReveal(bar: RefObject<HTMLElement | null>): { shown: boolean; covering: string } {
  const [shown, setShown] = useState(true);
  const [covering, setCovering] = useState("");
  const state = useRef({ near: false, keyboard: false, since: 0 });

  useEffect(() => {
    const footer = bar.current;
    const stage = footer?.parentElement;
    if (!footer || !stage) return undefined;
    const now = state.current;
    now.since = performance.now();
    let bottom = stage.getBoundingClientRect().bottom;
    const measure = () => { bottom = stage.getBoundingClientRect().bottom; };
    let last: { top: number; height: number } | null = null;
    let travel = 0;
    let visible = true;
    const show = (next: boolean) => { visible = next; setShown(next); };
    const onScroll = (event: Event) => {
      const shell = event.target;
      if (!(shell instanceof HTMLElement) || !shell.classList.contains(READER_SCROLL_SHELL_CLASS)) return;
      const next = { top: shell.scrollTop, height: shell.scrollHeight };
      const before = last;
      last = next;
      // 缩放、换排法把内容撑高压矮了：不是人在滚。
      if (!before || before.height !== next.height) return;
      const step = next.top - before.top;
      travel = Math.sign(step) === Math.sign(travel) ? travel + step : step;
      const reveal = revealAfterScroll(travel);
      if (reveal === null) return;
      if (reveal) show(true);
      else if (!now.near && !now.keyboard && performance.now() - now.since >= BOTTOMBAR_FIRST_SHOW_MS) {
        if (visible) setCovering(measureSides(footer, stage).join(" "));
        show(false);
      }
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      now.near = bottom - event.clientY < BOTTOMBAR_ZONE_PX;
      if (now.near) show(true);
    };
    const onLeave = () => { now.near = false; };
    const onFocusIn = (event: FocusEvent) => {
      // 点按钮留下的焦点不算，键盘带进来的才算（和顶栏一样，在焦点进来那一下记）。
      now.keyboard = event.target instanceof Element && event.target.matches(":focus-visible");
      if (now.keyboard) show(true);
    };
    const clearKeyboard = () => { now.keyboard = false; };
    footer.addEventListener("focusin", onFocusIn);
    footer.addEventListener("focusout", clearKeyboard);
    footer.addEventListener("pointerdown", clearKeyboard);
    stage.addEventListener("scroll", onScroll, { capture: true, passive: true });
    stage.addEventListener("pointerenter", measure);
    stage.addEventListener("pointermove", onMove, { passive: true });
    stage.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", measure);
    return () => {
      footer.removeEventListener("focusin", onFocusIn);
      footer.removeEventListener("focusout", clearKeyboard);
      footer.removeEventListener("pointerdown", clearKeyboard);
      stage.removeEventListener("scroll", onScroll, { capture: true });
      stage.removeEventListener("pointerenter", measure);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", measure);
    };
  }, [bar]);

  return { shown, covering };
}
