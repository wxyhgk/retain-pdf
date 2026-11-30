// 回答里的出处接后端（2026-11-30，GET /jobs/:job_id/reader/citations，契约 reader-data.v1）：refs 逗号分隔、一次最多 50 个，
// 后端字段换成阅读页的 ReaderCitation。提问窗那边已经攒批、去重，这里只照 50 个一批切开以防万一。
import { getReaderCitations } from "@retainpdf/api/reader";
import type { ReaderCitation as ReaderCitationRecord } from "@retainpdf/contracts/reader-data";
import type { ReaderCitation } from "@retainpdf/reader/contracts";

import { API_PREFIX } from "@/platform/config/api-constants.js";

const BATCH = 50;

export function fromCitationRecord(record: ReaderCitationRecord): ReaderCitation {
  return {
    ref: record.ref,
    found: record.found,
    itemId: record.item_id,
    sentences: record.sentences,
    sentenceCount: record.sentence_count,
    page: record.page,
    blockBox: record.block_bbox,
    sentenceBoxes: record.sentence_boxes,
    boxPrecision: record.box_precision,
    sourceText: record.source_text,
    sourceRange: record.source_range,
    translatedText: record.translated_text,
    translatedRange: record.translated_range ?? null,
    translatedPage: record.translated_page,
  };
}

export async function readerCitations(jobId: string, refs: readonly string[]): Promise<ReaderCitation[]> {
  const out: ReaderCitation[] = [];
  for (let at = 0; at < refs.length; at += BATCH) {
    const view = await getReaderCitations(API_PREFIX, { job_id: jobId, query: { refs: refs.slice(at, at + BATCH).join(",") } });
    out.push(...(view.citations || []).map(fromCitationRecord));
  }
  return out;
}
