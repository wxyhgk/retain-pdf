// 上下滚的书页：按住鼠标中键拖着走。竖着滚的是整个阅读区，横着滚的是鼠标底下那一栏
// （对照时另一栏由 use-pane-horizontal-sync 跟上）。
import { useEffect } from "react";

import { middleDrag } from "../pdf/middle-drag.js";
import { READER_PDF_PANE_CLASS } from "../pdf/reader-dom-contract.js";

export function useMiddleDragScroll(shellEl: HTMLElement | null): void {
  useEffect(() => {
    if (!shellEl) return undefined;
    return middleDrag(shellEl, (target) => {
      const pane = target.closest?.<HTMLElement>(`.${READER_PDF_PANE_CLASS}`) ?? null;
      const from = { top: shellEl.scrollTop, left: pane?.scrollLeft ?? 0 };
      // 手里有笔，鼠标还是那支笔的样子（InkLayer）。
      const pen = target.closest("[data-ink-active]");
      return {
        cursor: pen ? getComputedStyle(pen).cursor : "grabbing",
        move: (dx, dy) => {
          shellEl.scrollTop = from.top - dy;
          if (pane) pane.scrollLeft = from.left - dx;
        },
      };
    });
  }, [shellEl]);
}
