// 生成文件，不要手改。来源：contracts/reader-notes.v1.schema.json 的 endpoints。
// 重新生成：npm --prefix frontend/packages/api run generate:client

import type {
  CreateNoteInput,
  NoteDeleteResultView,
  NoteListView,
  NoteRecord,
  NoteVersionListView,
  NoteVersionRecord,
  PatchNoteInput,
} from "@retainpdf/contracts/reader-notes";
import { encodePathParam, request, type RequestOptions } from "../request.js";

/** GET /api/v1/documents/:document_id/notes */
export function listReaderNotes(
  apiPrefix: string | undefined,
  args: { document_id: string },
  options?: RequestOptions,
): Promise<NoteListView> {
  return request<NoteListView>({ apiPrefix, method: "GET", path: `documents/${encodePathParam(args.document_id)}/notes`, options });
}

/** POST /api/v1/documents/:document_id/notes */
export function createReaderNote(
  apiPrefix: string | undefined,
  args: { document_id: string; body: CreateNoteInput },
  options?: RequestOptions,
): Promise<NoteRecord> {
  return request<NoteRecord>({ apiPrefix, method: "POST", path: `documents/${encodePathParam(args.document_id)}/notes`, body: args.body, options });
}

/** PATCH /api/v1/documents/:document_id/notes/:note_id */
export function updateReaderNote(
  apiPrefix: string | undefined,
  args: { document_id: string; note_id: string; body: PatchNoteInput },
  options?: RequestOptions,
): Promise<NoteRecord> {
  return request<NoteRecord>({ apiPrefix, method: "PATCH", path: `documents/${encodePathParam(args.document_id)}/notes/${encodePathParam(args.note_id)}`, body: args.body, options });
}

/** DELETE /api/v1/documents/:document_id/notes/:note_id */
export function deleteReaderNote(
  apiPrefix: string | undefined,
  args: { document_id: string; note_id: string },
  options?: RequestOptions,
): Promise<NoteDeleteResultView> {
  return request<NoteDeleteResultView>({ apiPrefix, method: "DELETE", path: `documents/${encodePathParam(args.document_id)}/notes/${encodePathParam(args.note_id)}`, options });
}

/** GET /api/v1/documents/:document_id/notes/:note_id/versions */
export function listReaderNoteVersions(
  apiPrefix: string | undefined,
  args: { document_id: string; note_id: string },
  options?: RequestOptions,
): Promise<NoteVersionListView> {
  return request<NoteVersionListView>({ apiPrefix, method: "GET", path: `documents/${encodePathParam(args.document_id)}/notes/${encodePathParam(args.note_id)}/versions`, options });
}

/** GET /api/v1/documents/:document_id/notes/:note_id/versions/:version_id */
export function getReaderNoteVersion(
  apiPrefix: string | undefined,
  args: { document_id: string; note_id: string; version_id: string },
  options?: RequestOptions,
): Promise<NoteVersionRecord> {
  return request<NoteVersionRecord>({ apiPrefix, method: "GET", path: `documents/${encodePathParam(args.document_id)}/notes/${encodePathParam(args.note_id)}/versions/${encodePathParam(args.version_id)}`, options });
}
