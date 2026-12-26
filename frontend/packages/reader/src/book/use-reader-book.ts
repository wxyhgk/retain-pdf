// 「书本」开关和它与阅读页的对接：按书记住开没开；书盖在书页区上，底下照旧是上下滚的书页（留着读到的位置）。
// 两边的页码这样对上：书一翻就报页码（底栏马上变），停下来再让底下滚到同一页；底下自己变了页（引用、目录……跳过去）书跟着翻。
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { RegionPdfDocument } from "../pdf/RegionCanvas.js";
import { DEFAULT_BOOK_PAPER, type ReaderBookPaper } from "../shared/state/reader-book-paper.js";
import { loadReaderViewState, saveReaderViewState } from "../shared/state/reader-view-state.js";
import { spreadRowOf } from "../shared/state/reader-spread.js";
import type { RoomLamp, RoomWindow } from "../shared/state/reader-book-light.js";
import { useBookTitle } from "./use-book-title.js";
import { useBookHistory } from "./use-book-history.js";

/** 书停下这么久才让底下跟着滚。 */
const SYNC_DOWN_MS = 350;
/** 底下的页码停这么久才算真的换了页（平滑滚动一路会报中间的页）。 */
const SYNC_UP_MS = 300;
/** 放大停下这么久才记。 */
const KEEP_ZOOM_MS = 400;
/** 刚让底下滚过，这段时间里它报的页码不算（最后一页滚不到顶，报的会是前一页）。 */
const SETTLE_MS = 1200;

export type BookLight = { lamp: RoomLamp; window: RoomWindow };

export type ReaderBookHandle = {
  goToPage: (page: number) => void;
  turn: (dir: 1 | -1) => void;
  zoomBy: (dir: 1 | -1) => void;
  zoomReset: () => void;
  toggleLamp: () => void;
  /** 换桌上的灯、换窗外的天。 */
  setLight: (next: Partial<BookLight>) => void;
  /** 合上、翻开。 */
  toggleShut: () => void;
};

type ReaderBookOptions = {
  documentId: string;
  /** 任务自带的书名（封面先用书库里的，use-book-title.ts）；没有是空的。 */
  jobTitle: string;
  persistenceKey: string;
  /** 只在原文、译文里能用（对照是两栏）。 */
  available: boolean;
  /** 一次只看一页（底栏「双页」关着，one-page.ts）；开着是摊开两页。 */
  single: boolean;
  pane: "source" | "translated";
  documents: { source: RegionPdfDocument | null; translated: RegionPdfDocument | null };
  /** 译文栏是用 HTML 画的时候没有现成的译文 PDF，开了书再读。 */
  loadTranslatedPdf: () => Promise<RegionPdfDocument | null>;
  currentPage: number;
  goToPage: (page: number) => void;
  handle: { current: ReaderBookHandle | null };
};

