// 页码：点一下输页码，按住左右拖换成带章节的尺子（ReaderRuler），松手跳过去。四个角上的页码（ReaderCorners）和手机那条线（ReaderLine）用同一份。
import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactElement } from "react";

import type { ReaderTocChapter } from "../../shared/content/reader-toc.js";
import { ReaderPageNumber } from "./ReaderPageNumber.js";
import { ReaderRuler } from "./ReaderRuler.js";

/** 按住页码拖出这么远才换成尺子，手抖一下还是点。 */
const DRAG_PX = 5;
/** 拖完松手，这么久里的点击都算是拖的尾巴。 */
const CLICK_AFTER_MS = 350;

export function usePageRuler({ currentPage, numPages, chapters, bookmarkScope, onGoToPage, onTouch }: {
  currentPage: number;
  numPages: number;
  chapters: readonly ReaderTocChapter[];
  bookmarkScope: string;
  onGoToPage?: (page: number) => void;
  /** 手指点页码先问这里：返回 true 就不变输入框（栏收着时先展开）。 */
  onTouch?: () => boolean;
}): { number: ReactElement; ruler: ReactElement | null } {
  const [drag, setDrag] = useState<{ from: number; start: number } | null>(null);
  const press = useRef<{ x: number } | null>(null);
  const dragged = useRef(false);
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const byTouch = useRef(false);
  const release = () => {
    press.current = null;
    // 松手后浏览器还会补一个 click（触屏上晚一点才来），那一下不算点页码。
    clearTimeout(settle.current);
    settle.current = setTimeout(() => { dragged.current = false; }, CLICK_AFTER_MS);
  };
  const pressing = {
    onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
      byTouch.current = event.pointerType !== "mouse";
      dragged.current = false;
      if (event.button || numPages < 2) return;
      press.current = { x: event.clientX };
      event.currentTarget.setPointerCapture?.(event.pointerId);
    },
    onPointerMove: (event: ReactPointerEvent<HTMLButtonElement>) => {
      if (!press.current || dragged.current || Math.abs(event.clientX - press.current.x) < DRAG_PX) return;
      dragged.current = true;
      setDrag({ from: press.current.x, start: Math.min(Math.max(currentPage, 1), numPages) });
    },
    onPointerUp: release,
    onPointerCancel: release,
  };
  return {
    number: (
      <ReaderPageNumber
        currentPage={currentPage}
        numPages={numPages}
        onGoToPage={onGoToPage}
        onPress={() => dragged.current || (byTouch.current && Boolean(onTouch?.()))}
        title="点一下输页码，按住左右拖着找"
        {...pressing}
      />
    ),
    ruler: drag ? (
      <ReaderRuler
        from={drag.from}
        start={drag.start}
        pages={numPages}
        chapters={chapters}
        bookmarkScope={bookmarkScope}
        onDone={(page) => {
          setDrag(null);
          press.current = null;
          if (page !== null && page !== drag.start) onGoToPage?.(page);
        }}
      />
    ) : null,
  };
}
