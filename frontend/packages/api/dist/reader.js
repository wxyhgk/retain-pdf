// reader — pure：阅读页的区域和元数据（契约 reader-data.v1），任务还没有这些数据时后端回 404，这里当作空。
import * as generated from "./generated/reader-data.js";
import { encodePathParam, failWith, orOnStatus, request } from "./request.js";
// 阅读页笔记（契约 reader-notes.v1，2026-11-30）：按书列、建、改、删（删是进回收站）。用法见 docs/api/13-书库/06-阅读页笔记.md。
export { createReaderNote, deleteReaderNote, listReaderNotes, updateReaderNote } from "./generated/reader-notes.js";
// AI 回答里的出处 [[段号#句号]]（契约 reader-data.v1 的 ReaderCitationsView，2026-11-30）：refs 逗号分隔，一次最多 50 个；查不到的 found=false，不报错。
export { getReaderCitations } from "./generated/reader-data.js";
export async function fetchReaderRegions(jobId, apiPrefix) {
    return orOnStatus(generated.getReaderRegions(apiPrefix, { job_id: jobId }, { onError: failWith("读取阅读区域失败，请稍后重试。") }), 404, { items: [] });
}
export async function fetchReaderMetadata(jobId, apiPrefix) {
    return orOnStatus(generated.getReaderMetadata(apiPrefix, { job_id: jobId }, { onError: failWith("读取阅读元数据失败，请稍后重试。") }), 404, null);
}
const highlightsPath = (documentId) => `documents/${encodePathParam(documentId)}/highlights`;
/** GET /documents/:document_id/highlights：这本书的高亮（按页、第一条矩形的 y 排）。 */
export function listReaderHighlights(apiPrefix, documentId, options) {
    return request({ apiPrefix, method: "GET", path: highlightsPath(documentId), options });
}
/** POST /documents/:document_id/highlights：划一条（一本书最多 5000 条，超了 409 highlight_limit）。 */
export function createReaderHighlight(apiPrefix, documentId, body, options) {
    return request({ apiPrefix, method: "POST", path: highlightsPath(documentId), body, options });
}
/** DELETE /documents/:document_id/highlights/:highlight_id：删一条（进回收站）。 */
export function deleteReaderHighlight(apiPrefix, documentId, highlightId, options) {
    return request({ apiPrefix, method: "DELETE", path: `${highlightsPath(documentId)}/${encodePathParam(highlightId)}`, options });
}
