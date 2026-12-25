// 生成文件，不要手改。来源：contracts/study-words.v1.schema.json 的 endpoints。
// 重新生成：npm --prefix frontend/packages/api run generate:client
import { encodePathParam, request } from "../request.js";
/** POST /api/v1/documents/:document_id/study-words/events */
export function recordStudyWords(apiPrefix, args, options) {
    return request({ apiPrefix, method: "POST", path: `documents/${encodePathParam(args.document_id)}/study-words/events`, body: args.body, options });
}
