// 阅读页的白板：Excalidraw 包一层，外面只看得见 BoardHandle 和几个回调；整个文件连 Excalidraw 按需加载（@retainpdf/whiteboard/reading）。
// 它不认识阅读页，也不管存哪儿：给什么（initial）画什么，改了叫 onChange，要存时来 snapshot()。
//
// 几处绕着 Excalidraw 0.18.1 走的（版本锁死，升级时逐条看）：
// - 自带界面整层藏掉（board.css），撤销 / 重做代点藏着的按钮（没有公开的接口）；
// - 出处不用它的链接（多一个改不了颜色的蓝图标），点击自己认；双击公式不让进「裁图」；
// - 画布挪了位置它不知道（只认大小变化），鼠标进来时叫一次 refresh()，不然落笔偏；
// - 按键：board-keys.ts 之外的都不给它；给它的也不再往外传，书页的快捷键、⌘Z 各管各的。
import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type ReactElement, type ReactNode, type Ref } from "react";
import { Excalidraw, exportToBlob, hashElementsVersion, restoreElements, sceneCoordsToViewportCoords, viewportCoordsToSceneCoords } from "@excalidraw/excalidraw";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import { Button } from "@retainpdf/ui";

import { bareTex } from "../formula/formula-typing.js";
import { mergeBoards, type BoardDoc, type BoardElement, type BoardImage, type BoardLesson, type SourceRef } from "./board-doc.js";
import { boardKey } from "./board-keys.js";
import { BoardToolbar, type BoardTool } from "./BoardToolbar.js";
import { boardFiles, BOARD_FONT, bumped, CaptureUpdateAction, formulaElements, INKS, pictureElements, quoteElements, redrawFormula } from "./elements.js";
import { FormulaPopup } from "./FormulaPopup.js";
import { formulaData, renderFormula } from "./formula.js";
import { compileLesson, playStep, type PlayStep } from "./script-player.js";

export type BoardHandle = {
  insertQuote(quote: { text: string; source: SourceRef }): void;
  insertImage(image: { dataURL: string; w: number; h: number; source: SourceRef }): void;
  /** 排不出来时抛错。 */
  insertFormula(tex: string, source?: SourceRef): Promise<void>;
  /** 一步一步画；同一份讲过的收掉重画。 */
  playLesson(lesson: BoardLesson): Promise<void>;
  exportPng(): Promise<Blob>;
  /** 现在板上是什么（存盘用）；讲解由外面拼上。 */
  snapshot(): Omit<BoardDoc, "lessons">;
  /** 另一个窗口也改过：合好的放上来，不进撤销。 */
  merge(doc: BoardDoc): void;
  focus(): void;
};

export type ReadingBoardProps = {
  handle: Ref<BoardHandle>;
  theme: "light" | "dark";
  initial: BoardDoc;
  /** 画布好了，可以往上放东西了。 */
  onReady: () => void;
  /** 画布要卸掉了，最后的样子（这时 handle 已经不能用）。 */
  onLeave: (board: Omit<BoardDoc, "lessons">) => void;
  /** 点了「↖ 第 N 页」。 */
  onOpenSource: (source: SourceRef) => void;
  /** 点了讲解的标题：再讲一遍。 */
  onReplay: (lessonId: string) => void;
  /** 白板上按 ⌘F：交给阅读页。 */
  onFind: () => void;
  onChange: () => void;
  onExport: () => void;
  crop?: { onCrop: () => void; why?: string };
  /** 画板底下的一条（正在写讲解、没存上……）；正在讲的时候让给字幕。 */
  notice?: ReactNode;
};

type Editing = { id: string | null; tex: string; left: number; top: number; error: string };
type Playing = { lesson: string; steps: PlayStep[]; index: number };

/** 看东西时底下让出工具条和字幕、四边留一点空。 */
const ROOM = { top: 24, right: 24, bottom: 150, left: 24 };
const POPUP = { w: 320, h: 170 };
const reducedMotion = () => globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

function boxOf(elements: readonly BoardElement[]) {
  const xs = elements.flatMap((element) => [element.x as number, (element.x as number) + (element.width as number)]);
  const ys = elements.flatMap((element) => [element.y as number, (element.y as number) + (element.height as number)]);
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
}

