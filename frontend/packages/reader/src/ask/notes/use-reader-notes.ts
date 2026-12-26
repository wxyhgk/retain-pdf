// 阅读页笔记的状态（2026-11-29 用户定存库）：这本书的笔记列表（按页、页内高低排）、开着哪一张卡片（看 / 改）、
// 右键「在这里记一笔」还没存的那张（draft）。存取都经宿主的 ReaderNotesPort；没有端口就什么都没有。
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { mergeNotes, type NoteMix } from "@retainpdf/notes";

import type { ReaderNote, ReaderNoteAnchor, ReaderNoteChangedError, ReaderNotesPort, ReaderNoteVersion } from "../../contracts/ask.js";
import type { ReaderLoadState } from "../../hooks/use-reader-highlights.js";

/** 还没存的那张（右键记一笔）的编号。 */
export const DRAFT_NOTE_ID = "draft";

/** 旧正文和「别处也改过」：笔记面板、页边、浮卡都用这一份。 */
export type NoteHistory = {
  /** 刚才存的时候和别处的合过：joined 改的不是同一处，both 同一处两份都留着。下次改完就没了。 */
  mixed: Readonly<Record<string, NoteMix>>;
  versions: ((note: ReaderNote) => Promise<ReaderNoteVersion[]>) | null;
  version: (note: ReaderNote, versionId: string) => Promise<string>;
  restore: (note: ReaderNote, body: string) => Promise<unknown>;
};

const same = (a: string, b: string) => a.trim() === b.trim();

/** 合正文的那块代码没下成：别处的在上，自己的接在后面，不丢字。 */
const mergeOr = (base: string, mine: string, theirs: string) => mergeNotes(base, mine, theirs).catch(() => ({ body: `${theirs.trim()}\n\n${mine.trim()}`, mix: "both" as const }));

export type OpenNote = { id: string; editing: boolean };

/** 按页、页内高低排；同一处按建的先后。 */
export function sortNotes(notes: readonly ReaderNote[]): ReaderNote[] {
  return [...notes].sort((a, b) => a.anchor.page - b.anchor.page
    || (a.anchor.point?.y ?? 0) - (b.anchor.point?.y ?? 0)
    || a.createdAt.localeCompare(b.createdAt));
}

