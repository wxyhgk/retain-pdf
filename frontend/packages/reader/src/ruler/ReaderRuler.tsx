// 全书的尺子（2026-12-26，用户：侧边栏不好用，右侧要一眼看到记过的东西；笔记一多，列出来反而增加阅读负担、不好找位置）：
// 书页区右边一条固定长度的尺子就是整本书。灰线越长那里记得越多，黑三角是现在读到的地方。
// 鼠标停在哪一段，旁边出那几页的笔记（RulerSpotCard），移开就收；点一下跳过去；「找笔记」把卡片换成 RulerFind，尺子上只剩找到的。
// 标成重点的画黄线，旁边一直写着名字（页边放得下时），点名字翻到那一处；挨得太近的合成一个、记个数。
// 触屏点一下、上下拖着看，点别处收起；窄的时候卡片从底下出来（ruler.css）。
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactElement } from "react";
import { createPortal } from "react-dom";
import { Button } from "@retainpdf/ui";

import { noteTitle } from "../ask/notes/use-reader-notes.js";
import { useReaderAnnotations } from "../annotations/annotations-state.js";
import { listCoversPage, useAnnotationJump } from "../annotations/use-annotation-jump.js";
import { useReaderContext, useReaderHudContext } from "../components/react-pdf/reader-context.js";
import { useReaderChapters } from "../components/react-pdf/ReaderToc.js";
import { useRailGutter } from "../components/react-pdf/use-rail-room.js";
import { useReaderApi, useReaderContributions } from "../extensions/registry.js";
import { namesRoom } from "../margin/margin-place.js";
import { findRulerEntries, NAME_ROW, nextRecordedPage, rulerAt, rulerEntries, rulerNames, rulerSpot, rulerTicks, RULER_STEP, type RulerEntry, type RulerFilter } from "../shared/content/reader-ruler.js";
import type { ReaderCopy } from "../shared/state/reader-copies.js";
import { RulerFind } from "./RulerFind.js";
import { RulerSpotCard } from "./RulerSpotCard.js";
import { useReaderCopies } from "./use-copies.js";

/** 鼠标路过不出卡片，停这么久才出；移开等一下再收，够鼠标走到卡片上。 */
const ENTER_MS = 80;
const LEAVE_MS = 220;
/** 灰线最短、最长多少像素（贴着纸的窄尺子短一半）。 */
const TICK = { short: 4, long: 17, tightShort: 3, tightLong: 8 };