export function ReadingBoard({ handle, theme, initial, onReady, onLeave, onOpenSource, onReplay, onFind, onChange, onExport, crop, notice }: ReadingBoardProps): ReactElement {
  const [api, setApi] = useState<ExcalidrawImperativeAPI | null>(null);
  const [tool, setTool] = useState<string>("selection");
  const [ink, setInk] = useState<string>(INKS[0].color);
  const [undoable, setUndoable] = useState({ undo: false, redo: false });
  /** 存着的东西已经放上来了（Excalidraw 先画一次空的）。 */
  const [loaded, setLoaded] = useState(false);
  const [empty, setEmpty] = useState(!initial.elements.length);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [playing, setPlaying] = useState<Playing | null>(null);
  const root = useRef<HTMLDivElement | null>(null);
  const press = useRef<{ x: number; y: number } | null>(null);
  const stepping = useRef<Promise<void>>(Promise.resolve());

  const scene = useCallback(() => (api ? api.getSceneElements() as unknown as BoardElement[] : []), [api]);
  const everything = useCallback(() => (api ? api.getSceneElementsIncludingDeleted() as unknown as BoardElement[] : []), [api]);
  const put = useCallback((elements: BoardElement[]) => api!.updateScene({ elements: elements as never, captureUpdate: CaptureUpdateAction.IMMEDIATELY }), [api]);
  const focusBoard = useCallback(() => root.current?.querySelector<HTMLElement>(".excalidraw-container")?.focus({ preventScroll: true }), []);

  // —— 看 ——
  /** 眼前这一块（画布坐标），底下去掉工具条占的。 */
  const inView = useCallback(() => {
    const state = api!.getAppState();
    const from = viewportCoordsToSceneCoords({ clientX: state.offsetLeft + ROOM.left, clientY: state.offsetTop + ROOM.top }, state);
    const to = viewportCoordsToSceneCoords({ clientX: state.offsetLeft + state.width - ROOM.right, clientY: state.offsetTop + state.height - ROOM.bottom }, state);
    return { left: from.x, top: from.y, right: to.x, bottom: to.y };
  }, [api]);
  /** 不在眼前才挪过去；放大倍数只缩不放。 */
  const lookAt = useCallback((elements: readonly BoardElement[]) => {
    if (!api || !elements.length) return;
    const view = inView();
    const box = boxOf(elements);
    if (box.left >= view.left && box.right <= view.right && box.top >= view.top && box.bottom <= view.bottom) return;
    const zoom = api.getAppState().zoom.value;
    api.scrollToContent(elements as never, { fitToViewport: true, viewportZoomFactor: 1, maxZoom: zoom, minZoom: 0.3, canvasOffsets: ROOM, animate: !reducedMotion(), duration: 250 });
  }, [api, inView]);
  const fit = useCallback(() => {
    api?.scrollToContent(undefined, { fitToViewport: true, viewportZoomFactor: 0.95, maxZoom: 1, canvasOffsets: ROOM, animate: !reducedMotion(), duration: 250 });
  }, [api]);
  /** 眼前找一块空地：从上往下挪，不压住已有的东西。 */
  const freeSpot = useCallback((w: number, h: number) => {
    const view = inView();
    const x = Math.max(view.left, (view.left + view.right - w) / 2);
    let y = view.top;
    const others = scene();
    for (let guard = 0; guard < 500; guard += 1) {
      const hit = others.find((item) => (item.x as number) < x + w && (item.x as number) + (item.width as number) > x && (item.y as number) < y + h + 12 && (item.y as number) + (item.height as number) + 12 > y);
      if (!hit) break;
      y = (hit.y as number) + (hit.height as number) + 24;
    }
    return { x, y };
  }, [inView, scene]);
  const add = useCallback((elements: BoardElement[]) => {
    put([...everything(), ...elements]);
    lookAt(elements);
  }, [put, everything, lookAt]);

  // —— 讲 ——
  const doStep = useCallback(async (current: Playing) => {
    const step = current.steps[current.index];
    const wanted = new Set(step.look);
    lookAt(wanted.size ? scene().filter((element) => wanted.has(element.id)) : step.add);
    await playStep(api!, step, reducedMotion());
  }, [api, scene, lookAt]);
  const next = () => {
    if (!playing) return;
    const index = playing.index + 1;
    if (index >= playing.steps.length) {
      setPlaying(null);
      return;
    }
    const current = { ...playing, index };
    setPlaying(current);
    stepping.current = stepping.current.then(() => doStep(current));
  };
  /** 剩下的一次放完，每步还是各记一笔。 */
  const finish = () => {
    if (!playing) return;
    setPlaying(null);
    stepping.current = stepping.current.then(async () => {
      for (const step of playing.steps.slice(playing.index + 1)) await playStep(api!, step, true);
      lookAt(scene().filter((element) => element.customData?.play === playing.lesson));
    });
  };

  // —— 存 ——
  const snapshot = useCallback((): Omit<BoardDoc, "lessons"> => {
    if (!api) return initial;
    const state = api.getAppState();
    const files = api.getFiles();
    const elements = scene().filter((element) => !(element.type === "text" && !element.text));
    const images: Record<string, BoardImage> = {};
    for (const element of elements) {
      const file = element.fileId && !formulaData(element) ? files[element.fileId] : null;
      if (file) images[element.fileId!] = { mimeType: file.mimeType, dataURL: file.dataURL };
    }
    return { elements, images, view: { scrollX: state.scrollX, scrollY: state.scrollY, zoom: state.zoom.value } };
  }, [api, scene, initial]);

  const leaving = useRef({ snapshot, onLeave });
  leaving.current = { snapshot, onLeave };
  useLayoutEffect(() => () => leaving.current.onLeave(leaving.current.snapshot()), []);

  useImperativeHandle(handle, () => ({
    insertQuote({ text, source }) {
      const view = inView();
      const width = Math.min(360, Math.max(200, view.right - view.left));
      const { h } = ((box) => ({ h: box.bottom - box.top }))(boxOf(quoteElements(text, source, width, 0, 0)));
      const at = freeSpot(width, h);
      add(quoteElements(text, source, width, at.x, at.y));
    },
    insertImage({ dataURL, w, h, source }) {
      const view = inView();
      const scale = Math.min(1, Math.min(420, Math.max(200, view.right - view.left)) / w);
      const id = `crop-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
      api!.addFiles([{ id, mimeType: dataURL.slice(5, dataURL.indexOf(";")), dataURL, created: Date.now() }] as never);
      const at = freeSpot(w * scale, h * scale + 30);
      add(pictureElements(id, w * scale, h * scale, source, at.x, at.y));
    },
    async insertFormula(tex, source) {
      const image = await renderFormula(tex, "m", ink);
      api!.addFiles([image.file] as never);
      const view = inView();
      const scale = Math.min(1, Math.max(200, view.right - view.left) / image.w);
      const at = freeSpot(image.w * scale, image.h * scale + 30);
      add(formulaElements(tex, ink, image, source, at.x, at.y, scale));
    },
    async playLesson(lesson) {
      await stepping.current;
      const shown = scene().filter((element) => element.customData?.play === lesson.id);
      const at = shown.length ? boxOf(shown) : null;
      if (shown.length) put(everything().map((element) => (element.customData?.play === lesson.id && !element.isDeleted ? bumped(element, { isDeleted: true }) : element)));
      const compile = (origin: { x: number; y: number }) => compileLesson(lesson.script, lesson, origin, `${lesson.id}-${Date.now().toString(36)}`);
      let compiled = await compile(at ? { x: at.left, y: at.top } : { x: 0, y: 0 });
      if (!at) {
        const box = boxOf(compiled.steps.flatMap((step) => step.add));
        const spot = freeSpot(box.right - box.left, box.bottom - box.top);
        compiled = await compile(spot);
      }
      api!.addFiles(compiled.files as never);
      // 点标题时顺带选中了它；旧的收掉了还选着的话，画布角上会留一个空选框。
      api!.updateScene({ appState: { selectedElementIds: {}, selectedGroupIds: {} }, captureUpdate: CaptureUpdateAction.NEVER });
      const start = { lesson: lesson.id, steps: compiled.steps, index: 0 };
      setPlaying(start);
      stepping.current = doStep(start);
      await stepping.current;
    },
    exportPng: () => exportToBlob({
      elements: api!.getSceneElements(), files: api!.getFiles(), mimeType: "image/png", exportPadding: 24,
      appState: { exportBackground: true, viewBackgroundColor: "#ffffff", exportWithDarkMode: false },
      getDimensions: (width: number, height: number) => {
        // 两倍清楚；板子特别大时收着点，浏览器的画布有上限。
        const scale = Math.min(2, 12000 / Math.max(width, height));
        return { width: width * scale, height: height * scale, scale };
      },
    }),
    snapshot,
    merge(doc) {
      const merged = mergeBoards({ ...snapshot(), lessons: [] }, doc);
      api!.addFiles(Object.entries(merged.images).map(([id, image]) => ({ id, ...image, created: 1 })) as never);
      void boardFiles(merged.elements.filter((element) => formulaData(element)), {}).then(({ files }) => api!.addFiles(files as never));
      api!.updateScene({ elements: merged.elements as never, captureUpdate: CaptureUpdateAction.NEVER });
    },
    focus: focusBoard,
  }), [api, ink, inView, freeSpot, add, put, scene, everything, snapshot, doStep, focusBoard]);

  // —— 公式 ——
  const openFormula = (id: string | null, tex: string, left: number, top: number) => {
    const host = root.current!;
    setEditing({ id, tex, error: "", left: Math.max(8, Math.min(left, host.clientWidth - POPUP.w - 8)), top: Math.max(8, Math.min(top, host.clientHeight - POPUP.h - 8)) });
  };
  const saveFormula = async (edit: Editing) => {
    const tex = bareTex(edit.tex);
    try {
      if (tex && edit.id) {
        const old = everything().find((element) => element.id === edit.id);
        const redrawn = old && formulaData(old)?.tex !== tex ? await redrawFormula(old, { tex }) : null;
        if (redrawn) {
          api!.addFiles([redrawn.image.file] as never);
          put(everything().map((element) => (element.id === edit.id ? redrawn.element : element)));
        }
      } else if (tex) {
        const image = await renderFormula(tex, "m", ink);
        api!.addFiles([image.file] as never);
        const at = freeSpot(image.w, image.h);
        add(formulaElements(tex, ink, image, undefined, at.x, at.y));
      }
      setEditing(null);
      focusBoard();
    } catch (failure) {
      setEditing({ ...edit, error: failure instanceof Error ? failure.message : String(failure) });
    }
  };

  // —— 工具条 ——
  const pick = useCallback((nextTool: BoardTool) => {
    api?.setActiveTool({ type: nextTool });
    focusBoard();
  }, [api, focusBoard]);
  /** 换颜色：之后画的用它，选着的也换。 */
  const recolor = useCallback(async (color: string) => {
    setInk(color);
    const chosen = api!.getAppState().selectedElementIds;
    const formulas = await Promise.all(scene().filter((element) => chosen[element.id] && formulaData(element)).map((element) => redrawFormula(element, { color }).catch(() => null)));
    const redrawn = new Map(formulas.flatMap((entry) => (entry ? [[entry.element.id, entry]] : [])));
    api!.addFiles([...redrawn.values()].map((entry) => entry.image.file) as never);
    api!.updateScene({
      appState: { currentItemStrokeColor: color },
      elements: everything().map((element) => redrawn.get(element.id)?.element
        ?? (element.type !== "image" && !element.isDeleted && (chosen[element.id] || (element.containerId && chosen[element.containerId as string])) ? bumped(element, { strokeColor: color }) : element)) as never,
      captureUpdate: CaptureUpdateAction.IMMEDIATELY,
    });
    focusBoard();
  }, [api, scene, everything, focusBoard]);
  const hidden = (name: "undo" | "redo") => root.current?.querySelector<HTMLButtonElement>(`[data-testid="button-${name}"]`);
  const undo = useCallback(() => { hidden("undo")?.click(); focusBoard(); }, [focusBoard]);
  const redo = useCallback(() => { hidden("redo")?.click(); focusBoard(); }, [focusBoard]);
  const newFormula = useCallback(() => {
    const host = root.current!;
    openFormula(null, "", (host.clientWidth - POPUP.w) / 2, host.clientHeight * 0.3);
  }, []);

  // —— Excalidraw 给的 ——
  const seen = useRef({ version: -1, view: "" });
  const changeRef = useRef(onChange);
  changeRef.current = onChange;
  const onSceneChange = useCallback((elements: readonly unknown[], state: { activeTool: { type: string }; scrollX: number; scrollY: number; zoom: { value: number }; isLoading: boolean }) => {
    if (state.isLoading) return;
    setLoaded(true);
    setTool(state.activeTool.type);
    const version = hashElementsVersion(elements as never);
    const view = `${state.scrollX}|${state.scrollY}|${state.zoom.value}`;
    const first = seen.current.version === -1;
    const drawn = version !== seen.current.version;
    if (!drawn && view === seen.current.view) return;
    seen.current = { version, view };
    if (drawn) {
      setEmpty(!elements.some((element) => !(element as BoardElement).isDeleted));
      // 藏着的撤销、重做按钮晚一拍才变。
      requestAnimationFrame(() => {
        const now = { undo: hidden("undo")?.disabled === false, redo: hidden("redo")?.disabled === false };
        setUndoable((old) => (old.undo === now.undo && old.redo === now.redo ? old : now));
      });
    }
    if (!first) changeRef.current();
  }, []);
  const initialData = useMemo(() => async () => {
    const restored = restoreElements(initial.elements as never, null, { repairBindings: true }) as unknown as BoardElement[];
    const { elements, files } = await boardFiles(restored, initial.images);
    return {
      elements: elements as never,
      files: Object.fromEntries(files.map((file) => [file.id, file])) as never,
      appState: {
        viewBackgroundColor: "transparent", currentItemFontFamily: BOARD_FONT, currentItemFontSize: 20, currentItemRoughness: 0, currentItemStrokeWidth: 2, currentItemStrokeColor: INKS[0].color,
        ...(initial.view ? { scrollX: initial.view.scrollX, scrollY: initial.view.scrollY, zoom: { value: initial.view.zoom as never } } : {}),
      },
      scrollToContent: !initial.view && elements.length > 0,
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // 面板是滑进来的：停稳了再量一次位置。
  useEffect(() => {
    if (!api) return undefined;
    const timer = setTimeout(() => api.refresh(), 250);
    return () => clearTimeout(timer);
  }, [api]);
  useEffect(() => { if (loaded) onReady(); }, [loaded, onReady]);

  const findRef = useRef(onFind);
  findRef.current = onFind;
  // 要用原生的捕获监听：React 的事件挂在根上，等它收到时 Excalidraw 也收到了。
  useLayoutEffect(() => {
    const element = root.current!;
    const onKey = (event: KeyboardEvent) => {
      const typing = event.target instanceof Element && Boolean(event.target.closest("textarea, input, [contenteditable='true']"));
      const owner = boardKey(event);
      if (owner === "find") {
        event.preventDefault();
        event.stopPropagation();
        findRef.current();
      } else if (owner === "none" && !typing && event.target instanceof Element && event.target.closest(".excalidraw")) event.stopPropagation();
    };
    element.addEventListener("keydown", onKey, true);
    return () => element.removeEventListener("keydown", onKey, true);
  }, []);

  /** 画布上这一点最上面的东西。 */
  const topAt = (event: { clientX: number; clientY: number }) => {
    const point = viewportCoordsToSceneCoords(event, api!.getAppState());
    return [...scene()].reverse().find((item) => point.x >= (item.x as number) && point.x <= (item.x as number) + (item.width as number) && point.y >= (item.y as number) && point.y <= (item.y as number) + (item.height as number));
  };
  const linkAt = (event: { target: EventTarget; clientX: number; clientY: number }) => {
    if (!api || !(event.target instanceof HTMLCanvasElement) || api.getAppState().activeTool.type !== "selection") return null;
    const data = topAt(event)?.customData;
    return data?.kind === "source" || data?.kind === "lesson" ? data as { kind: "source"; source: SourceRef } | { kind: "lesson"; lesson: string } : null;
  };
  const step = playing?.steps[playing.index];

  return (
    <div
      ref={root}
      className="rb-board"
      // 给了 Excalidraw 的键不再往外传，书页的快捷键收不到（只能用 React 的 stopPropagation：原生的会让 Excalidraw 自己也收不到）。
      onKeyDown={(event) => event.stopPropagation()}
      onPointerEnter={() => api?.refresh()}
      onPointerDownCapture={(event) => {
        press.current = { x: event.clientX, y: event.clientY };
        if (editing && event.target instanceof Element && !event.target.closest(".rb-formula")) void saveFormula(editing);
      }}
      onPointerMoveCapture={(event) => {
        if (event.buttons === 0) event.currentTarget.toggleAttribute("data-over-link", Boolean(linkAt(event)));
      }}
      onPointerUpCapture={(event) => {
        // 没拖动地点在「↖ 第 N 页」上：回书里；拖动照旧是挪东西。
        const from = press.current;
        press.current = null;
        if (!from || event.button !== 0 || Math.hypot(event.clientX - from.x, event.clientY - from.y) > (event.pointerType === "touch" ? 8 : 3)) return;
        const link = linkAt(event);
        if (link?.kind === "source") onOpenSource(link.source);
        else if (link?.kind === "lesson" && playing?.lesson !== link.lesson) onReplay(link.lesson);
      }}
      onDoubleClickCapture={(event) => {
        if (!api || !(event.target instanceof HTMLCanvasElement)) return;
        if (linkAt(event)) {
          event.stopPropagation(); // 出处、讲解标题不进文字编辑
          return;
        }
        const hit = topAt(event);
        const formula = formulaData(hit);
        if (!hit || !formula) return;
        event.stopPropagation(); // 不然进 Excalidraw 的「裁图」
        const box = root.current!.getBoundingClientRect();
        const at = sceneCoordsToViewportCoords({ sceneX: hit.x as number, sceneY: (hit.y as number) + (hit.height as number) }, api.getAppState());
        openFormula(hit.id, formula.tex, at.x - box.left, at.y - box.top + 8);
      }}
    >
      <Excalidraw
        excalidrawAPI={setApi}
        langCode="zh-CN"
        theme={theme}
        autoFocus={false}
        handleKeyboardGlobally={false}
        aiEnabled={false}
        // 写死这几样，对应的快捷键和右键项就没了。
        viewModeEnabled={false}
        zenModeEnabled={false}
        gridModeEnabled={false}
        // 贴进来的网址不变成嵌入的网页。
        validateEmbeddable={false}
        initialData={initialData}
        UIOptions={{ canvasActions: { loadScene: false, saveToActiveFile: false, export: false, toggleTheme: false, clearCanvas: false, changeViewBackgroundColor: false, saveAsImage: false }, tools: { image: false } }}
        onPaste={(data) => {
          // 从别的 Excalidraw 贴来的字用的是它的手写字体，这里没有：换成系统字体。
          for (const element of data.elements ?? []) if (element.type === "text") (element as { fontFamily: number }).fontFamily = BOARD_FONT;
          return true;
        }}
        onChange={onSceneChange as never}
      />
      {editing ? (
        <FormulaPopup value={editing.tex} error={editing.error} left={editing.left} top={editing.top} onChange={(tex) => setEditing({ ...editing, tex, error: "" })} onDone={() => void saveFormula(editing)} />
      ) : null}
      <div className="rb-foot">
        {step ? (
          <div className="rb-say" role="group" aria-label="讲解">
            <p aria-live="polite">{step.say}</p>
            <div className="rb-say-foot">
              <span>{playing!.index + 1} / {playing!.steps.length}</span>
              {playing!.index + 1 < playing!.steps.length ? <Button variant="ghost" size="sm" onClick={finish}>放完</Button> : null}
              <Button variant="primary" size="sm" onClick={next}>{playing!.index + 1 < playing!.steps.length ? "下一步" : "好"}</Button>
            </div>
          </div>
        ) : notice}
        {api ? (
          <BoardToolbar
            tool={tool}
            ink={ink}
            canUndo={undoable.undo}
            canRedo={undoable.redo}
            empty={empty}
            crop={crop}
            onTool={pick}
            onInk={recolor}
            onFormula={newFormula}
            onUndo={undo}
            onRedo={redo}
            onFit={fit}
            onExport={onExport}
          />
        ) : null}
      </div>
    </div>
  );
}
