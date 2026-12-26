// reader — pure：阅读页的区域和元数据（契约 reader-data.v1），任务还没有这些数据时后端回 404，这里当作空。
import * as generated from "./generated/reader-data.js";
import { failWith, orOnStatus } from "./request.js";

// 阅读页笔记（契约 reader-notes.v1，2026-11-30）：按书列、建、改、删（删是进回收站）。用法见 docs/api/13-书库/06-阅读页笔记.md。
export { createReaderNote, deleteReaderNote, getReaderNoteVersion, listReaderNotes, listReaderNoteVersions, updateReaderNote } from "./generated/reader-notes.js";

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

// 阅读页选中高亮（契约 reader-highlights.v1，2026-12-03）：按书列、划、标重点、删（删是进回收站）；一本书最多 5000 条（409 highlight_limit）。
export { createReaderHighlight, deleteReaderHighlight, listReaderHighlights, updateReaderHighlight } from "./generated/reader-highlights.js";
