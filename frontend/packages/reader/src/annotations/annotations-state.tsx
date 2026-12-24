// 批注的状态（2026-12-24）：高亮、笔记、收藏各有一份，几个扩展都要用（书页上的黄色和浮条、提问的「存成笔记」、批注面板），
// 所以只在这里开一次，经 context 给它们；各开各的会得到几份不同步的。
//
// 放在扩展的外面、阅读页接口（useReaderApi）的里面，见 ReaderAnnotationsRoot。
import { createContext, memo, useCallback, useContext, useEffect, useMemo, useRef, useState, type Dispatch, type ReactElement, type ReactNode, type SetStateAction } from "react";

import { useReaderNotes, type ReaderNotesState } from "../ask/notes/use-reader-notes.js";
import type { ReaderNote } from "../contracts/ask.js";
import type { ReaderHighlight, ReaderHighlightsPort } from "../contracts/highlights.js";
import { ReaderExtensionOutlets, useReaderApi } from "../extensions/registry.js";
import type { ReaderExtension } from "../extensions/types.js";
import { readerSessionDataPort } from "../external.js";
import { useReaderFavorites } from "../hooks/use-reader-favorites.js";
import { useReaderHighlights, type ReaderHighlights } from "../hooks/use-reader-highlights.js";
import { annotatesHighlight, buildAnnotations, noteAnchorOfHighlight, type ReaderAnnotation } from "../shared/content/reader-annotations.js";

export const ANNOTATIONS_PANEL_ID = "annotations";
/** 刚删掉的多久之内能撤销（毫秒）。 */
const UNDO_MS = 6000;

/** 眼下指着哪一条：在列表里点的，书页上那一条亮一下；在书页上点的，列表滚到那一条。 */
export type AnnotationFocus = { key: string; from: "list" | "page"; serial: number };
export type RemovedAnnotation = { label: string; restore: () => Promise<unknown>; serial: number };

/** 笔记卡、面板都要、但只有提问那边做得到的两件事；提问没开（没有端口）就没有。 */
export type AnnotationBridge = { backToConversation?: (note: ReaderNote) => void; openCitation?: ((ref: string) => void) | null };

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
  /** 面板里正在写的那一条。 */
  editing: string | null;
  setEditing: Dispatch<SetStateAction<string | null>>;
  /** 打开面板，开始给这条高亮写批注。 */
  annotate: (highlight: ReaderHighlight) => void;
  /** 存这一条写的字：没有就新建，清空了就是删掉批注。没存成会抛错。 */
  saveBody: (entry: ReaderAnnotation, body: string) => Promise<void>;
  remove: (entry: ReaderAnnotation) => Promise<void>;
  removed: RemovedAnnotation | null;
  undo: () => void;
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
  const { documentId, resetKey, openPanel } = useReaderApi();
  const ports = useMemo(hostPorts, []);
  const highlights = useReaderHighlights(ports.highlights, documentId);
  const stored = useReaderNotes({ port: ports.notes, documentId, resetKey });
  const { favorites, add: addFavorite, remove: removeFavorite } = useReaderFavorites(resetKey);
  const annotations = useMemo(
    () => buildAnnotations({ highlights: highlights.highlights, notes: stored.notes, favorites }),
    [highlights.highlights, stored.notes, favorites],
  );

  const serial = useRef(0);
  const bridge = useRef<AnnotationBridge>({});
  const [focus, setFocus] = useState<AnnotationFocus | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [removed, setRemoved] = useState<RemovedAnnotation | null>(null);
  useEffect(() => {
    setFocus(null);
    setEditing(null);
    setRemoved(null);
  }, [resetKey]);
  useEffect(() => {
    if (!removed) return undefined;
    const timer = setTimeout(() => setRemoved(null), UNDO_MS);
    return () => clearTimeout(timer);
  }, [removed]);

  const point = useCallback((key: string, from: AnnotationFocus["from"]) => {
    serial.current += 1;
    setFocus({ key, from, serial: serial.current });
  }, []);
  const offerUndo = useCallback((label: string, restore: RemovedAnnotation["restore"]) => {
    serial.current += 1;
    setRemoved({ label, restore, serial: serial.current });
  }, []);
  const undo = useCallback(() => {
    // 没放回来的原因写在各自的 error 里。
    void removed?.restore().catch(() => {});
    setRemoved(null);
  }, [removed]);

  const annotate = useCallback((highlight: ReaderHighlight) => {
    const key = `highlight:${highlight.id}`;
    setEditing(key);
    point(key, "page");
    openPanel(ANNOTATIONS_PANEL_ID);
  }, [openPanel, point]);

  const { create, updateBody, remove: dropNote } = stored;
  const removeNote = useCallback(async (noteId: string) => {
    const note = stored.notes.find((entry) => entry.id === noteId);
    await dropNote(noteId);
    if (note) offerUndo(highlights.highlights.some((highlight) => annotatesHighlight(note, highlight)) ? "批注" : "笔记", () => create(note.anchor, note.body, note.source));
  }, [stored.notes, highlights.highlights, dropNote, create, offerUndo]);
  const notes = useMemo<ReaderNotesState>(() => ({ ...stored, remove: removeNote }), [stored, removeNote]);

  const saveBody = useCallback(async (entry: ReaderAnnotation, body: string) => {
    const text = body.trim();
    if (text === entry.body.trim()) return;
    if (entry.note) {
      if (text) await updateBody(entry.note.id, text);
      // 单独的笔记清空了不算删（要删点删除），高亮上的批注清空就是不要批注了。
      else if (entry.highlight) await removeNote(entry.note.id);
    } else if (text && entry.highlight) {
      await create(noteAnchorOfHighlight(entry.highlight), text);
    }
  }, [create, updateBody, removeNote]);

  const { add: addHighlight, remove: dropHighlight } = highlights;
  const remove = useCallback(async (entry: ReaderAnnotation) => {
    const { highlight, note, favorite } = entry;
    if (favorite) {
      removeFavorite(favorite.id);
      offerUndo("收藏", async () => addFavorite(favorite));
      return;
    }
    if (!highlight) {
      if (note) await removeNote(note.id);
      return;
    }
    if (!await dropHighlight(highlight.id)) return;
    // 高亮上写的批注跟着删；撤销时两样都放回来。
    let droppedNote: ReaderNote | null = null;
    if (note) {
      await dropNote(note.id);
      droppedNote = note;
    }
    offerUndo("高亮", async () => {
      const { id: _id, createdAt: _createdAt, ...input } = highlight;
      await addHighlight(input);
      if (droppedNote) await create(droppedNote.anchor, droppedNote.body, droppedNote.source);
    });
  }, [removeFavorite, addFavorite, removeNote, dropHighlight, dropNote, addHighlight, create, offerUndo]);

  const canHighlight = Boolean(ports.highlights && documentId);
  const canWrite = Boolean(ports.notes && documentId);
  const value = useMemo<ReaderAnnotationsState>(
    () => ({ canHighlight, canWrite, highlights, notes, annotations, focus, point, editing, setEditing, annotate, saveBody, remove, removed, undo, bridge }),
    [canHighlight, canWrite, highlights, notes, annotations, focus, point, editing, annotate, saveBody, remove, removed, undo],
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
