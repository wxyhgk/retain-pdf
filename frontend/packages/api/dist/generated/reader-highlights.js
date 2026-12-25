// 生成文件，不要手改。来源：contracts/reader-highlights.v1.schema.json 的 endpoints。
// 重新生成：npm --prefix frontend/packages/api run generate:client
import { encodePathParam, request } from "../request.js";
/** GET /api/v1/documents/:document_id/highlights */
export function listReaderHighlights(apiPrefix, args, options) {
    return request({ apiPrefix, method: "GET", path: `documents/${encodePathParam(args.document_id)}/highlights`, options });
}
/** POST /api/v1/documents/:document_id/highlights */
export function createReaderHighlight(apiPrefix, args, options) {
    return request({ apiPrefix, method: "POST", path: `documents/${encodePathParam(args.document_id)}/highlights`, body: args.body, options });
}
/** PATCH /api/v1/documents/:document_id/highlights/:highlight_id */
export function updateReaderHighlight(apiPrefix, args, options) {
    return request({ apiPrefix, method: "PATCH", path: `documents/${encodePathParam(args.document_id)}/highlights/${encodePathParam(args.highlight_id)}`, body: args.body, options });
}
/** DELETE /api/v1/documents/:document_id/highlights/:highlight_id */
export function deleteReaderHighlight(apiPrefix, args, options) {
    return request({ apiPrefix, method: "DELETE", path: `documents/${encodePathParam(args.document_id)}/highlights/${encodePathParam(args.highlight_id)}`, options });
}
