// 「书本」画在书页区上的那一层：一块画布，抓页角、点两边、滚轮、按键（book-keys.ts）翻页，双击或捏合放大；选字、拿着笔写在 book-hand.ts。
// 旁边（屏幕外面）藏着眼前两页平铺的文字层（book-text.ts），选区、高亮、笔迹由这里合起来画进纸里。
// 三维那部分（three.js 和 book-stage）只在打开时才下载。
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

import { useReaderHudContext } from "../components/react-pdf/reader-context.js";
import { useReaderBookmarks } from "../hooks/use-reader-bookmarks.js";
import { isReaderPanelTarget } from "../hooks/use-reader-keyboard.js";
import { pageBoxOf, selectionPageRects } from "../pdf/selection-bands.js";
import { middleDrag } from "../pdf/middle-drag.js";
import { registerPageSurface } from "../pdf/page-surface.js";
import { watchBarGround } from "./bar-ground.js";
import { BookDesk } from "./BookDesk.js";
import { BookEdge } from "./BookEdge.js";
import { BookFlags } from "./BookFlags.js";
import { BookHand } from "./book-hand.js";
import { BookNotes } from "./BookNotes.js";
import type { BookMarks } from "./book-paint.js";
import type { BookStage } from "./book-stage.js";
import { BookText } from "./book-text.js";
import { bookKey } from "./book-keys.js";
import type { DeskSpot } from "./desk.js";
import { cssColor } from "./ink-colors.js";
import { useBookNotes } from "./use-book-notes.js";
import { useBookTools } from "./use-book-tools.js";
import type { ReaderBookState } from "./use-reader-book.js";

/** 书上下让出的地方：浮着的顶栏、底栏（窄的时候那排笔单独一行，多让一点）。 */
const roomFor = (width: number) => ({ top: 60, bottom: width <= 600 ? 112 : 74 });
/** 批注面板里点了一条高亮，框多久。 */
const POINT_MS = 1600;

/** Folio 的手势按「画布占满窗口」算坐标，这里换成相对画布的。 */
function local(event: ReactPointerEvent<HTMLCanvasElement> | WheelEvent, canvas: HTMLCanvasElement) {
  const box = canvas.getBoundingClientRect();
  return { clientX: event.clientX - box.left, clientY: event.clientY - box.top };
}

/** 书的大小按正文最常见的那种页（封面、折页常常不一样）：看前几页取中间的。 */
async function typicalAspect(pdf: NonNullable<ReaderBookState["pdf"]>, numPages: number): Promise<number> {
  const pages = Array.from({ length: Math.min(5, numPages) }, (_, i) => i + 1);
  const found = await Promise.all(pages.map(async (n) => {
    const { width, height } = (await pdf.getPage(n)).getViewport({ scale: 1 });
    return width / height;
  }));
  return found.sort((a, b) => a - b)[Math.floor(found.length / 2)];
}

