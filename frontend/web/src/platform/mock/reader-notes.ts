// 演示模式的阅读页笔记：存在内存里（刷新就没了），照后端的规矩（2026-11-29 后端 feat/notes-store 定的）：
// 按页、页内高低、建的先后排；正文不能空、最多 2 万字。
import type { ReaderNote, ReaderNotesPort, ReaderNoteVersion } from "@retainpdf/reader/contracts";

const notes: ReaderNote[] = [];
/** 换下来的正文，新的在前；后端 10 分钟内只留一份，这里每次都留，好看出样子。 */
const replaced = new Map<string, (ReaderNoteVersion & { body: string })[]>();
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
    const note: ReaderNote = { id: `note-${seq}`, documentId, anchor: { ...anchor }, body: checkBody(body), important: important ?? false, source: source ?? null, createdAt: at, updatedAt: at, revision: `r${seq}-0` };
    notes.push(note);
    return { ...note };
  },
  update: async (documentId, noteId, patch) => {
    const note = notes.find((entry) => entry.id === noteId && entry.documentId === documentId);
    if (!note) throw new Error("没有这条笔记");
    if (patch.body !== undefined) {
      const body = checkBody(patch.body);
      if (body !== note.body) {
        if (patch.expectedRevision && patch.expectedRevision !== note.revision) throw Object.assign(new Error("别处改过"), { status: 409, current: { ...note } });
        seq += 1;
        const old = { id: `version-${seq}`, replacedAt: now(), chars: [...note.body].length, preview: [...note.body].slice(0, 120).join(""), body: note.body };
        replaced.set(noteId, [old, ...(replaced.get(noteId) ?? [])].slice(0, 50));
        note.body = body;
        note.revision = `r${seq}`;
      }
    }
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
  versions: async (_documentId, noteId) => (replaced.get(noteId) ?? []).map(({ body: _body, ...version }) => version),
  version: async (_documentId, noteId, versionId) => {
    const found = replaced.get(noteId)?.find(({ id }) => id === versionId);
    if (!found) throw new Error("没有这一份");
    return found.body;
  },
};
