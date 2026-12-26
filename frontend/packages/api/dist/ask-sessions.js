// 后端托管的问答会话（契约 ask-sessions.v1，2026-12-26）：打开、提问、停止、回答请求、改设置走生成的请求函数，事件流手写（SSE）。
// 用法见 docs/api/16-AI/04-后端托管的问答会话.md；从 ./ai 导出。
import * as generated from "./generated/ask-sessions.js";
import { apiFetch, buildApiHeaders, buildApiUrl } from "./internal/runtime.js";
import { readSse, SSE_SILENT_MS } from "./internal/sse.js";
import { attachErrorDetails } from "./http.js";
/** 打开一个对话的会话；已经有活的就是它（switch 时换成现在要的 agent、书、模型）。不起 agent。 */
export function openAskSession(apiPrefix, body, options) {
    return generated.openAskSession(apiPrefix, { body }, options);
}
/** 快照；会话没了是 404。 */
export function getAskSession(apiPrefix, sessionId, options) {
    return generated.getAskSession(apiPrefix, { session_id: sessionId }, options);
}
export function promptAskSession(apiPrefix, sessionId, body, options) {
    return generated.promptAskSession(apiPrefix, { session_id: sessionId, body }, options);
}
export function cancelAskSession(apiPrefix, sessionId, options) {
    return generated.cancelAskSession(apiPrefix, { session_id: sessionId }, options);
}
/** 撤回还在排队的一问；已经发出去的是 409 ask_prompt_already_sent。 */
export function withdrawAskPrompt(apiPrefix, sessionId, promptId, options) {
    return generated.withdrawAskPrompt(apiPrefix, { session_id: sessionId, prompt_id: promptId }, options);
}
/** 停住的队列接着发；agent 连着退出以后再试。fresh：下一问新开会话。 */
export function resumeAskSession(apiPrefix, sessionId, body = {}, options) {
    return generated.resumeAskSession(apiPrefix, { session_id: sessionId, body }, options);
}
export function answerAskRequest(apiPrefix, sessionId, requestId, body, options) {
    return generated.answerAskRequest(apiPrefix, { session_id: sessionId, request_id: requestId, body }, options);
}
export function setAskSessionConfig(apiPrefix, sessionId, body, options) {
    return generated.setAskSessionConfig(apiPrefix, { session_id: sessionId, body }, options);
}
/** 从 after 往后的事件，边来边交；流结束才返回（reset、会话关了、后端停机）。会话没了抛 404。 */
export async function streamAskSessionEvents(apiPrefix, sessionId, { after, signal, fetchImpl, onOpen, onEvent }) {
    const response = await (fetchImpl || apiFetch)(buildApiUrl(apiPrefix, `ai/ask-sessions/${encodeURIComponent(sessionId)}/events?after=${after}`), {
        headers: buildApiHeaders({ Accept: "text/event-stream" }),
        signal,
    });
    if (!response.ok || !response.body) {
        const payload = await response.json().catch(() => null);
        const error = new Error(payload?.message || `问答的事件流连不上(${response.status})`);
        error.status = response.status;
        throw attachErrorDetails(error, payload);
    }
    onOpen?.();
    await readSse(response.body, ({ event, data }) => {
        if (event === "reset")
            return onEvent({ type: "reset" });
        onEvent(JSON.parse(data));
    }, { silentMs: SSE_SILENT_MS });
}
