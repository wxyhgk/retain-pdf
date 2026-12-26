// 生成文件，不要手改。来源：contracts/ask-sessions.v1.schema.json 的 endpoints。
// 重新生成：npm --prefix frontend/packages/api run generate:client
import { encodePathParam, request } from "../request.js";
/** POST /api/v1/ai/ask-sessions */
export function openAskSession(apiPrefix, args, options) {
    return request({ apiPrefix, method: "POST", path: `ai/ask-sessions`, body: args.body, options });
}
/** GET /api/v1/ai/ask-sessions */
export function listAskSessions(apiPrefix, _args = {}, options) {
    return request({ apiPrefix, method: "GET", path: `ai/ask-sessions`, options });
}
/** GET /api/v1/ai/ask-sessions/:session_id */
export function getAskSession(apiPrefix, args, options) {
    return request({ apiPrefix, method: "GET", path: `ai/ask-sessions/${encodePathParam(args.session_id)}`, options });
}
/** POST /api/v1/ai/ask-sessions/:session_id/prompts */
export function promptAskSession(apiPrefix, args, options) {
    return request({ apiPrefix, method: "POST", path: `ai/ask-sessions/${encodePathParam(args.session_id)}/prompts`, body: args.body, options });
}
/** DELETE /api/v1/ai/ask-sessions/:session_id/prompts/:prompt_id */
export function withdrawAskPrompt(apiPrefix, args, options) {
    return request({ apiPrefix, method: "DELETE", path: `ai/ask-sessions/${encodePathParam(args.session_id)}/prompts/${encodePathParam(args.prompt_id)}`, options });
}
/** POST /api/v1/ai/ask-sessions/:session_id/cancel */
export function cancelAskSession(apiPrefix, args, options) {
    return request({ apiPrefix, method: "POST", path: `ai/ask-sessions/${encodePathParam(args.session_id)}/cancel`, options });
}
/** POST /api/v1/ai/ask-sessions/:session_id/resume */
export function resumeAskSession(apiPrefix, args, options) {
    return request({ apiPrefix, method: "POST", path: `ai/ask-sessions/${encodePathParam(args.session_id)}/resume`, body: args.body, options });
}
/** POST /api/v1/ai/ask-sessions/:session_id/requests/:request_id */
export function answerAskRequest(apiPrefix, args, options) {
    return request({ apiPrefix, method: "POST", path: `ai/ask-sessions/${encodePathParam(args.session_id)}/requests/${encodePathParam(args.request_id)}`, body: args.body, options });
}
/** POST /api/v1/ai/ask-sessions/:session_id/config */
export function setAskSessionConfig(apiPrefix, args, options) {
    return request({ apiPrefix, method: "POST", path: `ai/ask-sessions/${encodePathParam(args.session_id)}/config`, body: args.body, options });
}
/** DELETE /api/v1/ai/ask-sessions/:session_id */
export function closeAskSession(apiPrefix, args, options) {
    return request({ apiPrefix, method: "DELETE", path: `ai/ask-sessions/${encodePathParam(args.session_id)}`, options });
}
