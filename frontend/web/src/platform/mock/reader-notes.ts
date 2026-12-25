// 演示模式的阅读页笔记：存在内存里（刷新就没了），照后端的规矩（2026-11-29 后端 feat/notes-store 定的）：
// 按页、页内高低、建的先后排；正文不能空、最多 2 万字。
import type { ReaderNote, ReaderNotesPort } from "@retainpdf/reader/contracts";

const notes: ReaderNote[] = [];
let seq = 0;

function now(): string {
  return new Date().toISOString().replace(/\.\d+Z$/, "Z");
}

function checkBody(body: string): string {
  const text = body.trim();
  if (!text) throw new Error("笔记正文不能空");
  if ([...text].length > 20000) throw new Error("笔记最多 2 万字");
  return text;
}

export const mockReaderNotes: ReaderNotesPort = {
  list: async (documentId) => notes.filter((note) => note.documentId === documentId).map((note) => ({ ...note })),
  create: async ({ documentId, anchor, body, source, important }) => {
    seq += 1;
    const at = now();
    const note: ReaderNote = { id: `note-${seq}`, documentId, anchor: { ...anchor }, body: checkBody(body), important: important ?? false, source: source ?? null, createdAt: at, updatedAt: at };
    notes.push(note);
    return { ...note };
  },
  update: async (documentId, noteId, patch) => {
    const note = notes.find((entry) => entry.id === noteId && entry.documentId === documentId);
    if (!note) throw new Error("没有这条笔记");
    if (patch.body !== undefined) note.body = checkBody(patch.body);
    if (patch.important !== undefined) note.important = patch.important;
    if (patch.anchor) note.anchor = { ...patch.anchor };
    note.updatedAt = now();
    return { ...note };
  },
  remove: async (documentId, noteId) => {
    const at = notes.findIndex((entry) => entry.id === noteId && entry.documentId === documentId);
    if (at < 0) throw new Error("没有这条笔记");
    notes.splice(at, 1);
  },
};
