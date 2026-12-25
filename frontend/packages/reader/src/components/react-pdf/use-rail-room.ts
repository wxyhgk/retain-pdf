// 右边浮着的东西（右上角的胶囊、全书的尺子）放得下吗（2026-12-25：手机上、窄窗口的对照里，它们盖着正文每行的最后几个字）：
// 量书页右边空着多少，加上纸自己的白边，不够它宽就收窄：胶囊收成贴边的小把手，尺子贴着白边、线短一半。
import { useLayoutEffect, useRef, useState, type RefObject } from "react";

import { pageSlotSelector, READER_GRID_CLASS, READER_PDF_PANE_CLASS } from "../../pdf/reader-dom-contract.js";

/** 论文的右白边大约占页宽这么多（窄的也有）。 */
const PAPER_MARGIN = 0.06;
/** 「书本」开着时书页区窄于这个数，书就顶到两边了（和 book.css 换排法的宽度一样）。 */
const BOOK_NARROW_PX = 600;

/** 页边写着旁注（margin/）时，胶囊不能盖住书页外面的号码：号码这一列这么宽（margin.css）。 */
const NUMBERS_PX = 34;

export function isRailTight(gutter: number, pageWidth: number, railWidth: number, notes = false): boolean {
  if (notes) return pageWidth > 0 && gutter < railWidth + NUMBERS_PX;
  return pageWidth > 0 && gutter + pageWidth * PAPER_MARGIN < railWidth;
}

/** changes：会让书页变宽变窄的东西（缩放、换模式）变了就再量。notes：这会儿页边写着旁注。 */
export function useRailRoom(rail: RefObject<HTMLElement | null>, changes: string, notes = false): boolean {
  return useRailGutter(rail, changes, notes).tight;
}

/** 同上，另外给出书页右边空着多宽（像素；「书本」里是 0）。 */
export function useRailGutter(rail: RefObject<HTMLElement | null>, changes: string, notes = false): { tight: boolean; gutter: number } {
  const [tight, setTight] = useState(false);
  const [gutter, setGutter] = useState(0);
  // 整个有多宽、离右边多远：只在没收起来的时候量得到，记着。
  const need = useRef(0);
  useLayoutEffect(() => {
    const host = rail.current;
    const stage = host?.parentElement;
    if (!host || !stage) return undefined;
    const measure = () => {
      const area = stage.getBoundingClientRect();
      if (!host.hasAttribute("data-tight")) need.current = area.right - host.getBoundingClientRect().left;
      if (stage.querySelector(":scope > .reader-book")) {
        setTight(area.width <= BOOK_NARROW_PX);
        setGutter(0);
        return;
      }
      // 最后三张里最靠右的：对照时右边那一栏排在后面，双页一行两张。
      const pages = [...stage.querySelectorAll(pageSlotSelector())].slice(-3).map((page) => page.getBoundingClientRect());
      const right = Math.max(...pages.map((page) => page.right));
      if (!pages.length) return;
      setTight(isRailTight(area.right - right, pages[0].width, need.current, notes));
      setGutter(Math.max(0, Math.floor(area.right - right)));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const watch = new ResizeObserver(measure);
    watch.observe(stage);
    // 书页是后来才有的，换档时宽度过一会儿才定：看着装它们的那一块（页数、页宽变了高度就变），
    // 和左右两栏（单栏换对照时页宽可能没变，栏宽变了）。
    for (const part of stage.querySelectorAll(`.${READER_GRID_CLASS}, .${READER_PDF_PANE_CLASS}`)) watch.observe(part);
    return () => watch.disconnect();
  }, [rail, changes, notes]);
  return { tight, gutter };
}
