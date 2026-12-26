// 阅读页笔记接后端（契约 reader-notes.v1，2026-11-30）：按书列、建、改、删（删是进回收站）。
// 笔记满了（409 note_limit）、译文版本不是这本书的（400）给一句中文，别的用后端回的话。
import { createReaderNote, deleteReaderNote, getReaderNoteVersion, listReaderNotes, listReaderNoteVersions, updateReaderNote } from "@retainpdf/api/reader";
import type { ReaderNotesPort } from "@retainpdf/reader/contracts";

import { API_PREFIX } from "@/platform/config/api-constants.js";
import { createNoteBody, fromNoteRecord, fromNoteVersion, patchNoteBody } from "./reader-notes-record.js";

function reasonOf(payload: any): string {
  return String(payload?.error?.details?.reason ?? payload?.details?.reason ?? "");
}

/** 笔记请求失败时给用户看的话（写在笔记卡片底下、存好浮的那一句里）。 */
export function noteFailure(status: number, payload: any): Error {
  const reason = reasonOf(payload);
  const message = reason === "note_limit"
    ? "这本书的笔记满 2000 条了，删掉一些再存"
    : reason === "translation_version_not_in_document"
      ? "钉的那版译文不是这本书的，换到原文上再存"
      : reason === "note_changed"
        ? "这条笔记别处正在改，过一会儿再存"
      : status === 404
        ? "这条笔记不在了（可能在别处删了），刷新一下"
        : status === 400 && /unknown field `important`/.test(JSON.stringify(payload ?? ""))
          ? "后端版本太旧，还标不了重点，更新或重启一下后端"
        : `${(typeof payload?.message === "string" && payload.message) || (typeof payload?.error?.message === "string" && payload.error.message) || "笔记没存成，请稍后重试"}(${status})`;
  // 改之前别处已经改过：带上现在的那条，合好再存（packages/reader 的 use-reader-notes）。
  const current = reason === "note_changed" ? payload?.error?.details?.note ?? payload?.details?.note : null;
  return Object.assign(new Error(message), { status, ...(current ? { current: fromNoteRecord(current) } : {}) });
}

const options = { onError: noteFailure };

export const readerNotesPort: ReaderNotesPort = {
  list: async (documentId) => ((await listReaderNotes(API_PREFIX, { document_id: documentId }, options)).notes || []).map(fromNoteRecord),
  create: async ({ documentId, anchor, body, source, important }) =>
    fromNoteRecord(await createReaderNote(API_PREFIX, { document_id: documentId, body: createNoteBody({ anchor, body, source, important }) }, options)),
  update: async (documentId, noteId, patch) =>
    fromNoteRecord(await updateReaderNote(API_PREFIX, { document_id: documentId, note_id: noteId, body: patchNoteBody(patch) }, options)),
  remove: async (documentId, noteId) => {
    await deleteReaderNote(API_PREFIX, { document_id: documentId, note_id: noteId }, options);
  },
  versions: async (documentId, noteId) => (await listReaderNoteVersions(API_PREFIX, { document_id: documentId, note_id: noteId }, options)).versions.map(fromNoteVersion),
  version: async (documentId, noteId, versionId) => (await getReaderNoteVersion(API_PREFIX, { document_id: documentId, note_id: noteId, version_id: versionId }, options)).body,
};