export function useReaderBook({ documentId, jobTitle, persistenceKey, available, single, pane, documents, loadTranslatedPdf, currentPage, goToPage, handle }: ReaderBookOptions) {
  const [wanted, setWanted] = useState(() => loadReaderViewState(persistenceKey)?.book === true);
  useEffect(() => setWanted(loadReaderViewState(persistenceKey)?.book === true), [persistenceKey]);
  const on = wanted && available;
  const title = useBookTitle(on, documentId, jobTitle);
  /** 哪种纸，按书记住。 */
  const [paper, choosePaper] = useState<ReaderBookPaper>(() => loadReaderViewState(persistenceKey)?.bookPaper ?? DEFAULT_BOOK_PAPER);
  useEffect(() => choosePaper(loadReaderViewState(persistenceKey)?.bookPaper ?? DEFAULT_BOOK_PAPER), [persistenceKey]);
  const setPaper = useCallback((next: ReaderBookPaper) => {
    saveReaderViewState(persistenceKey, { bookPaper: next });
    choosePaper(next);
  }, [persistenceKey]);

  const [page, setPage] = useState(currentPage);
  /** 书现在翻在哪（刚报的，不等重画）。 */
  const shown = useRef(page);
  shown.current = page;
  /** 眼前右边那一页（一次看一页时就是 page）。 */
  const [pageTo, setPageTo] = useState(currentPage);
  const [zoom, setZoom] = useState(1);
  /** 单页放多大按书记住；摊开两页、合着时的不记。 */
  const keptZoom = useRef(1);
  useMemo(() => { keptZoom.current = loadReaderViewState(persistenceKey)?.bookZoom ?? 1; }, [persistenceKey]);
  const zoomTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const onZoom = useCallback((next: number) => {
    setZoom(next);
    if (!live.current.single || live.current.shut) return;
    keptZoom.current = Math.max(1, next);
    clearTimeout(zoomTimer.current);
    zoomTimer.current = setTimeout(() => saveReaderViewState(persistenceKey, { bookZoom: Math.round(keptZoom.current * 100) / 100 }), KEEP_ZOOM_MS);
  }, [persistenceKey]);
  /** 笔就摆在书桌上（desk.ts）：底栏不用再摆一排。 */
  const [desk, setDesk] = useState(false);
  /** 台灯开着。 */
  const [lit, setLit] = useState(false);
  /** 桌上是哪种灯，窗外什么天。 */
  const [lamp, setLamp] = useState<RoomLamp>("desk");
  const [window, setWindow] = useState<RoomWindow>("day");
  /** 手里拿着一张要贴的便签。 */
  const [sheet, setSheet] = useState(false);
  useEffect(() => setSheet(false), [on, pane, persistenceKey]);
  /** 书合着（关掉「书本」、换一本，都从翻开的开始）。 */
  const [shut, setShutState] = useState(false);
  const live = useRef({ single, shut: false });
  live.current.single = single;
  const setShut = useCallback((next: boolean) => {
    live.current.shut = next;
    setShutState(next);
  }, []);
  const toggleShut = useCallback(() => handle.current?.toggleShut(), [handle]);
  const toggleLamp = useCallback(() => handle.current?.toggleLamp(), [handle]);
  const setLight = useCallback((next: Partial<BookLight>) => handle.current?.setLight(next), [handle]);
  const onLight = useCallback((now: BookLight & { lit: boolean }) => {
    setLit(now.lit);
    setLamp(now.lamp);
    setWindow(now.window);
  }, []);
  const history = useBookHistory(on, `${persistenceKey}:${pane}`);
  const below = useRef({ page: currentPage, goToPage, syncedAt: -Infinity });
  below.current.page = currentPage;
  below.current.goToPage = goToPage;
  const downTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const setOn = useCallback((next: boolean) => {
    if (next) {
      setPage(below.current.page);
      setZoom(1);
    } else if (downTimer.current) {
      // 刚翻完就关：底下还没跟上，马上滚过去。
      clearTimeout(downTimer.current);
      downTimer.current = undefined;
      setPage((at) => {
        queueMicrotask(() => below.current.goToPage(at));
        return at;
      });
    }
    saveReaderViewState(persistenceKey, { book: next });
    setWanted(next);
  }, [persistenceKey]);
  const toggle = useCallback(() => setOn(!wanted), [setOn, wanted]);

  /** 书翻到了哪一页。 */
  const onPage = useCallback((next: number, to: number) => {
    setPage(next);
    setPageTo(to);
    // 没翻动（刚摊开时也会报一次）：不用叫底下跟。不然书比「回到上次读到的地方」先画好时，会把底下拽回第一页。
    const row = (at: number) => spreadRowOf(at, live.current.single ? "off" : "cover");
    const same = row(next) === row(shown.current);
    shown.current = next;
    if (same) return;
    clearTimeout(downTimer.current);
    downTimer.current = setTimeout(() => {
      downTimer.current = undefined;
      if (row(next) === row(below.current.page)) return;
      below.current.syncedAt = performance.now();
      below.current.goToPage(next);
    }, SYNC_DOWN_MS);
  }, []);
  useEffect(() => () => clearTimeout(downTimer.current), []);

  // 底下换了页：引用、目录、搜索结果这些不经过书的跳转。
  useEffect(() => {
    if (!on) return undefined;
    // 书还没画出来（刚打开页面，底下正在回到上次读到的地方）：等会儿就从这一页摊开。
    if (!handle.current) setPage(currentPage);
    const timer = setTimeout(() => {
      if (downTimer.current || performance.now() - below.current.syncedAt < SETTLE_MS) return;
      handle.current?.goToPage(currentPage);
    }, SYNC_UP_MS);
    return () => clearTimeout(timer);
  }, [currentPage, on, handle]);

  // 眼前这一栏的 PDF。
  const own = documents[pane];
  const [loaded, setLoaded] = useState<RegionPdfDocument | null>(null);
  useEffect(() => {
    setLoaded(null);
    if (!on || own || pane !== "translated") return undefined;
    let stale = false;
    void loadTranslatedPdf().then((pdf) => { if (!stale) setLoaded(pdf); });
    return () => { stale = true; };
  }, [on, own, pane, loadTranslatedPdf]);

  return useMemo(
    () => ({ on, single, keptZoom, title, pane, pdf: own ?? loaded, page, pageTo: Math.max(page, pageTo), zoom, desk, lit, sheet, setSheet, shut, onShut: setShut, toggleShut, scope: persistenceKey, paper, setPaper, history, handle, setOn, toggle, toggleLamp, onPage, onZoom, onDesk: setDesk, lamp, window, setLight, onLight }),
    [on, single, setShut, onZoom, title, pane, own, loaded, page, pageTo, zoom, desk, lit, sheet, shut, toggleShut, persistenceKey, paper, setPaper, history, handle, setOn, toggle, toggleLamp, onPage, lamp, window, setLight, onLight],
  );
}

export type ReaderBookState = ReturnType<typeof useReaderBook>;
