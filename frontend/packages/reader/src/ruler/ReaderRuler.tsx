// 全书的尺子（2026-12-26，用户：侧边栏不好用，右侧要一眼看到记过的东西；笔记一多，列出来反而增加阅读负担、不好找位置）：
// 书页区右边一条固定长度的尺子就是整本书。灰线越长那里记得越多，黑三角是现在读到的地方。
// 鼠标停在哪一段，旁边出那几页的笔记（RulerSpotCard），移开就收；点一下跳过去。页边正写着的不再写一遍。
// 单子（笔记面板）里找着东西时，尺子上只剩找到的。跳走以后，原来读到的地方留个空心的三角，点它回去。
// 标成重点的画黄线，旁边一直写着名字（页边放得下时），点名字翻到那一处；挨得太近的合成一个、记个数。
// 触屏点一下、上下拖着看，点别处收起；窄的时候卡片从底下出来（ruler.css）。
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactElement } from "react";
import { createPortal } from "react-dom";
import { Button } from "@retainpdf/ui";

import { ANNOTATIONS_PANEL_ID, useReaderAnnotations } from "../annotations/annotations-state.js";
import { listCoversPage, useAnnotationJump } from "../annotations/use-annotation-jump.js";
import { useNoteList, useOpenNote } from "../annotations/use-note-list.js";
import { useReaderContext, useReaderHudContext } from "../components/react-pdf/reader-context.js";
import { useReaderChapters } from "../components/react-pdf/ReaderToc.js";
import { useRailGutter } from "../components/react-pdf/use-rail-room.js";
import { useReaderApi, useReaderContributions } from "../extensions/registry.js";
import { marginWritten } from "../margin/margin-order.js";
import { namesRoom, writtenInView } from "../margin/margin-place.js";
import { findRulerEntries, NAME_ROW, nextRecordedPage, rulerAt, rulerNames, rulerSpot, rulerTicks, RULER_STEP, spotEntries, type RulerEntry } from "../shared/content/reader-ruler.js";
import { RulerSpotCard } from "./RulerSpotCard.js";

/** 鼠标路过不出卡片，停这么久才出；移开等一下再收，够鼠标走到卡片上。 */
const ENTER_MS = 80;
const LEAVE_MS = 220;
/** 书页外面空到这么宽才写页码（尺子 34 加三位数字）。 */
const PAGE_FROM = 58;
const NONE: ReadonlySet<string> = new Set();
/** 灰线最短、最长多少像素（贴着纸的窄尺子短一半）。 */
const TICK = { short: 4, long: 17, tightShort: 3, tightLong: 8 };

/** 停在多高（0–1）；written：眼前的书页旁边已经写着字的那几条。 */
type View = { at: number; page: number; written: ReadonlySet<string> };

function useHeight(): [(element: HTMLElement | null) => void, number] {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    if (!element) return undefined;
    const read = () => setHeight(element.clientHeight);
    read();
    if (typeof ResizeObserver === "undefined") return undefined;
    const watch = new ResizeObserver(read);
    watch.observe(element);
    return () => watch.disconnect();
  }, [element]);
  return [setElement, height];
}

export function ReaderRuler(): ReactElement | null {
  const { shellEl } = useReaderApi();
  const pageCount = useReaderHudContext()?.numPages ?? 0;
  const stage = shellEl?.closest(".reader-stage");
  return stage && pageCount > 0 ? createPortal(<Ruler shell={shellEl!} pageCount={pageCount} />, stage) : null;
}

