// 按住页码左右拖时，那条线换成的尺子：每页一道刻度、章在刻度上长一截写着章名、夹了书签的页一面小红签，左边一个大页码。
// 松手跳到那一页，Esc 不跳。拖到第几页只记在这里，跳之前阅读页不重画。
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement } from "react";

import { useReaderBookmarks } from "../../hooks/use-reader-bookmarks.js";
import { tocCurrent, type ReaderTocChapter } from "../../shared/content/reader-toc.js";
import { rulerLabels, rulerPage, rulerStep, rulerX } from "./ruler-scale.js";

/** 刻度、章的刻度各多长。 */
const TICK = 7;
const CHAPTER_TICK = 14;

export function ReaderRuler({ from, start, pages, chapters, bookmarkScope, onDone }: {
  /** 按下时指针的横坐标、那时在第几页。 */
  from: number;
  start: number;
  pages: number;
  chapters: readonly ReaderTocChapter[];
  bookmarkScope: string;
  /** 松手：去第几页；null 是不去了。 */
  onDone: (page: number | null) => void;
}): ReactElement {
  const scale = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(start);
  const { bookmarks } = useReaderBookmarks(bookmarkScope);
  useLayoutEffect(() => { setWidth(scale.current?.clientWidth ?? 0); }, []);

  const done = useRef(onDone);
  done.current = onDone;
  const live = useRef(start);
  useEffect(() => {
    const box = scale.current?.getBoundingClientRect();
    const onMove = (event: PointerEvent) => {
      if (!box) return;
      live.current = rulerPage({ start, from, x: event.clientX, left: box.left, right: box.right, pages });
      setPage(live.current);
    };
    const onUp = () => done.current(live.current);
    const onCancel = () => done.current(null);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // 手里拿着笔时，这一下 Esc 只是不跳了，不放笔。
      event.preventDefault();
      event.stopPropagation();
      done.current(null);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [from, start, pages]);

  const ticks = useMemo(() => {
    const step = rulerStep(pages, width);
    let path = "";
    for (let at = 1; at <= pages; at += step) path += `M${rulerX(at, pages, width).toFixed(1)} 0v${TICK}`;
    return path;
  }, [pages, width]);
  const chapterTicks = useMemo(
    () => chapters.map((chapter) => (chapter.page === null ? "" : `M${rulerX(chapter.page, pages, width).toFixed(1)} 0v${CHAPTER_TICK}`)).join(""),
    [chapters, pages, width],
  );
  const { chapterId } = useMemo(() => tocCurrent(chapters, page), [chapters, page]);
  const labels = useMemo(() => rulerLabels(chapters, chapterId, pages, width), [chapters, chapterId, pages, width]);

  return (
    <div className="reader-ruler">
      <output className="reader-ruler-page" style={{ minWidth: `${String(pages).length * 0.58}em` }}>{page}</output>
      <div className="reader-ruler-scale" ref={scale}>
        <svg className="reader-ruler-ticks" width={width} height={CHAPTER_TICK} aria-hidden>
          <path d={ticks} />
          <path className="reader-ruler-chapter-ticks" d={chapterTicks} />
        </svg>
        {bookmarks.filter((bookmark) => bookmark.page <= pages).map((bookmark) => (
          <span key={bookmark.page} className="reader-ruler-flag" style={{ left: rulerX(bookmark.page, pages, width) }} aria-hidden />
        ))}
        {labels.map((label) => (
          <span key={label.id} className="reader-ruler-chapter" data-current={label.current ? "true" : undefined} style={{ left: label.x, maxWidth: label.width }}>{label.title}</span>
        ))}
        <span className="reader-ruler-cursor" style={{ left: rulerX(page, pages, width) }} aria-hidden />
      </div>
    </div>
  );
}
