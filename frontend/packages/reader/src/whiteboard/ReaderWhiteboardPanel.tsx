// 白板面板（2026-12-25）：把 @retainpdf/whiteboard/reading 的 ReadingBoard 接到这本书上——读、存、摘录放上来、跳回书上、让 AI 讲一段。
// 这个文件连同 Excalidraw 第一次打开白板才加载；关掉面板画布就卸掉，再开从库里读（看到哪儿也存着）。
import { useCallback, useEffect, useRef, useState, type ReactElement } from "react";
import {
  BoardNotice, ReadingBoard, createBoardSaver, createIndexedDbBoardStore, lessonPrompt, openBoard, parseLesson, storageProblem,
  type BoardDoc, type BoardHandle, type BoardLesson, type BoardSaver, type SourceRef,
} from "@retainpdf/whiteboard/reading";

import { askOnce, AskOnceError } from "../ask/ask-once.js";
import { ReaderPanelShell } from "../components/react-pdf/ReaderPanelShell.js";
import type { ReaderAskPort } from "../contracts/ask.js";
import { useReaderApi } from "../extensions/registry.js";
import type { BoardDrop, BoardInbox } from "./board-inbox.js";
import { boardCoversPage } from "./covers-page.js";
import { useDarkPage } from "./use-dark-page.js";

const store = createIndexedDbBoardStore();

export type WhiteboardPanelProps = {
  open: boolean;
  onClose: () => void;
  inbox: BoardInbox;
  askPort: ReaderAskPort | null;
  crop: { onCrop: () => void; why?: string };
  /** 没存上的原因（关着面板时由扩展浮一句）；存上了是空的。 */
  onUnsaved: (problem: string) => void;
};

/** 一本书一份：换书时旧的整份卸掉，没存完的还是存到旧书上。 */
export function ReaderWhiteboardPanel(props: WhiteboardPanelProps): ReactElement {
  const { resetKey } = useReaderApi();
  return <BookBoard key={resetKey} book={resetKey} {...props} />;
}

type Opened = { serial: number; doc: BoardDoc };
type Notice = { text: string; retry?: () => void; retryLabel?: string; busy?: () => void };

async function imageOf(blob: Blob): Promise<{ dataURL: string; w: number; h: number }> {
  const dataURL = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
  const { width, height } = await createImageBitmap(blob);
  return { dataURL, w: width, h: height };
}

