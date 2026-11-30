// 阅读页笔记的状态（2026-11-29 用户定存库）：这本书的笔记列表（按页、页内高低排）、开着哪一张卡片（看 / 改）、
// 右键「在这里记一笔」还没存的那张（draft）。存取都经宿主的 ReaderNotesPort；没有端口就什么都没有。
import { useCallback, useEffect, useRef, useState } from "react";

import type { ReaderNote, ReaderNoteAnchor, ReaderNotesPort } from "../../contracts/ask.js";

/** 还没存的那张（右键记一笔）的编号。 */
export const DRAFT_NOTE_ID = "draft";

export type OpenNote = { id: string; editing: boolean };

/** 按页、页内高低排；同一处按建的先后。 */
export function sortNotes(notes: readonly ReaderNote[]): ReaderNote[] {
  return [...notes].sort((a, b) => a.anchor.page - b.anchor.page
    || (a.anchor.point?.y ?? 0) - (b.anchor.point?.y ?? 0)
    || a.createdAt.localeCompare(b.createdAt));
}

/** 列表、悬停里用的标题：正文第一行有字的（去掉 Markdown 的井号、星号这些），太长截短。 */
export function noteTitle(body: string, max = 40): string {
  const line = body.split("\n").map((entry) => entry.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）";
  const chars = [...line];
  return chars.length > max ? `${chars.slice(0, max).join("")}…` : line;
}

export function useReaderNotes({ port, documentId, resetKey }: { port: ReaderNotesPort | null; documentId: string; resetKey: string }) {
  const [notes, setNotes] = useState<ReaderNote[]>([]);
  const [open, setOpen] = useState<OpenNote | null>(null);
  const [draft, setDraft] = useState<ReaderNoteAnchor | null>(null);
  const [error, setError] = useState("");
  const book = useRef(documentId);
  book.current = documentId;

  useEffect(() => {
    setNotes([]);
    setOpen(null);
    setDraft(null);
    setError("");
    if (!port || !documentId) return;
    let alive = true;
    port.list(documentId).then(
      (list) => { if (alive) setNotes(sortNotes(list)); },
      (failure) => { if (alive) setError(failure instanceof Error ? failure.message : String(failure)); },
    );
    return () => { alive = false; };
  }, [port, documentId, resetKey]);

  const fail = (failure: unknown) => {
    setError(failure instanceof Error ? failure.message : String(failure));
    throw failure;
  };

  /** 存一条新的（回答「存成笔记」、右键记一笔存的时候）；返回存好的。 */
  const create = useCallback(async (anchor: ReaderNoteAnchor, body: string, source?: ReaderNote["source"]) => {
    if (!port) throw new Error("这里存不了笔记");
    setError("");
    const note = await port.create({ documentId: book.current, anchor, body, ...(source ? { source } : {}) }).catch(fail);
    setNotes((current) => sortNotes([...current.filter((entry) => entry.id !== note.id), note]));
    return note;
  }, [port]);

  const save = useCallback(async (noteId: string, body: string) => {
    if (!port) return;
    if (noteId === DRAFT_NOTE_ID) {
      if (!draft) return;
      const note = await create(draft, body);
      setDraft(null);
      setOpen({ id: note.id, editing: false });
      return;
    }
    setError("");
    const note = await port.update(book.current, noteId, { body }).catch(fail);
    setNotes((current) => sortNotes(current.map((entry) => (entry.id === note.id ? note : entry))));
    setOpen({ id: note.id, editing: false });
  }, [port, draft, create]);

  const remove = useCallback(async (noteId: string) => {
    if (noteId === DRAFT_NOTE_ID) {
      setDraft(null);
      setOpen(null);
      return;
    }
    if (!port) return;
    setError("");
    await port.remove(book.current, noteId).catch(fail);
    setNotes((current) => current.filter((entry) => entry.id !== noteId));
    setOpen((current) => (current?.id === noteId ? null : current));
  }, [port]);

  /** 右键「在这里记一笔」：先放一张没存的，开着改。 */
  const startDraft = useCallback((anchor: ReaderNoteAnchor) => {
    setDraft(anchor);
    setOpen({ id: DRAFT_NOTE_ID, editing: true });
  }, []);

  const close = useCallback(() => {
    setOpen(null);
    setDraft(null);
  }, []);

  return { enabled: Boolean(port), notes, open, setOpen, draft, error, setError, create, save, remove, startDraft, close };
}

export type ReaderNotesState = ReturnType<typeof useReaderNotes>;
