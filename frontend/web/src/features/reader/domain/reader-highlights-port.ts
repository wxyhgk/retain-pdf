// 阅读页高亮接后端（2026-12-03，用户定存数据库）：按书列、划、标重点、删，请求是契约 reader-highlights.v1 生成的（@retainpdf/api/reader）。
// 满了（409 highlight_limit）、译文版本不是这本书的（400）、三种 404（旧后端没这个地址、书不在、高亮没了）各给一句中文，别的用后端回的话。
import { createReaderHighlight, deleteReaderHighlight, listReaderHighlights, updateReaderHighlight } from "@retainpdf/api/reader";
import type { HighlightRecord } from "@retainpdf/contracts/reader-highlights";
import type { ReaderHighlight, ReaderHighlightsPort } from "@retainpdf/reader/contracts";

import { API_PREFIX } from "@/platform/config/api-constants.js";
import { isMockMode } from "@/platform/config/runtime.js";
import { mockReaderHighlights } from "@/platform/mock/reader-highlights.js";

function reasonOf(payload: any): string {
  return String(payload?.error?.details?.reason ?? payload?.details?.reason ?? "");
}

function backendMessage(payload: any): string {
  return (typeof payload?.message === "string" && payload.message) || (typeof payload?.error?.message === "string" && payload.error.message) || "";
}

/** 404 是哪一种：后端没有这个地址（旧后端，「route not found」）、书不在书库（「document not found」）、这条高亮没了。 */
export function missingKind(payload: any): "route" | "document" | "highlight" {
  const message = backendMessage(payload);
  if (/route not found/i.test(message)) return "route";
  if (/^document not found/i.test(message)) return "document";
  return "highlight";
}

const MISSING_MESSAGE = {
  route: "后端版本太旧，还没有高亮功能，更新或重启一下后端",
  document: "这本书不在书库里，高亮存不了",
  highlight: "这条高亮不在了（可能在别处删了），刷新一下",
} as const;

/** 高亮请求失败时给用户看的话（书页底下浮几秒）。 */
export function highlightFailure(status: number, payload: any): Error {
  const reason = reasonOf(payload);
  const missing = status === 404 ? missingKind(payload) : null;
  const message = reason === "highlight_limit"
    ? "这本书的高亮满 5000 条了，删掉一些再划"
    : reason === "translation_version_not_in_document"
      ? "这版译文不是这本书的，换到原文上再划"
      : missing
        ? MISSING_MESSAGE[missing]
        : status === 405
          ? "后端版本太旧，还标不了重点，更新或重启一下后端"
        : `${backendMessage(payload) || "高亮没存成，请稍后重试"}(${status})`;
  return Object.assign(new Error(message), { status, missing });
}

export function fromHighlightRecord(record: HighlightRecord): ReaderHighlight {
  return {
    id: record.highlight_id,
    page: record.page,
    pane: record.pane === "translated" ? "translated" : "source",
    versionId: record.translation_version_id ?? null,
    itemId: record.item_id ?? null,
    rects: (record.rects || []).map(({ x, y, w, h }) => ({ x, y, w, h })),
    text: record.text || "",
    color: "yellow",
    important: record.important === true,
    createdAt: record.created_at || "",
  };
}

const options = { onError: highlightFailure };

export const readerHighlightsPort: ReaderHighlightsPort = {
  list: async (documentId) => ((await listReaderHighlights(API_PREFIX, { document_id: documentId }, options)).highlights || []).map(fromHighlightRecord),
  create: async (documentId, input) => fromHighlightRecord(await createReaderHighlight(API_PREFIX, {
    document_id: documentId,
    body: {
      pane: input.pane,
      page: input.page,
      translation_version_id: input.versionId,
      item_id: input.itemId,
      rects: input.rects,
      text: input.text,
      color: input.color,
      // 只在标了的时候带：旧后端不认这个字段，照旧能划。
      ...(input.important ? { important: true } : {}),
    },
  }, options)),
  update: async (documentId, highlightId, { important }) =>
    fromHighlightRecord(await updateReaderHighlight(API_PREFIX, { document_id: documentId, highlight_id: highlightId, body: { important } }, options)),
  remove: async (documentId, highlightId) => {
    await deleteReaderHighlight(API_PREFIX, { document_id: documentId, highlight_id: highlightId }, options);
  },
};

/** 交给阅读页的那个：演示模式用内存里的（platform/mock/reader-highlights），平时接后端。 */
export function hostReaderHighlightsPort(): ReaderHighlightsPort {
  return isMockMode() ? mockReaderHighlights : readerHighlightsPort;
}