export function ReaderBookView({ book }: { book: ReaderBookState }) {
  const numPages = useReaderHudContext()?.numPages ?? 0;
  const { pdf, pane, handle, history, lit, sheet, setSheet, toggleLamp, lamp, onDesk, onLight, onPage, onZoom, page, pageTo, paper, single, keptZoom, title, shut, onShut } = book;
  const { bookmarks } = useReaderBookmarks(book.scope);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const flatRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<BookText | null>(null);
  const handRef = useRef<BookHand | null>(null);
  const tools = useBookTools();
  const live = useRef({ tools, history, pane });
  live.current = { tools, history, pane };
  /** 画完一帧要叫的：桌上的按钮、开着的便签跟到书现在的位置。 */
  const frames = useRef(new Set<() => void>());
  const onFrame = useCallback((listener: () => void) => {
    frames.current.add(listener);
    return () => { frames.current.delete(listener); };
  }, []);
  const pointed = useRef({ serial: 0, over: 0 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<BookStage | null>(null);
  const startPage = useRef(book.page);
  startPage.current = book.page;
  const paperRef = useRef(paper);
  paperRef.current = paper;
  const titleRef = useRef(title);
  titleRef.current = title;
  const singleRef = useRef(single);
  singleRef.current = single;
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  /** 批注面板里刚点的那条（第 serial 次点）还框着吗；框一会儿就收。 */
  const stillPointed = useCallback((serial: number): boolean => {
    if (serial !== pointed.current.serial) {
      pointed.current = { serial, over: performance.now() + POINT_MS };
      setTimeout(() => refreshRef.current(), POINT_MS + 20);
    }
    return performance.now() < pointed.current.over;
  }, []);
  const refreshRef = useRef(() => {});
  const { on: notesOn, forHand } = useBookNotes({ notes: tools.notes, ink: tools.ink, pane, history, sheet, setSheet, stage: stageRef, refresh: () => refreshRef.current() });

  /** 高亮、笔迹、正在画的、选区合在一起，变了的那几页重画。 */
  const refresh = useCallback(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const hand = handRef.current;
    const flat = flatRef.current;
    const selection = globalThis.getSelection?.() ?? null;
    const mine = Boolean(flat && selection?.rangeCount && !selection.isCollapsed && flat.contains(selection.getRangeAt(0).startContainer));
    const picked = mine ? selectionPageRects(selection) : [];
    const tone = hand?.marking ? "mark" : "pick";
    stage.setMarks((n: number): BookMarks | null => {
      const notes = notesOn(n, stillPointed);
      const paints = live.current.tools.paint(n, live.current.pane).map((paint) =>
        (paint.kind === "highlight" && paint.pointed && !stillPointed(paint.pointed) ? { ...paint, pointed: undefined } : paint));
      if (hand?.live?.page === n) paints.push({ kind: "stroke", id: `live-${hand.live.stroke.points.length}`, ...hand.live.stroke });
      const rects = picked.find((group) => group.page === n)?.rects;
      if (!paints.length && !rects && !notes.length) return null;
      const ends = Boolean(hand?.touch && !hand.marking && picked.length === 1);
      const key = JSON.stringify([
        paints.map((paint) => (paint.kind === "highlight" ? [paint.id, paint.pointed ?? 0, paint.rects.length] : [paint.id, paint.color, paint.points.length])),
        rects?.map((rect) => [rect.x, rect.y, rect.w, rect.h].map((value) => +value.toFixed(5))) ?? null, tone, ends, notes,
      ]);
      return { paints, notes, selection: rects ? { rects, tone, ends } : null, key };
    }, (name: string) => cssColor(`var(--${name})`, canvas));
  }, [notesOn, stillPointed]);
  refreshRef.current = refresh;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !pdf || numPages < 1) return undefined;
    let stage: BookStage | null = null;
    let gone = false;
    setState("loading");
    const room = roomFor(canvas.clientWidth);
    const resize = new ResizeObserver(() => {
      Object.assign(room, roomFor(canvas.clientWidth));
      stage?.resize();
    });
    // 浮着的几条栏：桌面上不垫底，压着书页、桌上的东西才垫。
    const bars = watchBarGround(hostRef.current!.parentElement!, canvas, () => stage && {
      book: stage.outline(),
      things: stage.desk.spots().map(({ x, y, w, h }: DeskSpot) => ({ left: x - w / 2, right: x + w / 2, top: y - h / 2, bottom: y + h / 2 })),
    });
    const paint = () => stage?.setBackground(getComputedStyle(canvas).backgroundColor);
    const theme = new MutationObserver(paint);
    (async () => {
      const [{ BookStage: Stage }, aspect] = await Promise.all([import("./book-stage.js"), typicalAspect(pdf, numPages)]);
      if (gone) return;
      stage = stageRef.current = new Stage({
        canvas, pdf, numPages, aspect, room, onPage, onZoom,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => hostRef.current?.dispatchEvent(new Event("scroll")),
        onFrame: () => {
          for (const listener of frames.current) listener();
          onDesk(Boolean(stage?.desk.on));
          if (stage) onLight({ lit: stage.desk.lit, lamp: stage.desk.lamp, window: stage.desk.window });
          bars.check();
        },
        page: startPage.current,
        single: singleRef.current,
        zoom: keptZoom.current,
        onShut,
        paper: paperRef.current,
        title: titleRef.current,
        bookId: book.scope,
        background: getComputedStyle(canvas).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
      const text = (textRef.current = new BookText(flatRef.current!, live.current.pane, pdf));
      handRef.current = new BookHand(stage, text, () => ({
        notes: forHand(), ink: live.current.tools.ink, marker: live.current.tools.marker, words: live.current.tools.words, history: live.current.history, pane: live.current.pane,
      }), refresh);
      handle.current = {
        goToPage: (page) => stage?.goToPage(page),
        turn: (dir) => stage?.turn(dir),
        zoomBy: (dir) => stage?.zoomBy(dir),
        zoomReset: () => stage?.zoomReset(),
        toggleLamp: () => stage?.desk.toggleLamp(),
        setLight: (next) => stage?.desk.setLight(next),
        toggleShut: () => (stage?.phase === "shut" || stage?.phase === "closing" ? stage.unshut() : stage?.shut()),
      };
      stage.reportAgain();
      refresh();
      resize.observe(canvas);
      theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
      setState("ready");
    })().catch((error) => {
      if (gone) return;
      console.warn("[reader] 书本没打开：", error);
      setState("failed");
    });
    // 滚轮要能拦住页面自己的缩放，只能挂非被动的监听。
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const { deltaX, deltaY, deltaMode, ctrlKey, metaKey } = event;
      stage?.wheel({ ...local(event, canvas), deltaX, deltaY, deltaMode, ctrlKey, metaKey });
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const act = bookKey(event);
      if (event.defaultPrevented || !act) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest?.("input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || isReaderPanelTarget(target)) return;
      if (event.key === " " && target?.closest?.("button, a, summary, [role='button']")) return;
      event.preventDefault();
      if (act.turn) stage?.turn(act.dir);
      else stage?.readOn(act.dir, act.far);
    };
    // 挂在外层：指着桌上的东西滚，动的也是书。
    const host = hostRef.current;
    host?.addEventListener("wheel", onWheel, { passive: false });
    // 中键拖着书走，手里的笔不用放下；整本都看得见时没有可移的。
    const letGo = host ? middleDrag(host, () => {
      if (!stage?.zoomed || stage.pointers.size) return null;
      const from = stage.takeHold();
      return { move: (dx, dy) => stage?.carry(from, dx, dy), cursor: stage.desk.follows ? "none" : "grabbing" };
    }) : null;
    window.addEventListener("keydown", onKeyDown);
    return () => {
      gone = true;
      resize.disconnect();
      theme.disconnect();
      bars.stop();
      host?.removeEventListener("wheel", onWheel);
      letGo?.();
      window.removeEventListener("keydown", onKeyDown);
      handle.current = null;
      onShut(false);
      handRef.current?.drop();
      handRef.current = null;
      textRef.current?.clear();
      textRef.current = null;
      stageRef.current = null;
      stage?.dispose();
    };
  }, [pdf, numPages, handle, onDesk, onLight, onPage, onShut, onZoom, refresh, forHand, book.scope, keptZoom]);

  useEffect(() => { if (state === "ready") stageRef.current?.setPaper(paper); }, [state, paper]);
  useEffect(() => { if (state === "ready") stageRef.current?.setTitle(title); }, [state, title]);
  useEffect(() => { if (state === "ready") stageRef.current?.setSingle(single, keptZoom.current); }, [state, single, keptZoom]);

  // 合上之前：手里的笔、便签放回去，选着的字放开。
  const setTool = tools.ink?.setTool;
  useEffect(() => {
    if (!shut) return;
    handRef.current?.drop();
    setTool?.(null);
    setSheet(false);
    if (textRef.current) globalThis.getSelection?.()?.removeAllRanges();
  }, [shut, setTool, setSheet]);

  // 眼前的两页铺好字；翻走了，上面的选区跟着没了。
  useEffect(() => {
    if (state === "ready") void textRef.current?.show(page === pageTo ? [page] : [page, pageTo]).catch(() => {});
  }, [state, page, pageTo, pdf]);

  // 高亮、笔迹变了；选区变了（攒到下一帧）。
  useEffect(refresh, [refresh, tools, state]);
  useEffect(() => {
    let frame = 0;
    const onSelection = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(refresh);
    };
    document.addEventListener("selectionchange", onSelection);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("selectionchange", onSelection);
    };
  }, [refresh]);

  // 屏幕上看到的书页 ↔ 平铺的书页（选字浮条、点高亮、右键菜单从这里换算）。
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    return registerPageSurface(host, {
      flatten: (clientX, clientY) => {
        const canvas = canvasRef.current;
        const box = canvas?.getBoundingClientRect();
        const spot = box && stageRef.current?.spotAt(clientX - box.left, clientY - box.top);
        const flat = spot && textRef.current?.slotOf(spot.page);
        if (!flat) return null;
        const at = flat.slot.getBoundingClientRect();
        return { target: flat.slot, clientX: at.left + spot.x * at.width, clientY: at.top + spot.y * at.height };
      },
      project: (rect) => {
        const slot = [...(flatRef.current?.children ?? [])].find((element) => {
          const at = element.getBoundingClientRect();
          return rect.left < at.right && rect.right > at.left;
        });
        const flat = slot && pageBoxOf(slot);
        const box = canvasRef.current?.getBoundingClientRect();
        if (!flat || !box) return null;
        const points: [number, number][] = [];
        for (const x of [rect.left, rect.right]) {
          for (const y of [rect.top, rect.bottom]) {
            const point = stageRef.current?.pointOf(flat.page, (x - flat.left) / flat.width, (y - flat.top) / flat.height);
            if (!point) return null;
            points.push(point);
          }
        }
        const xs = points.map((point) => point[0] + box.left);
        const ys = points.map((point) => point[1] + box.top);
        return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
      },
    });
  }, []);

  // 拖着翻页、选字松手后浏览器还会补一次 click：不算点在书页上。
  useEffect(() => {
    const canvas = canvasRef.current;
    const onClick = (event: MouseEvent) => {
      if (handRef.current?.dragged) event.stopPropagation();
    };
    canvas?.addEventListener("click", onClick);
    return () => canvas?.removeEventListener("click", onClick);
  }, [pdf]);

  const pointer = (name: "down" | "move" | "up") => (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const hand = handRef.current;
    if (!hand || event.button > 0) return;
    if (name === "down") event.currentTarget.setPointerCapture(event.pointerId);
    // 手里的笔：手指写的时候跟着手指，抬起来就回笔筒边上等着；鼠标在下面跟。
    if (event.pointerType === "touch") {
      const { clientX, clientY } = local(event, event.currentTarget);
      stageRef.current?.desk.point(name === "up" ? null : [clientX, clientY]);
    }
    const { pointerId, pointerType, buttons, width, height, timeStamp, type } = event;
    hand[name]({ pointerId, pointerType, buttons, width, height, timeStamp, type, ...local(event, event.currentTarget) });
  };

  /** 手里的笔跟着鼠标走（在桌上的东西上面也跟）。 */
  const follow = (event: ReactPointerEvent<HTMLElement>) => {
    const box = event.pointerType === "touch" ? null : canvasRef.current?.getBoundingClientRect();
    if (box) stageRef.current?.desk.point([event.clientX - box.left, event.clientY - box.top]);
  };

  return (
    <div ref={hostRef} className="reader-book" data-reader-book={state} onPointerMoveCapture={follow} onPointerLeave={() => { if (!tools.ink?.tool && !sheet) stageRef.current?.desk.point(null); }}>
      {/* 一块画布只能给一份三维用，换了 PDF 就换一块。 */}
      <canvas
        key={pdfKey(pdf)}
        ref={canvasRef}
        className="reader-book-canvas"
        role="img"
        aria-label={shut ? `书本，合着，读到第 ${book.page} 页` : `书本，第 ${book.page} 页，共 ${numPages} 页`}
        onPointerDown={pointer("down")}
        // 触屏上手指抬起来才补一次 mousedown：刚贴的便签开着输入框，别让它失焦。
        onMouseDown={(event) => { if (handRef.current?.dragged) event.preventDefault(); }}
        onPointerMove={pointer("move")}
        onPointerUp={pointer("up")}
        onPointerCancel={pointer("up")}
        onPointerLeave={() => handRef.current?.leave()}
      />
      {state === "ready" ? <BookFlags key={`flags-${pdfKey(pdf)}`} stage={stageRef} bookmarks={bookmarks} onFrame={onFrame} /> : null}
      {state === "ready" ? <BookDesk key={`desk-${pdfKey(pdf)}`} stage={stageRef} ink={tools.ink} lit={lit} lamp={lamp} onLamp={toggleLamp} pad={Boolean(tools.notes)} sheet={sheet} onSheet={setSheet} onFrame={onFrame} /> : null}
      {state === "ready" ? <BookEdge key={`edge-${pdfKey(pdf)}`} stage={stageRef} onFrame={onFrame} /> : null}
      {state === "ready" && tools.notes ? <BookNotes stage={stageRef} notes={tools.notes} history={history} pages={[page, pageTo]} onFrame={onFrame} /> : null}
      <div ref={flatRef} className="reader-book-flat" />
      {state === "ready" ? null : (
        <p className="reader-book-note" role="status">{state === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…"}</p>
      )}
    </div>
  );
}

const pdfKeys = new WeakMap<object, number>();
let nextPdfKey = 1;
function pdfKey(pdf: object | null): number {
  if (!pdf) return 0;
  if (!pdfKeys.has(pdf)) pdfKeys.set(pdf, nextPdfKey++);
  return pdfKeys.get(pdf) as number;
}
