// 书页占满时，底下两个角上的工具（ReaderCorners）什么时候露着（顶上一行一直在）：
// - 刚打开先展开，往下读（自己滚书页）就收；换模式、回到上次读到的地方带来的滚动不算；
// - 鼠标到书页区底部 LINE_ZONE_PX 以内展开，离开 LINE_HIDE_DELAY_MS 后收；
// - 键盘 Tab 进来展开，焦点在上面时不收（焦点是不是键盘带进来的，在进来那一下记，和顶栏 use-topbar-reveal 一个办法）；
// - 换了模式（按 1 / 2 / 3）闪出来 LINE_FLASH_MS；
// - 触屏没有悬停：点页码展开，点书页、滚动收。
// 有菜单开着、正在输页码时不收，在 CSS 里用 :has 判断（corners.css）；书页两边空着、拿着笔时一直露着（ReaderCorners）。
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

export const LINE_ZONE_PX = 72;
export const LINE_HIDE_DELAY_MS = 900;
export const LINE_FLASH_MS = 1200;
/** 这么久以内动过滚轮、手指、键盘、鼠标键，才算是自己在滚。 */
const OWN_SCROLL_MS = 600;

export type LineState = {
  open: boolean;
  near: boolean;
  keyboard: boolean;
  /** 正在闪："show" 闪完收起，"keep" 本来就展开着、闪完照旧；闪的时候不认滚动。 */
  flash: "" | "show" | "keep";
};
export type LineEvent = "near" | "away" | "focus" | "blur" | "read" | "mode" | "tap" | "outside" | "timeout";

export const LINE_AT_START: LineState = { open: true, near: false, keyboard: false, flash: "" };

/** 鼠标离书页区底多近算「到底下了」。 */
export function isInLineZone(pointerY: number, stageBottom: number): boolean {
  return stageBottom - pointerY < LINE_ZONE_PX;
}

/** 下一刻的样子；wait：多久之后来一次 "timeout"（null 不用了，不写照旧等着）。 */
export function nextLine(state: LineState, event: LineEvent): { state: LineState; wait?: number | null } {
  const held = state.near || state.keyboard;
  switch (event) {
    case "near": return { state: { ...state, open: true, near: true, flash: "" }, wait: null };
    case "away": return state.near ? { state: { ...state, near: false }, wait: state.keyboard ? null : LINE_HIDE_DELAY_MS } : { state };
    case "focus": return { state: { ...state, open: true, keyboard: true }, wait: null };
    case "blur": return state.keyboard ? { state: { ...state, keyboard: false }, wait: state.near ? null : LINE_HIDE_DELAY_MS } : { state };
    case "read": return held || state.flash ? { state } : { state: { ...state, open: false }, wait: null };
    case "mode": return held ? { state } : { state: { ...state, open: true, flash: state.open && state.flash !== "show" ? "keep" : "show" }, wait: LINE_FLASH_MS };
    case "tap": return { state: { ...state, open: true, flash: "" }, wait: null };
    case "outside": return held ? { state } : { state: { ...state, open: false, flash: "" }, wait: null };
    case "timeout": return { state: { ...state, open: held || state.flash === "keep", flash: "" }, wait: null };
  }
}

function isFocusVisible(element: Element): boolean {
  try {
    return element.matches(":focus-visible");
  } catch {
    return false;
  }
}

/** 底下这时露不露着，和「点了一下页码」。`line` 是那几个角的外框，它的父元素（书页区）上听鼠标。 */
export function useLineReveal(line: RefObject<HTMLElement | null>, mode: string): { open: boolean; tap: () => void } {
  const [open, setOpen] = useState(LINE_AT_START.open);
  const state = useRef(LINE_AT_START);
  const timer = useRef<number | null>(null);
  const send = useCallback((event: LineEvent) => {
    const next = nextLine(state.current, event);
    state.current = next.state;
    setOpen(next.state.open);
    if (next.wait === undefined) return;
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = next.wait === null ? null : window.setTimeout(() => { timer.current = null; send("timeout"); }, next.wait);
  }, []);

  useEffect(() => {
    const bar = line.current;
    const stage = bar?.parentElement;
    if (!bar || !stage) return undefined;
    // 书页区的底在布局变了才会动：进来时量一次、窗口改大小时再量，别每次 pointermove 都量（WebKit 量一次就整棵重排）。
    let bottom = stage.getBoundingClientRect().bottom;
    const measure = () => { bottom = stage.getBoundingClientRect().bottom; };
    let touched = 0;
    const own = () => { touched = performance.now(); };
    const onMove = (event: PointerEvent) => {
      if (event.buttons) own();
      if (event.pointerType === "touch") return;
      const near = isInLineZone(event.clientY, bottom);
      if (near !== state.current.near) send(near ? "near" : "away");
    };
    const onLeave = (event: PointerEvent) => { if (event.pointerType !== "touch") send("away"); };
    const onScroll = (event: Event) => {
      if (event.target instanceof Element && event.target.classList.contains("reader-react-scroll-shell") && performance.now() - touched < OWN_SCROLL_MS) send("read");
    };
    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && !bar.contains(event.target as Node)) send("outside");
    };
    const onFocusIn = (event: FocusEvent) => { if (event.target instanceof Element && isFocusVisible(event.target)) send("focus"); };
    const onFocusOut = (event: FocusEvent) => { if (!(event.relatedTarget instanceof Node && bar.contains(event.relatedTarget))) send("blur"); };
    // 在上面按下鼠标：之后留着的焦点不算键盘的。
    const onBarDown = () => send("blur");
    const passive = { capture: true, passive: true } as const;
    for (const type of ["wheel", "touchmove", "keydown", "pointerdown"]) window.addEventListener(type, own, passive);
    stage.addEventListener("scroll", onScroll, passive);
    stage.addEventListener("pointerenter", measure);
    stage.addEventListener("pointermove", onMove, { passive: true });
    stage.addEventListener("pointerleave", onLeave);
    stage.addEventListener("pointerdown", onDown);
    bar.addEventListener("focusin", onFocusIn);
    bar.addEventListener("focusout", onFocusOut);
    bar.addEventListener("pointerdown", onBarDown);
    window.addEventListener("resize", measure);
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = null;
      for (const type of ["wheel", "touchmove", "keydown", "pointerdown"]) window.removeEventListener(type, own, passive);
      stage.removeEventListener("scroll", onScroll, passive);
      stage.removeEventListener("pointerenter", measure);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      stage.removeEventListener("pointerdown", onDown);
      bar.removeEventListener("focusin", onFocusIn);
      bar.removeEventListener("focusout", onFocusOut);
      bar.removeEventListener("pointerdown", onBarDown);
      window.removeEventListener("resize", measure);
    };
  }, [line, send]);

  const lastMode = useRef(mode);
  useEffect(() => {
    if (lastMode.current === mode) return;
    lastMode.current = mode;
    send("mode");
  }, [mode, send]);

  return { open, tap: useCallback(() => send("tap"), [send]) };
}
