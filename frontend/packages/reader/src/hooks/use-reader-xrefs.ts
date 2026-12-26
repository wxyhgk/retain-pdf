// 书里的引用（「图 2.1」「式 (3.21)」）：悬停一会儿浮出预览，点了跳过去。回到跳之前读到的地方归足迹管（app/use-jump-journal）：
// Alt+←，或者点尺子上那个空心的记号（ruler/，2026-12-26；以前这里另记一份、另画一颗「回到第 N 页」）。
// 引用在文字层里认（shared/content/reader-xrefs.ts 的 renderXrefText 包了 span），这里在书页外壳上统一接事件。

import { useEffect, useRef, useState } from "react";

import type { ReaderPaneId } from "../pdf/reader-dom-contract.js";
import { READER_XREF_ATTR, READER_XREF_CLASS, type XrefIndex, type XrefTarget } from "../shared/content/reader-xrefs.js";

export const XREF_PREVIEW_DELAY_MS = 250;

export type XrefPreview = {
  target: XrefTarget;
  pane: ReaderPaneId;
  /** 引用那几个字在屏幕上的位置（预览挂在它旁边）。 */
  anchor: { left: number; top: number; right: number; bottom: number };
};

export function useReaderXrefs({
  shellEl,
  index,
  primaryPane,
  follow,
}: {
  shellEl: HTMLElement | null;
  index: XrefIndex;
  primaryPane: ReaderPaneId;
  /** 跳到这一块（阅读页的 jumpToAnchor）。 */
  follow: (target: XrefTarget, pane: ReaderPaneId) => void;
}) {
  const [preview, setPreview] = useState<XrefPreview | null>(null);
  const timer = useRef<number | null>(null);
  const live = useRef({ index, primaryPane, follow });
  live.current = { index, primaryPane, follow };

  useEffect(() => {
    if (!shellEl) return undefined;
    const xrefOf = (event: Event) => (event.target as Element | null)?.closest?.(`.${READER_XREF_CLASS}`) as HTMLElement | null;
    const clearTimer = () => {
      if (timer.current != null) window.clearTimeout(timer.current);
      timer.current = null;
    };
    const onOver = (event: PointerEvent) => {
      const element = xrefOf(event);
      if (!element) return;
      const target = live.current.index.get(element.getAttribute(READER_XREF_ATTR) || "");
      if (!target) return;
      const pane = (element.closest("[data-reader-pane]")?.getAttribute("data-reader-pane") || live.current.primaryPane) as ReaderPaneId;
      clearTimer();
      timer.current = window.setTimeout(() => {
        const rect = element.getBoundingClientRect();
        setPreview({ target, pane, anchor: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom } });
      }, XREF_PREVIEW_DELAY_MS);
    };
    const onOut = (event: PointerEvent) => {
      const element = xrefOf(event);
      if (!element || element.contains(event.relatedTarget as Node | null)) return;
      clearTimer();
      setPreview(null);
    };
    const onClick = (event: MouseEvent) => {
      const element = xrefOf(event);
      if (!element || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      // 拖着选字时松手也会来 click：选了字就不跳。
      if (`${window.getSelection?.() || ""}`.trim()) return;
      const target = live.current.index.get(element.getAttribute(READER_XREF_ATTR) || "");
      if (!target) return;
      event.preventDefault();
      event.stopPropagation();
      clearTimer();
      setPreview(null);
      const pane = (element.closest("[data-reader-pane]")?.getAttribute("data-reader-pane") || live.current.primaryPane) as ReaderPaneId;
      live.current.follow(target, pane);
    };
    const onScroll = () => {
      clearTimer();
      setPreview(null);
    };
    shellEl.addEventListener("pointerover", onOver);
    shellEl.addEventListener("pointerout", onOut);
    shellEl.addEventListener("click", onClick, true);
    shellEl.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimer();
      shellEl.removeEventListener("pointerover", onOver);
      shellEl.removeEventListener("pointerout", onOut);
      shellEl.removeEventListener("click", onClick, true);
      shellEl.removeEventListener("scroll", onScroll);
    };
  }, [shellEl]);

  return preview;
}