function Ruler({ shell, pageCount }: { shell: HTMLElement; pageCount: number }): ReactElement {
  const { resetKey, bookmarks, notesPin, trail, activePanel, openPanel } = useReaderApi();
  const ctx = useReaderContext();
  const currentPage = useReaderHudContext()?.currentPage ?? 1;
  const { point, find } = useReaderAnnotations();
  const { entries } = useNoteList();
  const written = marginWritten(useReaderContributions());
  const chapters = useReaderChapters(bookmarks);
  const jump = useAnnotationJump();
  const openNote = useOpenNote();

  const [view, setView] = useState<View | null>(null);
  // 单子里找着东西时尺子上只剩找到的；看最近复制的时照旧整本。
  const listOpen = activePanel === ANNOTATIONS_PANEL_ID;
  const narrowed = listOpen && find.filter !== "copied" && (find.filter !== "all" || Boolean(find.query.trim()));
  const shown = useMemo(() => (narrowed ? findRulerEntries(entries, find.filter, find.query) : entries), [narrowed, entries, find]);

  const root = useRef<HTMLElement | null>(null);
  const [track, height] = useHeight();
  const { tight, gutter } = useRailGutter(root, [ctx?.userZoom, ctx?.spread, ctx?.mountSource, ctx?.mountTranslated, ctx?.shellWidth].join());
  const ticks = useMemo(() => rulerTicks(shown, pageCount, height), [shown, pageCount, height]);
  // 写着旁注的页边先归旁注，钉住了整条都归它；找东西时尺子只管找到的，名字收起来。正读的这一页就在眼前，不再写名字。
  const nameWidth = narrowed || tight || notesPin?.on ? 0 : namesRoom(gutter, written);
  const names = useMemo(() => (nameWidth ? rulerNames(entries.filter(({ page }) => page !== currentPage), pageCount, height) : []), [nameWidth, entries, currentPage, pageCount, height]);
  const spot = view ? rulerSpot(view.at, pageCount, height) : null;
  const rest = useMemo(() => (view ? entries.filter(({ key }) => !view.written.has(key)) : entries), [entries, view]);
  // 那几页记的全在眼前写着：没有卡片可出。
  const card = spot && (spotEntries(rest, spot).shown.length > 0 || !spotEntries(entries, spot).shown.length);

  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latest = useRef(0);
  const wait = (run: () => void, ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(run, ms);
  };
  const close = useCallback(() => {
    clearTimeout(timer.current);
    setView(null);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => setView(null), [resetKey]);
  // 点别处、按 Esc 收起。Esc 只收它，右边开着的面板不跟着关。
  const showing = Boolean(view);
  useEffect(() => {
    if (!showing) return undefined;
    const onPointer = (event: globalThis.PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      close();
    };
    document.addEventListener("pointerdown", onPointer, true);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer, true);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [showing, close]);

  /** 什么都没记过：没有卡片可出，只是一把看读到哪的尺子。 */
  const empty = !entries.length;
  const ratioOf = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return box.height > 0 ? Math.min(1, Math.max(0, (event.clientY - box.top) / box.height)) : 0;
  };
  const show = (at: number) => setView((now) => (empty ? null : { at, page: currentPage, written: now?.page === currentPage ? now.written : listOpen ? NONE : writtenInView(shell) }));
  const onMove = (event: PointerEvent<HTMLElement>) => {
    latest.current = ratioOf(event);
    if (event.pointerType !== "mouse") {
      if (event.buttons) show(latest.current);
    } else if (view) show(latest.current);
    else wait(() => show(latest.current), ENTER_MS);
  };
  const onLeave = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    wait(() => setView(null), LEAVE_MS);
  };
  const onKey = (event: KeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    const from = spot?.from ?? currentPage;
    const dir = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    const next = dir ? nextRecordedPage(entries, dir > 0 ? spot?.to ?? from : from, dir) : null;
    if (dir && next) show(rulerAt(next, 0.5, pageCount));
    else if (event.key === "Enter") jump(from, undefined, "尺子");
    else if (!dir) return;
    event.preventDefault();
    event.stopPropagation();
  };

  const open = useCallback((entry: RulerEntry) => {
    openNote(entry);
    if (listCoversPage()) close();
  }, [openNote, close]);
  /** 卡片里没列完的：打开单子，停在第一条没列出来的。 */
  const openList = (entry: RulerEntry | undefined) => {
    close();
    if (entry) point(entry.key, "page");
    openPanel(ANNOTATIONS_PANEL_ID);
  };

  const [short, long] = tight ? [TICK.tightShort, TICK.tightLong] : [TICK.short, TICK.long];
  const nowAt = rulerAt(currentPage, 0.5, pageCount);
  // 跳走之前读到的地方；就在眼前这一页时不画。
  const back = trail?.back && trail.back.page !== currentPage && trail.back.page <= pageCount ? trail.back : null;
  const backAt = back ? rulerAt(back.page, back.fraction, pageCount) : 0;
  // 尺子左边写得下一个页码，不碰着书上的字。
  const roomy = !tight && gutter >= PAGE_FROM;
  const near = (at: number, room: number) => names.some(({ row }) => Math.abs((row + 0.5) * RULER_STEP - at * height) < room);
  return (
    <aside
      ref={root}
      className="reader-ruler"
      aria-label="全书的笔记"
      data-tight={tight ? "true" : undefined}
      data-open={card ? "true" : undefined}
      data-found={narrowed ? "true" : undefined}
      onPointerEnter={() => { if (view) clearTimeout(timer.current); }}
      onPointerLeave={onLeave}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null) && !event.currentTarget.matches(":hover")) close(); }}
    >
      <div
        ref={track}
        className="reader-ruler-track"
        role="slider"
        tabIndex={0}
        aria-orientation="vertical"
        aria-label={`全书的尺子，记过 ${entries.length} 处`}
        aria-valuemin={1}
        aria-valuemax={pageCount}
        aria-valuenow={spot?.from ?? currentPage}
        aria-valuetext={`第 ${spot?.from ?? currentPage} 页`}
        onPointerMove={onMove}
        onPointerDown={(event) => {
          if (event.pointerType === "mouse") return;
          event.currentTarget.setPointerCapture?.(event.pointerId);
          show(ratioOf(event));
        }}
        onClick={(event) => {
          // 鼠标点一下就翻过去；手指点是看那几页记了什么，再点卡片里的一条才跳。
          if ((event.nativeEvent as globalThis.PointerEvent).pointerType === "touch") return;
          const { top, height: tall } = event.currentTarget.getBoundingClientRect();
          if (tall > 0) jump(Math.min(pageCount, Math.floor(Math.min(1, Math.max(0, (event.clientY - top) / tall)) * pageCount) + 1), undefined, "尺子");
        }}
        onKeyDown={onKey}
        // 尺子不在滚动的那一层里：滚轮照样滚书页。
        onWheel={(event) => { if (!event.ctrlKey) shell.scrollBy({ top: event.deltaY }); }}
      >
        {ticks.map(({ row, weight, important }) => {
          const pointed = view && Math.abs((row + 0.5) * RULER_STEP - view.at * height) <= RULER_STEP * 2;
          return <span key={row} className="reader-ruler-tick" data-near={pointed || narrowed ? "true" : undefined} data-important={important ? "true" : undefined} style={{ top: row * RULER_STEP, width: narrowed || important ? long : short + Math.round((long - short) * weight) } as CSSProperties} aria-hidden />;
        })}
        {/* 读到第几页写在三角旁边：底栏往下读的时候藏着。贴着纸的窄尺子没地方写，正有重点的名字写在那一行时也让开。 */}
        {!roomy || near(nowAt, NAME_ROW) ? null : (
          <span className="reader-ruler-here" style={{ top: `${nowAt * 100}%` }} aria-hidden>{currentPage}</span>
        )}
        <span className="reader-ruler-now" style={{ top: `${nowAt * 100}%` }} aria-hidden />
      </div>
      {names.map(({ entry, row, more }) => (
        <Button
          key={entry.key}
          className="reader-ruler-name"
          title={more ? `${entry.title}（这附近还有 ${more} 条重点）` : entry.title}
          aria-label={`重点：${entry.title}，第 ${entry.page} 页${more ? `，附近还有 ${more} 条` : ""}`}
          style={{ top: Math.max(0, Math.min(height - NAME_ROW, (row + 0.5) * RULER_STEP - NAME_ROW / 2)), maxWidth: nameWidth }}
          onClick={() => open(entry)}
        >
          <span className="reader-ruler-title">{entry.title}</span>
          {more ? <span className="reader-ruler-page">+{more}</span> : null}
        </Button>
      ))}
      {back ? (
        <Button
          className="reader-ruler-back"
          title={`回到第 ${back.page} 页（Alt+←）`}
          aria-label={`回到第 ${back.page} 页`}
          // 和「读到第几页」、重点的名字挤在一起时只留三角。
          data-bare={!tight && (!roomy || Math.abs(backAt - nowAt) * height < 16 || near(backAt, NAME_ROW)) ? "true" : undefined}
          style={{ top: Math.max(0, Math.min(height - 24, backAt * height - 12)) }}
          onClick={() => { close(); trail?.goBack(); }}
        >
          <span className="reader-ruler-back-page">{back.page}</span>
          <svg viewBox="0 0 8 9" aria-hidden><path d="M7 1v7L1 4.5Z" /></svg>
        </Button>
      ) : null}
      {card && spot ? <RulerSpotCard entries={rest} spot={spot} at={view?.at ?? 0} chapters={chapters} onOpen={open} onList={openList} /> : null}
    </aside>
  );
}
