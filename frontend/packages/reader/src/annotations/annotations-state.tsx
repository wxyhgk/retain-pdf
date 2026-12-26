// 批注的状态（2026-12-24）：高亮、笔记、收藏各有一份，几个扩展都要用（书页上的黄色和浮条、提问的「存成笔记」、笔记面板），
// 所以只在这里开一次，经 context 给它们；各开各的会得到几份不同步的。
//
// 放在扩展的外面、阅读页接口（useReaderApi）的里面，见 ReaderAnnotationsRoot。
import { createContext, memo, useCallback, useContext, useEffect, useMemo, useRef, useState, type Dispatch, type ReactElement, type ReactNode, type SetStateAction } from "react";

import { useReaderNotes, type ReaderNotesState } from "../ask/notes/use-reader-notes.js";
import type { ReaderAskAnchor, ReaderNote } from "../contracts/ask.js";
import type { ReaderHighlight, ReaderHighlightsPort } from "../contracts/highlights.js";
import { ReaderExtensionOutlets, useReaderApi } from "../extensions/registry.js";
import type { ReaderExtension } from "../extensions/types.js";
import { readerSessionDataPort } from "../external.js";
import { inPlace, measureMargin } from "../margin/margin-place.js";
import { pageSelector } from "../pdf/reader-dom-contract.js";
import { useReaderFavorites } from "../hooks/use-reader-favorites.js";
import { useReaderHighlights, type ReaderHighlights } from "../hooks/use-reader-highlights.js";
import type { ReaderCopy } from "../shared/state/reader-copies.js";
import type { RulerFilter } from "../shared/content/reader-ruler.js";
import { annotatesHighlight, buildAnnotations, noteAnchorOfHighlight, type ReaderAnnotation } from "../shared/content/reader-annotations.js";
import { useAnnotationSaver, type AnnotationSaver } from "./use-annotation-saver.js";
import { useReaderCopies } from "./use-copies.js";
import { useAnnotationUndo, type RemovedAnnotations } from "./use-annotation-undo.js";

export const ANNOTATIONS_PANEL_ID = "annotations";
/** 眼下指着哪一条：在列表里点的，书页上那一条亮一下；在书页上点的，列表滚到那一条。 */
export type AnnotationFocus = { key: string; from: "list" | "page"; serial: number };

/** 几个扩展互相借的：回到对话、看出处是提问那边给的（没有端口就没有），quiz 是考考我给的——对着这一处能出题就返回开始的函数。 */
export type AnnotationBridge = { backToConversation?: (note: ReaderNote) => void; openCitation?: ((ref: string) => void) | null; quiz?: (anchor: ReaderAskAnchor) => (() => void) | null };

/** 笔记单子里正在找什么；找着时尺子上只剩找到的那几处。关面板、换书就清掉。 */
export type NotesFind = { query: string; filter: RulerFilter };
const FIND_ALL: NotesFind = { query: "", filter: "all" };

export type ReaderAnnotationsState = {
  /** 能不能划高亮、能不能写字（宿主给没给端口、这本书在不在书库）。 */
  canHighlight: boolean;
  canWrite: boolean;
  highlights: ReaderHighlights;
  /** remove 换成了能撤销的。 */
  notes: ReaderNotesState;
  annotations: readonly ReaderAnnotation[];
  focus: AnnotationFocus | null;
  point: (key: string, from: AnnotationFocus["from"]) => void;
  find: NotesFind;
  setFind: Dispatch<SetStateAction<NotesFind>>;
  /** 最近从这本书上复制的几段（只在本机）。 */
  copies: readonly ReaderCopy[];
  /** 面板里正在写的那一条。 */
  editing: string | null;
  setEditing: Dispatch<SetStateAction<string | null>>;
  /** 开始给这条高亮写批注：页边够宽就写在页边、手机上写在裂开的缝里（margin/），不够宽、面板已经开着就写在面板里。 */
  annotate: (highlight: ReaderHighlight) => void;
  /** 草稿、排队存、没存成的原因。 */
  saver: AnnotationSaver;
  /** 标成重点、取消重点；收藏（存在本机的）标不了。 */
  setImportant: (entry: ReaderAnnotation, important: boolean) => Promise<void>;
  remove: (entry: ReaderAnnotation) => Promise<void>;
  removed: RemovedAnnotations | null;
  undo: () => void;
  /** 别的扩展删了东西也走这一条「已删除 · 撤销」。 */
  offerUndo: (label: string, restore: () => Promise<void>) => void;
  /** 面板最上面留给复习的地方（quiz/）：面板开着才有元素；占着时批注那一行跟在它下面。 */
  top: { host: HTMLElement | null; setHost: (host: HTMLElement | null) => void; taken: boolean; setTaken: (taken: boolean) => void };
  /** 页边开着的是哪条问过的、做过的题（笔记开没开在 notes.open）；页边同一时间只开一条。 */
  margin: { open: string | null; setOpen: (key: string | null) => void };
  /** 没删成、没标成的原因（面板关着时在书页底下说一句，几秒后自己没）。 */
  problem: string;
  bridge: { current: AnnotationBridge };
};

