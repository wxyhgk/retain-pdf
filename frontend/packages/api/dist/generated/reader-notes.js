// 生成文件，不要手改。来源：contracts/reader-notes.v1.schema.json 的 endpoints。
// 重新生成：npm --prefix frontend/packages/api run generate:client
import { encodePathParam, request } from "../request.js";
/** GET /api/v1/documents/:document_id/notes */
export function listReaderNotes(apiPrefix, args, options) {
    return request({ apiPrefix, method: "GET", path: `documents/${encodePathParam(args.document_id)}/notes`, options });
}
/** POST /api/v1/documents/:document_id/notes */
export function createReaderNote(apiPrefix, args, options) {
    return request({ apiPrefix, method: "POST", path: `documents/${encodePathParam(args.document_id)}/notes`, body: args.body, options });
}
/** PATCH /api/v1/documents/:document_id/notes/:note_id */
export function updateReaderNote(apiPrefix, args, options) {
    return request({ apiPrefix, method: "PATCH", path: `documents/${encodePathParam(args.document_id)}/notes/${encodePathParam(args.note_id)}`, body: args.body, options });
}
/** DELETE /api/v1/documents/:document_id/notes/:note_id */
export function deleteReaderNote(apiPrefix, args, options) {
    return request({ apiPrefix, method: "DELETE", path: `documents/${encodePathParam(args.document_id)}/notes/${encodePathParam(args.note_id)}`, options });
}
/** GET /api/v1/documents/:document_id/notes/:note_id/versions */
export function listReaderNoteVersions(apiPrefix, args, options) {
    return request({ apiPrefix, method: "GET", path: `documents/${encodePathParam(args.document_id)}/notes/${encodePathParam(args.note_id)}/versions`, options });
}
/** GET /api/v1/documents/:document_id/notes/:note_id/versions/:version_id */
export function getReaderNoteVersion(apiPrefix, args, options) {
    return request({ apiPrefix, method: "GET", path: `documents/${encodePathParam(args.document_id)}/notes/${encodePathParam(args.note_id)}/versions/${encodePathParam(args.version_id)}`, options });
}
