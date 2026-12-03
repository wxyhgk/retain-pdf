// reader — pure：阅读页的区域和元数据（契约 reader-data.v1），任务还没有这些数据时后端回 404，这里当作空。
import * as generated from "./generated/reader-data.js";
import { encodePathParam, failWith, orOnStatus, request, type RequestOptions } from "./request.js";

// 阅读页笔记（契约 reader-notes.v1，2026-11-30）：按书列、建、改、删（删是进回收站）。用法见 docs/api/13-书库/06-阅读页笔记.md。
export { createReaderNote, deleteReaderNote, listReaderNotes, updateReaderNote } from "./generated/reader-notes.js";

// AI 回答里的出处 [[段号#句号]]（契约 reader-data.v1 的 ReaderCitationsView，2026-11-30）：refs 逗号分隔，一次最多 50 个；查不到的 found=false，不报错。
export { getReaderCitations } from "./generated/reader-data.js";

export async function fetchReaderRegions(jobId: string, apiPrefix?: string): Promise<any> {
  return orOnStatus(
    generated.getReaderRegions(apiPrefix, { job_id: jobId }, { onError: failWith("读取阅读区域失败，请稍后重试。") }),
    404,
    { items: [] },
  );
}

export async function fetchReaderMetadata(jobId: string, apiPrefix?: string): Promise<any> {
  return orOnStatus(
    generated.getReaderMetadata(apiPrefix, { job_id: jobId }, { onError: failWith("读取阅读元数据失败，请稍后重试。") }),
    404,
    null,
  );
}

// 阅读页高亮（2026-12-03 用户定存数据库；方案 docs/ops/planning/reader-redesign/20261203-选中高亮.md）。
// 后端的契约还没起 client_name，先手写；契约有了换成生成的客户端，和后端约在同一次合并里进去。
export type HighlightRect = { x: number; y: number; w: number; h: number };
export type HighlightRecord = {
  highlight_id: string;
  document_id: string;
  pane: "source" | "translated";
  page: number;
  translation_version_id: string | null;
  item_id: string | null;
  rects: HighlightRect[];
  text: string;
  color: "yellow";
  created_at: string;
};
export type CreateHighlightInput = Omit<HighlightRecord, "highlight_id" | "document_id" | "created_at">;

const highlightsPath = (documentId: string) => `documents/${encodePathParam(documentId)}/highlights`;

/** GET /documents/:document_id/highlights：这本书的高亮（按页、第一条矩形的 y 排）。 */
export function listReaderHighlights(apiPrefix: string | undefined, documentId: string, options?: RequestOptions): Promise<{ highlights: HighlightRecord[] }> {
  return request({ apiPrefix, method: "GET", path: highlightsPath(documentId), options });
}

/** POST /documents/:document_id/highlights：划一条（一本书最多 5000 条，超了 409 highlight_limit）。 */
export function createReaderHighlight(apiPrefix: string | undefined, documentId: string, body: CreateHighlightInput, options?: RequestOptions): Promise<HighlightRecord> {
  return request({ apiPrefix, method: "POST", path: highlightsPath(documentId), body, options });
}

/** DELETE /documents/:document_id/highlights/:highlight_id：删一条（进回收站）。 */
export function deleteReaderHighlight(apiPrefix: string | undefined, documentId: string, highlightId: string, options?: RequestOptions): Promise<unknown> {
  return request({ apiPrefix, method: "DELETE", path: `${highlightsPath(documentId)}/${encodePathParam(highlightId)}`, options });
}