function saveFile(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const messageOf = (failure: unknown) => (failure instanceof Error ? failure.message : String(failure));

function BookBoard({ book, open, onClose, inbox, askPort, crop, onUnsaved }: WhiteboardPanelProps & { book: string }): ReactElement {
  const { jobId, title, regions, visibleMode, setWorkspace, goToPage, jumpToBlock } = useReaderApi();
  const [opened, setOpened] = useState<Opened | null>(null);
  const [loadFailed, setLoadFailed] = useState("");
  const [unsaved, setUnsaved] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);
  const handle = useRef<BoardHandle | null>(null);
  const saver = useRef<BoardSaver | null>(null);
  const lessons = useRef<BoardLesson[]>([]);
  /** 画布卸掉前最后的样子：收尾那次存盘用它。 */
  const last = useRef<BoardDoc | null>(null);
  const writing = useRef<AbortController | null>(null);
  const unsavedRef = useRef(onUnsaved);
  unsavedRef.current = onUnsaved;

  // —— 读、存 ——
  const load = useCallback(async () => {
    setLoadFailed("");
    try {
      const { doc, revision, dirty } = await openBoard(store, book);
      lessons.current = doc.lessons;
      last.current = doc;
      saver.current = createBoardSaver({
        store,
        book,
        base: revision,
        read: () => (handle.current ? { ...handle.current.snapshot(), lessons: lessons.current } : { ...last.current!, lessons: lessons.current }),
        onProblem: (problem) => {
          setUnsaved(problem);
          unsavedRef.current(problem);
        },
        onMerged: (merged) => {
          lessons.current = merged.lessons;
          if (handle.current) handle.current.merge(merged);
          else last.current = merged;
        },
      });
      if (dirty) saver.current.changed();
      setOpened((current) => ({ serial: (current?.serial ?? 0) + 1, doc }));
    } catch (failure) {
      setLoadFailed(storageProblem(failure));
    }
  }, [book]);
  useEffect(() => {
    if (!open) return undefined;
    void load();
    return () => {
      void saver.current?.flush();
      setOpened(null);
    };
  }, [open, load]);
  useEffect(() => {
    if (!open) return undefined;
    const flush = () => void saver.current?.flush();
    // 切走时存；切回来时，另一个窗口存过更新的、这边又没有没存的，就重读。
    const onVisible = () => {
      const mine = saver.current;
      if (!mine) return;
      if (document.visibilityState === "hidden") flush();
      else if (!mine.dirty) void store.revision(book).then((revision) => { if (revision > mine.revision && !mine.dirty) void load(); }, () => {});
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [open, book, load]);
  useEffect(() => () => writing.current?.abort(), []);

  // —— 讲 ——
  const play = (lesson: BoardLesson) => void handle.current?.playLesson(lesson).catch((failure) => setNotice({ text: `没画出来：${messageOf(failure)}` }));
  const teach = async (text: string, source: SourceRef) => {
    const known = lessons.current.find((lesson) => lesson.text === text);
    if (known) {
      play(known);
      return;
    }
    if (!askPort) return;
    writing.current?.abort();
    const mine = new AbortController();
    writing.current = mine;
    setNotice({ text: "正在写讲解…", busy: () => mine.abort() });
    try {
      const answer = await askOnce({ port: askPort, jobId, prompt: lessonPrompt({ text, page: source.page, title }), signal: mine.signal });
      const script = parseLesson(answer.text);
      const lesson: BoardLesson = { id: `lesson-${Date.now().toString(36)}`, title: script.title?.trim() || "讲解", text, source, script };
      lessons.current = [...lessons.current, lesson];
      saver.current?.changed();
      setNotice(null);
      // 写的时候面板关了：等再打开时画。
      inbox.put({ kind: "lesson", lesson });
    } catch (failure) {
      if (writing.current !== mine) return;
      setNotice(failure instanceof AskOnceError && failure.kind === "cancelled" ? null : { text: messageOf(failure), retry: () => void teach(text, source) });
    }
  };

  // —— 放上来 ——
  const accept = async (drop: BoardDrop) => {
    const board = handle.current;
    if (!board) return;
    try {
      if (drop.kind === "quote") board.insertQuote(drop);
      else if (drop.kind === "lesson") {
        // 关着的时候写好的：重开读回来的那份里可能还没有它。
        if (!lessons.current.some((lesson) => lesson.id === drop.lesson.id)) lessons.current = [...lessons.current, drop.lesson];
        play(drop.lesson);
      } else if (drop.kind === "teach") void teach(drop.text, drop.source);
      else {
        const formula = drop.kind === "formula" && await board.insertFormula(drop.tex, drop.source).then(() => true, () => false);
        if (!formula) board.insertImage({ ...await imageOf(await drop.picture()), source: drop.source });
      }
    } catch (failure) {
      setNotice({ text: `没放上去：${messageOf(failure)}`, retry: () => void accept(drop) });
    }
  };
  const acceptRef = useRef(accept);
  acceptRef.current = accept;
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onLeave = useCallback((board: Omit<BoardDoc, "lessons">) => {
    last.current = { ...board, lessons: lessons.current };
    setReady(false);
  }, []);
  useEffect(() => {
    if (!ready) return undefined;
    // 一样一样来：一起放的话找空地时互相看不见，会叠在一起。
    let queue = Promise.resolve();
    return inbox.take((drop) => { queue = queue.then(() => acceptRef.current(drop)); });
  }, [ready, inbox]);

  // —— 跳回书上、存成图片 ——
  const openSource = (source: SourceRef) => {
    if (source.pane && visibleMode !== "compare" && visibleMode !== source.pane) setWorkspace(source.pane);
    if (source.itemId && regions.some((region) => region.itemId === source.itemId)) jumpToBlock(source.itemId, source.pane, "白板");
    else goToPage(source.page, source.pane, "白板");
    if (boardCoversPage()) onClose();
  };
  const exportPng = async () => {
    try {
      saveFile(await handle.current!.exportPng(), `${title.replace(/[\\/:*?"<>|\s]+/g, " ").trim().slice(0, 80) || "这本书"} 白板.png`);
    } catch (failure) {
      setNotice({ text: `图片没存成：${messageOf(failure)}`, retry: () => void exportPng() });
    }
  };
  // ⌘F 归书内搜索：它在 window 上听，替用户在书页那边按一次。
  const find = useCallback(() => {
    const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "f", metaKey: mac, ctrlKey: !mac, bubbles: true, cancelable: true }));
  }, []);
  const onChange = useCallback(() => saver.current?.changed(), []);
  const dark = useDarkPage();

  return (
    <ReaderPanelShell id="reader-whiteboard-panel" open={open} ariaLabel="白板" className="reader-whiteboard" onClose={onClose}>
      {opened ? (
        <ReadingBoard
          key={opened.serial}
          handle={handle}
          theme={dark ? "dark" : "light"}
          initial={opened.doc}
          onReady={onReady}
          onLeave={onLeave}
          onOpenSource={openSource}
          onReplay={(id) => {
            const lesson = lessons.current.find((entry) => entry.id === id);
            if (lesson) play(lesson);
          }}
          onFind={find}
          onChange={onChange}
          onExport={() => void exportPng()}
          crop={crop}
          notice={unsaved ? (
            <BoardNotice alert actions={[{ label: "再存一次", onSelect: () => void saver.current?.flush() }]}>刚才画的没存上：{unsaved}</BoardNotice>
          ) : notice ? (
            <BoardNotice
              alert={!notice.busy}
              actions={notice.busy ? [{ label: "取消", onSelect: notice.busy }] : [
                ...(notice.retry ? [{ label: "重试", onSelect: () => { setNotice(null); notice.retry!(); } }] : []),
                { label: "收起", onSelect: () => setNotice(null) },
              ]}
            >
              {notice.text}
            </BoardNotice>
          ) : null}
        />
      ) : loadFailed ? (
        <BoardNotice alert actions={[{ label: "重试", onSelect: () => void load() }]}>白板没读出来：{loadFailed}</BoardNotice>
      ) : null}
    </ReaderPanelShell>
  );
}