/** 一行 Markdown 里给人看的字：去掉井号、星号、待办的框、提示块的记号、出处和空行的 `<br />`。 */
const plainLine = (line: string) => line
  .replace(/^[#>*\-\s]+/, "")
  .replace(/^\[[ xX]\]\s+/, "")
  .replace(/^\[!\w+\]\s*/, "")
  .replace(/\[\[[^\]]*\]\]|<br\s*\/?>/g, "")
  .replace(/[*_`$]/g, "")
  .trim();

/** 列表、悬停里用的标题：正文第一行有字的，太长截短。 */
export function noteTitle(body: string, max = 40): string {
  const line = body.split("\n").map(plainLine).find(Boolean) || "（空笔记）";
  const chars = [...line];
  return chars.length > max ? `${chars.slice(0, max).join("")}…` : line;
}

export function useReaderNotes({ port, documentId, resetKey }: { port: ReaderNotesPort | null; documentId: string; resetKey: string }) {
  const [notes, setNotes] = useState<ReaderNote[]>([]);
  const [open, setOpen] = useState<OpenNote | null>(null);
  const [draft, setDraft] = useState<ReaderNoteAnchor | null>(null);
  const [error, setError] = useState("");
  const [load, setLoad] = useState<ReaderLoadState>({ status: "loading", message: "" });
  const [attempt, setAttempt] = useState(0);
  const [mixed, setMixed] = useState<Record<string, NoteMix>>({});
  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  /** 正开着的那本书。存、改、删都认发起时的那本：换书的当口才存上的（关面板时收尾存的批注）不能记到新书上。 */
  const book = useRef(documentId);
  book.current = documentId;
  const latest = useRef(notes);
  latest.current = notes;

  useEffect(() => {
    setNotes([]);
    setOpen(null);
    setDraft(null);
    setError("");
    setMixed({});
    setLoad({ status: port && documentId ? "loading" : "ready", message: "" });
    if (!port || !documentId) return;
    let alive = true;
    port.list(documentId).then(
      (list) => {
        if (!alive) return;
        setNotes(sortNotes(list));
        setLoad({ status: "ready", message: "" });
      },
      (failure) => {
        if (!alive) return;
        const message = failure instanceof Error ? failure.message : String(failure);
        setError(message);
        setLoad({ status: "failed", message });
      },
    );
    return () => { alive = false; };
  }, [port, documentId, resetKey, attempt]);

  const fail = (failure: unknown): never => {
    setError(failure instanceof Error ? failure.message : String(failure));
    throw failure;
  };

  /** 存一条新的（回答「存成笔记」、右键记一笔存的时候）；返回存好的。 */
  const create = useCallback(async (anchor: ReaderNoteAnchor, body: string, source?: ReaderNote["source"], important = false) => {
    if (!port) throw new Error("这里存不了笔记");
    setError("");
    const note = await port.create({ documentId, anchor, body, ...(source ? { source } : {}), ...(important ? { important } : {}) }).catch(fail);
    if (book.current === documentId) setNotes((current) => sortNotes([...current.filter((entry) => entry.id !== note.id), note]));
    return note;
  }, [port, documentId]);

  /** 改正文，不动开着哪张卡片（笔记面板里就地改）。base 是动笔时的正文：这中间别处改过，就把两边的合在一起再存，返回存成的那条。 */
  const updateBody = useCallback(async (note: ReaderNote, body: string, base = note.body): Promise<ReaderNote | null> => {
    if (!port) return null;
    setError("");
    let current = (book.current === documentId && latest.current.find((entry) => entry.id === note.id)) || note;
    for (let left = 3; ; left -= 1) {
      const elsewhere = !same(current.body, base) && !same(current.body, body);
      const { body: text, mix } = elsewhere ? await mergeOr(base, body, current.body) : { body, mix: null };
      try {
        const saved = same(text, current.body) ? current : await port.update(documentId, note.id, { body: text, ...(current.revision ? { expectedRevision: current.revision } : {}) });
        if (book.current === documentId) {
          latest.current = sortNotes(latest.current.map((entry) => (entry.id === saved.id ? saved : entry)));
          setNotes(latest.current);
          setMixed(({ [saved.id]: _last, ...rest }) => (mix ? { ...rest, [saved.id]: mix } : rest));
        }
        return saved;
      } catch (failure) {
        const changed = (failure as Partial<ReaderNoteChangedError>).current;
        if (!changed || !left) return fail(failure);
        current = changed;
      }
    }
  }, [port, documentId]);

  const save = useCallback(async (noteId: string, body: string) => {
    if (!port) return;
    if (noteId === DRAFT_NOTE_ID) {
      if (!draft) return;
      const note = await create(draft, body);
      setDraft(null);
      setOpen({ id: note.id, editing: false });
      return;
    }
    const note = latest.current.find((entry) => entry.id === noteId);
    if (note) await updateBody(note, body);
    setOpen({ id: noteId, editing: false });
  }, [port, draft, create, updateBody]);

  const remove = useCallback(async (noteId: string) => {
    if (noteId === DRAFT_NOTE_ID) {
      setDraft(null);
      setOpen(null);
      return;
    }
    if (!port) return;
    setError("");
    await port.remove(documentId, noteId).catch(fail);
    setNotes((current) => current.filter((entry) => entry.id !== noteId));
    setOpen((current) => (current?.id === noteId ? null : current));
  }, [port, documentId]);

  /** 挪到别处（「书本」上拖便签）：先挪，没存成再放回去。 */
  const move = useCallback(async (noteId: string, anchor: ReaderNoteAnchor) => {
    const before = latest.current.find((entry) => entry.id === noteId);
    if (!port || !before) return;
    const put = (anchor: ReaderNoteAnchor) => setNotes((current) => sortNotes(current.map((entry) => (entry.id === noteId ? { ...entry, anchor } : entry))));
    setError("");
    put(anchor);
    try {
      await port.update(documentId, noteId, { anchor });
    } catch (failure) {
      if (book.current !== documentId) return;
      put(before.anchor);
      setError(`便签没挪成：${failure instanceof Error ? failure.message : String(failure)}`);
    }
  }, [port, documentId]);

  /** 标成重点、取消重点：先改界面，没存成退回去，原因抛出去。 */
  const setImportant = useCallback(async (noteId: string, important: boolean) => {
    if (!port) return;
    const put = (value: boolean) => setNotes((current) => current.map((entry) => (entry.id === noteId ? { ...entry, important: value } : entry)));
    put(important);
    try {
      await port.update(documentId, noteId, { important });
    } catch (failure) {
      put(!important);
      throw failure;
    }
  }, [port, documentId]);

  /** 右键「在这里记一笔」：先放一张没存的，开着改。 */
  const startDraft = useCallback((anchor: ReaderNoteAnchor) => {
    setDraft(anchor);
    setOpen({ id: DRAFT_NOTE_ID, editing: true });
  }, []);

  const history = useMemo<NoteHistory>(() => {
    const { versions, version } = port ?? {};
    return {
      mixed,
      versions: versions && version ? (note) => versions(note.documentId, note.id) : null,
      version: async (note, versionId) => (version ? version(note.documentId, note.id, versionId) : ""),
      restore: (note, body) => updateBody(note, body),
    };
  }, [port, mixed, updateBody]);

  const close = useCallback(() => {
    setOpen(null);
    setDraft(null);
  }, []);

  return useMemo(
    () => ({ enabled: Boolean(port), notes, open, setOpen, draft, error, setError, load, reload, create, save, updateBody, move, setImportant, remove, /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */ drop: remove, startDraft, close, history }),
    [port, notes, open, draft, error, load, reload, create, save, updateBody, move, setImportant, remove, startDraft, close, history],
  );
}

export type ReaderNotesState = ReturnType<typeof useReaderNotes>;