const AnnotationsContext = createContext<ReaderAnnotationsState | null>(null);

export function useReaderAnnotations(): ReaderAnnotationsState {
  const value = useContext(AnnotationsContext);
  if (!value) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return value;
}

function hostPorts() {
  try {
    const port = readerSessionDataPort();
    return { highlights: (port.highlights ?? null) as ReaderHighlightsPort | null, notes: port.ask?.notes ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}

export function ReaderAnnotationsProvider({ children }: { children: ReactNode }): ReactElement {
  const { documentId, resetKey, openPanel, activePanel, shellEl } = useReaderApi();
  const ports = useMemo(hostPorts, []);
  const highlights = useReaderHighlights(ports.highlights, documentId);
  const stored = useReaderNotes({ port: ports.notes, documentId, resetKey });
  const { favorites, add: addFavorite, remove: removeFavorite } = useReaderFavorites(resetKey);
  const annotations = useMemo(
    () => buildAnnotations({ highlights: highlights.highlights, notes: stored.notes, favorites }),
    [highlights.highlights, stored.notes, favorites],
  );

  const copies = useReaderCopies(resetKey);
  const [find, setFind] = useState(FIND_ALL);
  const listOpen = activePanel === ANNOTATIONS_PANEL_ID;
  useEffect(() => { if (!listOpen) setFind(FIND_ALL); }, [listOpen, resetKey]);
  const serial = useRef(0);
  const bridge = useRef<AnnotationBridge>({});
  const [focus, setFocus] = useState<AnnotationFocus | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [marginOpen, setMarginOpen] = useState<string | null>(null);
  const { removed, offerUndo, undo } = useAnnotationUndo(resetKey);
  const [problem, setProblem] = useState("");
  const [topHost, setTopHost] = useState<HTMLElement | null>(null);
  const [topTaken, setTopTaken] = useState(false);
  const top = useMemo(() => ({ host: topHost, setHost: setTopHost, taken: topTaken, setTaken: setTopTaken }), [topHost, topTaken]);
  useEffect(() => {
    setFocus(null);
    setEditing(null);
    setMarginOpen(null);
    setProblem("");
  }, [resetKey]);
  useEffect(() => {
    if (!problem) return undefined;
    const timer = setTimeout(() => setProblem(""), 4000);
    return () => clearTimeout(timer);
  }, [problem]);

  const point = useCallback((key: string, from: AnnotationFocus["from"]) => {
    serial.current += 1;
    setFocus({ key, from, serial: serial.current });
  }, []);
  const { close: closeNote, open: openNote } = stored;
  const setMargin = useCallback((key: string | null) => {
    setMarginOpen(key);
    if (key) {
      closeNote();
      setEditing(null);
    }
  }, [closeNote]);
  // 打开了一条笔记、开始写：问过的、做过的那条收起来。
  useEffect(() => {
    if (openNote || editing) setMarginOpen(null);
  }, [openNote, editing]);
  const margin = useMemo(() => ({ open: marginOpen, setOpen: setMargin }), [marginOpen, setMargin]);
  const annotate = useCallback((highlight: ReaderHighlight) => {
    const key = `highlight:${highlight.id}`;
    closeNote();
    setEditing(key);
    // 「书本」盖着平铺的书页时页边看不见，写在面板里。
    const flat = shellEl?.closest(".reader-stage")?.querySelector(":scope > .reader-book") ? null : shellEl;
    if (!listOpen && flat && inPlace(measureMargin(flat.querySelector(pageSelector(highlight.page, highlight.pane))).room)) return;
    point(key, "page");
    openPanel(ANNOTATIONS_PANEL_ID);
  }, [openPanel, point, listOpen, shellEl, closeNote]);

  const canWrite = Boolean(ports.notes && documentId);
  const { create, updateBody, setImportant: markNote, remove: dropNote } = stored;
  const dropWithUndo = useCallback(async (note: ReaderNote) => {
    await dropNote(note.id);
    const label = highlights.highlights.some((highlight) => annotatesHighlight(note, highlight)) ? "批注" : "笔记";
    offerUndo(label, async () => { await create(note.anchor, note.body, note.source, note.important); });
  }, [highlights.highlights, dropNote, create, offerUndo]);
  const saver = useAnnotationSaver({
    documentId,
    canWrite,
    annotations,
    notesLoad: stored.load,
    highlightsReady: highlights.load.status === "ready",
    create,
    updateBody,
    removeNote: dropWithUndo,
  });

  const { add: addHighlight, setImportant: markHighlight, remove: dropHighlight } = highlights;
  const setImportant = useCallback(async ({ highlight, note }: ReaderAnnotation, important: boolean) => {
    // 记在高亮上，没标成的原因 highlights.error 会说；笔记自己标过的，取消时一起去掉。
    if (highlight && highlight.important !== important && !await markHighlight(highlight.id, important)) return;
    if (!note || note.important === important || (highlight && important)) return;
    await markNote(note.id, important).catch((error: unknown) => setProblem(`没标成：${error instanceof Error ? error.message : String(error)}`));
  }, [markHighlight, markNote]);
  const { drafts, close, closed } = saver;
  const remove = useCallback(async (entry: ReaderAnnotation) => {
    const { key, highlight, favorite } = entry;
    if (favorite) {
      removeFavorite(favorite.id);
      offerUndo("收藏", async () => addFavorite(favorite));
      return;
    }
    let deleted = false;
    try {
      const note = await close(entry);
      if (!highlight) {
        if (note) await dropWithUndo(note);
        deleted = true;
        return;
      }
      // 高亮上写的批注跟着删，撤销时两样都放回来（没存成的字也算）。先删批注：它没删成就整条不动。
      const body = drafts.get(key)?.text.trim() || note?.body || "";
      if (note) await dropNote(note.id);
      const anchor = note?.anchor ?? noteAnchorOfHighlight(highlight);
      deleted = await dropHighlight(highlight.id);
      let highlightBack = !deleted;
      if (!deleted && !note) return;
      offerUndo(deleted ? "高亮" : "批注", async () => {
        const { id: _id, createdAt: _createdAt, ...input } = highlight;
        if (!highlightBack && !await addHighlight(input)) throw new Error("高亮没存成");
        highlightBack = true;
        if (body) await create(anchor, body, note?.source, note?.important);
      });
    } catch (error) {
      setProblem(`没删成：${error instanceof Error ? error.message : String(error)}`);
      throw error;
    } finally {
      closed(key, deleted);
    }
  }, [removeFavorite, addFavorite, dropWithUndo, dropHighlight, dropNote, addHighlight, create, offerUndo, drafts, close, closed]);

  // 便签卡上删的：单独的笔记整条删，高亮上的批注只删批注。
  const removeNote = useCallback(async (noteId: string) => {
    const entry = annotations.find(({ note }) => note?.id === noteId);
    if (!entry?.note) await dropNote(noteId);
    else if (entry.highlight) await dropWithUndo(entry.note);
    else await remove(entry);
  }, [annotations, dropNote, dropWithUndo, remove]);
  const notes = useMemo<ReaderNotesState>(() => ({ ...stored, remove: removeNote }), [stored, removeNote]);

  const canHighlight = Boolean(ports.highlights && documentId);
  const value = useMemo<ReaderAnnotationsState>(
    () => ({ canHighlight, canWrite, highlights, notes, annotations, focus, point, find, setFind, copies, editing, setEditing, annotate, saver, setImportant, remove, removed, undo, offerUndo, top, margin, problem, bridge }),
    [canHighlight, canWrite, highlights, notes, annotations, focus, point, find, copies, editing, annotate, saver, setImportant, remove, removed, undo, offerUndo, top, margin, problem],
  );
  return <AnnotationsContext.Provider value={value}>{children}</AnnotationsContext.Provider>;
}

/** 批注状态包着所有扩展。memo：阅读页重画不带着它重画，理由和 ReaderExtensionOutlets 一样。 */
export const ReaderAnnotationsRoot = memo(function ReaderAnnotationsRoot({ extensions }: { extensions: readonly ReaderExtension[] }): ReactElement {
  return (
    <ReaderAnnotationsProvider>
      <ReaderExtensionOutlets extensions={extensions} />
    </ReaderAnnotationsProvider>
  );
});