type View = { kind: "spot"; at: number } | { kind: "find"; from: number };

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
  const { resetKey, bookmarks, notesPin } = useReaderApi();
  const ctx = useReaderContext();
  const currentPage = useReaderHudContext()?.currentPage ?? 1;
  const { annotations, point, margin } = useReaderAnnotations();
  const contributions = useReaderContributions();
  const chapters = useReaderChapters(bookmarks);
  const copies = useReaderCopies(resetKey);
  const jump = useAnnotationJump();

  const entries = useMemo(
    () => rulerEntries(annotations, contributions.flatMap(({ contribution }) => contribution.margin ?? []).filter(({ kind, fresh }) => kind === "ask" && !fresh), (body) => noteTitle(body, 80)),
    [annotations, contributions],
  );
  const [view, setView] = useState<View | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<RulerFilter>("all");
  const finding = view?.kind === "find";
  const found = useMemo(() => (finding ? findRulerEntries(entries, filter, query) : entries), [finding, entries, filter, query]);
  // 找着东西时尺子上只剩找到的；还没写字、没挑哪一种，或者在看最近复制的，照旧整本。
  const narrowed = finding && filter !== "copied" && (filter !== "all" || Boolean(query.trim()));

  const root = useRef<HTMLElement | null>(null);
  const [track, height] = useHeight();
  const { tight, gutter } = useRailGutter(root, [ctx?.userZoom, ctx?.spread, ctx?.mountSource, ctx?.mountTranslated, ctx?.shellWidth].join());
  const ticks = useMemo(() => rulerTicks(narrowed ? found : entries, pageCount, height), [narrowed, found, entries, pageCount, height]);
  // 写着旁注的页边先归旁注，钉住了整条都归它；找东西时尺子只管找到的，名字收起来。
  const written = contributions.some(({ contribution }) => contribution.margin?.length);
  const nameWidth = finding || tight || notesPin?.on ? 0 : namesRoom(gutter, written);
  const names = useMemo(() => (nameWidth ? rulerNames(entries, pageCount, height) : []), [nameWidth, entries, pageCount, height]);
  const spot = view?.kind === "spot" ? rulerSpot(view.at, pageCount, height) : null;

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
  useEffect(() => {
    setView(null);
    setQuery("");
    setFilter("all");
  }, [resetKey]);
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

  /** 什么都没记过、没复制过：没有卡片可出，只是一把看读到哪的尺子。 */
  const empty = !entries.length && !copies.length;
  const ratioOf = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return box.height > 0 ? Math.min(1, Math.max(0, (event.clientY - box.top) / box.height)) : 0;
  };
  const show = (at: number) => setView((now) => (empty || now?.kind === "find" ? now : { kind: "spot", at }));
  const onMove = (event: PointerEvent<HTMLElement>) => {
    latest.current = ratioOf(event);
    if (event.pointerType !== "mouse") {
      if (event.buttons) show(latest.current);
    } else if (view) show(latest.current);
    else wait(() => show(latest.current), ENTER_MS);
  };
  const onLeave = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    if (finding) clearTimeout(timer.current);
    else wait(() => setView((now) => (now?.kind === "spot" ? null : now)), LEAVE_MS);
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
    jump(entry.page, entry.pane, entry.kind === "ask" ? "提问" : "批注");
    if (entry.annotation) point(entry.key, "list");
    else margin.setOpen(entry.key);
    if (listCoversPage()) close();
  }, [jump, point, margin, close]);
  const openCopy = useCallback((copy: ReaderCopy) => {
    jump(copy.page, copy.pane, "尺子");
    if (listCoversPage()) close();
  }, [jump, close]);

  const [short, long] = tight ? [TICK.tightShort, TICK.tightLong] : [TICK.short, TICK.long];
  const here = view?.kind === "spot" ? view.at : 0;
  return (
    <aside
      ref={root}
      className="reader-ruler"
      aria-label="全书的笔记"
      data-tight={tight ? "true" : undefined}
      data-open={view?.kind}
      onPointerEnter={() => { if (view) clearTimeout(timer.current); }}
      onPointerLeave={onLeave}
      onBlur={(event) => { if (!finding && !event.currentTarget.contains(event.relatedTarget as Node | null) && !event.currentTarget.matches(":hover")) close(); }}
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
          const near = view?.kind === "spot" && Math.abs((row + 0.5) * RULER_STEP - here * height) <= RULER_STEP * 2;
          return <span key={row} className="reader-ruler-tick" data-near={near || narrowed ? "true" : undefined} data-important={important ? "true" : undefined} style={{ top: row * RULER_STEP, width: narrowed || important ? long : short + Math.round((long - short) * weight) } as CSSProperties} aria-hidden />;
        })}
        {/* 读到第几页写在三角旁边：底栏往下读的时候藏着。贴着纸的窄尺子没地方写，正有重点的名字写在那一行时也让开。 */}
        {tight || names.some(({ row }) => Math.abs((row + 0.5) * RULER_STEP - rulerAt(currentPage, 0.5, pageCount) * height) < NAME_ROW) ? null : (
          <span className="reader-ruler-here" style={{ top: `${rulerAt(currentPage, 0.5, pageCount) * 100}%` }} aria-hidden>{currentPage}</span>
        )}
        <span className="reader-ruler-now" style={{ top: `${rulerAt(currentPage, 0.5, pageCount) * 100}%` }} aria-hidden />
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
      {spot ? (
        <RulerSpotCard entries={entries} spot={spot} at={here} chapters={chapters} onOpen={open} onFind={() => setView({ kind: "find", from: spot.from })} pinned={notesPin?.on} onPin={notesPin?.fits ? () => { notesPin.set(!notesPin.on); close(); } : undefined} />
      ) : null}
      {view?.kind === "find" ? (
        <RulerFind found={found} copies={copies} chapters={chapters} from={view.from} query={query} onQuery={setQuery} filter={filter} onFilter={setFilter} onOpen={open} onOpenCopy={openCopy} onClose={close} />
      ) : null}
    </aside>
  );
}
