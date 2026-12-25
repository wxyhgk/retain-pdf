// 「书本」画在书页区上的那一层：一块画布，抓页角、点两边、滚轮、←/→ 翻页，双击或捏合放大。
// 三维那部分（three.js 和 book-stage）只在打开时才下载。
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

import { useReaderHudContext } from "../components/react-pdf/reader-context.js";
import { isReaderPanelTarget } from "../hooks/use-reader-keyboard.js";
import type { BookStage } from "./book-stage.js";
import type { ReaderBookState } from "./use-reader-book.js";

/** 书上下让出的地方：浮着的顶栏、底栏。 */
const ROOM = { top: 60, bottom: 60 };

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
  const { pdf, handle, onPage, onZoom } = book;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<BookStage | null>(null);
  const startPage = useRef(book.page);
  startPage.current = book.page;
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !pdf || numPages < 1) return undefined;
    let stage: BookStage | null = null;
    let gone = false;
    setState("loading");
    const resize = new ResizeObserver(() => stage?.resize());
    const paint = () => stage?.setBackground(getComputedStyle(canvas).backgroundColor);
    const theme = new MutationObserver(paint);
    (async () => {
      const [{ BookStage: Stage }, aspect] = await Promise.all([import("./book-stage.js"), typicalAspect(pdf, numPages)]);
      if (gone) return;
      stage = stageRef.current = new Stage({
        canvas, pdf, numPages, aspect, room: ROOM, onPage, onZoom,
        page: startPage.current,
        background: getComputedStyle(canvas).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
      handle.current = {
        goToPage: (page) => stage?.goToPage(page),
        turn: (dir) => stage?.turn(dir),
        zoomBy: (dir) => stage?.zoomBy(dir),
        zoomReset: () => stage?.zoomReset(),
      };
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
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const target = event.target as HTMLElement | null;
      if (target?.closest?.("input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || isReaderPanelTarget(target)) return;
      event.preventDefault();
      stage?.turn(event.key === "ArrowRight" ? 1 : -1);
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      gone = true;
      resize.disconnect();
      theme.disconnect();
      canvas.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      handle.current = null;
      stageRef.current = null;
      stage?.dispose();
    };
  }, [pdf, numPages, handle, onPage, onZoom]);

  const pointer = (name: "pointerDown" | "pointerMove" | "pointerUp") => (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const stage = stageRef.current;
    if (!stage || event.button > 0) return;
    if (name === "pointerDown") event.currentTarget.setPointerCapture(event.pointerId);
    const { pointerId, pointerType, buttons, width, height, timeStamp, type } = event;
    stage[name]({ pointerId, pointerType, buttons, width, height, timeStamp, type, ...local(event, event.currentTarget) });
  };

  return (
    <div className="reader-book" data-reader-book={state}>
      {/* 一块画布只能给一份三维用，换了 PDF 就换一块。 */}
      <canvas
        key={pdfKey(pdf)}
        ref={canvasRef}
        className="reader-book-canvas"
        role="img"
        aria-label={`书本，第 ${book.page} 页，共 ${numPages} 页`}
        onPointerDown={pointer("pointerDown")}
        onPointerMove={pointer("pointerMove")}
        onPointerUp={pointer("pointerUp")}
        onPointerCancel={pointer("pointerUp")}
      />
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
