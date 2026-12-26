// 后端托管的问答会话（契约 ask-sessions.v1，2026-12-26）：打开、提问、停止、回答请求、改设置走生成的请求函数，事件流手写（SSE）。
// 用法见 docs/api/16-AI/04-后端托管的问答会话.md；从 ./ai 导出。
import * as generated from "./generated/ask-sessions.js";
import { apiFetch, buildApiHeaders, buildApiUrl } from "./internal/runtime.js";
import { readSse, SSE_SILENT_MS } from "./internal/sse.js";
import { attachErrorDetails, type HttpError } from "./http.js";
import type { RequestOptions } from "./request.js";
import type {
  AnswerAskRequestInput,
  AskPromptInput,
  AskRequestResolution,
  AskSessionCancelView,
  AskSessionConfigView,
  AskSessionEvent,
  AskSessionSnapshot,
  OpenAskSessionInput,
  PromptAccepted,
  ResumeAskSessionInput,
  SetAskConfigInput,
} from "@retainpdf/contracts/ask-sessions";

export type {
  AnswerAskRequestInput,
  AskPromptInput,
  AskRequestResolution,
  AskSessionEvent,
  AskSessionSnapshot,
  OpenAskSessionInput,
  PromptAccepted,
  SetAskConfigInput,
} from "@retainpdf/contracts/ask-sessions";

type Prefix = string | undefined;

/** 打开一个对话的会话；已经有活的就是它（switch 时换成现在要的 agent、书、模型）。不起 agent。 */
export function openAskSession(apiPrefix: Prefix, body: OpenAskSessionInput, options?: RequestOptions): Promise<AskSessionSnapshot> {
  return generated.openAskSession(apiPrefix, { body }, options);
}

/** 快照；会话没了是 404。 */
export function getAskSession(apiPrefix: Prefix, sessionId: string, options?: RequestOptions): Promise<AskSessionSnapshot> {
  return generated.getAskSession(apiPrefix, { session_id: sessionId }, options);
}

export function promptAskSession(apiPrefix: Prefix, sessionId: string, body: AskPromptInput, options?: RequestOptions): Promise<PromptAccepted> {
  return generated.promptAskSession(apiPrefix, { session_id: sessionId, body }, options);
}

export function cancelAskSession(apiPrefix: Prefix, sessionId: string, options?: RequestOptions): Promise<AskSessionCancelView> {
  return generated.cancelAskSession(apiPrefix, { session_id: sessionId }, options);
}

/** 撤回还在排队的一问；已经发出去的是 409 ask_prompt_already_sent。 */
export function withdrawAskPrompt(apiPrefix: Prefix, sessionId: string, promptId: string, options?: RequestOptions): Promise<AskSessionSnapshot> {
  return generated.withdrawAskPrompt(apiPrefix, { session_id: sessionId, prompt_id: promptId }, options);
}

/** 停住的队列接着发；agent 连着退出以后再试。fresh：下一问新开会话。 */
export function resumeAskSession(apiPrefix: Prefix, sessionId: string, body: ResumeAskSessionInput = {}, options?: RequestOptions): Promise<AskSessionSnapshot> {
  return generated.resumeAskSession(apiPrefix, { session_id: sessionId, body }, options);
}

export function answerAskRequest(apiPrefix: Prefix, sessionId: string, requestId: string, body: AnswerAskRequestInput, options?: RequestOptions): Promise<AskRequestResolution> {
  return generated.answerAskRequest(apiPrefix, { session_id: sessionId, request_id: requestId, body }, options);
}

export function setAskSessionConfig(apiPrefix: Prefix, sessionId: string, body: SetAskConfigInput, options?: RequestOptions): Promise<AskSessionConfigView> {
  return generated.setAskSessionConfig(apiPrefix, { session_id: sessionId, body }, options);
}

/** 流里除了契约里的事件，还有一条不带 seq 的 reset（补不全了，重取快照再订阅）。 */
export type AskStreamEvent = AskSessionEvent | { type: "reset" };

export type StreamAskSessionOptions = {
  after: number;
  signal?: AbortSignal;
  fetchImpl?: typeof fetch;
  /** 连上了（后端回了 200，还没有事件）。 */
  onOpen?: () => void;
  onEvent: (event: AskStreamEvent) => void;
};

/** 从 after 往后的事件，边来边交；流结束才返回（reset、会话关了、后端停机）。会话没了抛 404。 */
export async function streamAskSessionEvents(apiPrefix: Prefix, sessionId: string, { after, signal, fetchImpl, onOpen, onEvent }: StreamAskSessionOptions): Promise<void> {
  const response = await (fetchImpl || apiFetch)(buildApiUrl(apiPrefix, `ai/ask-sessions/${encodeURIComponent(sessionId)}/events?after=${after}`), {
    headers: buildApiHeaders({ Accept: "text/event-stream" }),
    signal,
  });
  if (!response.ok || !response.body) {
    const payload = await response.json().catch(() => null);
    const error = new Error(payload?.message || `问答的事件流连不上(${response.status})`) as HttpError;
    error.status = response.status;
    throw attachErrorDetails(error, payload);
  }
  onOpen?.();
  await readSse(response.body, ({ event, data }) => {
    if (event === "reset") return onEvent({ type: "reset" });
    onEvent(JSON.parse(data) as AskSessionEvent);
  }, { silentMs: SSE_SILENT_MS });
}
