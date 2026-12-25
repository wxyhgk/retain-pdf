// 生成文件，不要手改。来源：contracts/reader-highlights.v1.schema.json 的 endpoints。
// 重新生成：npm --prefix frontend/packages/api run generate:client

import type {
  CreateHighlightInput,
  HighlightDeleteResultView,
  HighlightListView,
  HighlightRecord,
  PatchHighlightInput,
} from "@retainpdf/contracts/reader-highlights";
import { encodePathParam, request, type RequestOptions } from "../request.js";

/** GET /api/v1/documents/:document_id/highlights */
export function listReaderHighlights(
  apiPrefix: string | undefined,
  args: { document_id: string },
  options?: RequestOptions,
): Promise<HighlightListView> {
  return request<HighlightListView>({ apiPrefix, method: "GET", path: `documents/${encodePathParam(args.document_id)}/highlights`, options });
}

/** POST /api/v1/documents/:document_id/highlights */
export function createReaderHighlight(
  apiPrefix: string | undefined,
  args: { document_id: string; body: CreateHighlightInput },
  options?: RequestOptions,
): Promise<HighlightRecord> {
  return request<HighlightRecord>({ apiPrefix, method: "POST", path: `documents/${encodePathParam(args.document_id)}/highlights`, body: args.body, options });
}

/** PATCH /api/v1/documents/:document_id/highlights/:highlight_id */
export function updateReaderHighlight(
  apiPrefix: string | undefined,
  args: { document_id: string; highlight_id: string; body: PatchHighlightInput },
  options?: RequestOptions,
): Promise<HighlightRecord> {
  return request<HighlightRecord>({ apiPrefix, method: "PATCH", path: `documents/${encodePathParam(args.document_id)}/highlights/${encodePathParam(args.highlight_id)}`, body: args.body, options });
}

/** DELETE /api/v1/documents/:document_id/highlights/:highlight_id */
export function deleteReaderHighlight(
  apiPrefix: string | undefined,
  args: { document_id: string; highlight_id: string },
  options?: RequestOptions,
): Promise<HighlightDeleteResultView> {
  return request<HighlightDeleteResultView>({ apiPrefix, method: "DELETE", path: `documents/${encodePathParam(args.document_id)}/highlights/${encodePathParam(args.highlight_id)}`, options });
}
