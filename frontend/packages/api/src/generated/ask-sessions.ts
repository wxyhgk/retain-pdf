// 生成文件，不要手改。来源：contracts/ask-sessions.v1.schema.json 的 endpoints。
// 重新生成：npm --prefix frontend/packages/api run generate:client

import type {
  AnswerAskRequestInput,
  AskPromptInput,
  AskRequestResolution,
  AskSessionCancelView,
  AskSessionClosedView,
  AskSessionConfigView,
  AskSessionListView,
  AskSessionSnapshot,
  OpenAskSessionInput,
  PromptAccepted,
  ResumeAskSessionInput,
  SetAskConfigInput,
} from "@retainpdf/contracts/ask-sessions";
import { encodePathParam, request, type RequestOptions } from "../request.js";

/** POST /api/v1/ai/ask-sessions */
export function openAskSession(
  apiPrefix: string | undefined,
  args: { body: OpenAskSessionInput },
  options?: RequestOptions,
): Promise<AskSessionSnapshot> {
  return request<AskSessionSnapshot>({ apiPrefix, method: "POST", path: `ai/ask-sessions`, body: args.body, options });
}

/** GET /api/v1/ai/ask-sessions */
export function listAskSessions(
  apiPrefix: string | undefined,
  _args: Record<string, never> = {},
  options?: RequestOptions,
): Promise<AskSessionListView> {
  return request<AskSessionListView>({ apiPrefix, method: "GET", path: `ai/ask-sessions`, options });
}

/** GET /api/v1/ai/ask-sessions/:session_id */
export function getAskSession(
  apiPrefix: string | undefined,
  args: { session_id: string },
  options?: RequestOptions,
): Promise<AskSessionSnapshot> {
  return request<AskSessionSnapshot>({ apiPrefix, method: "GET", path: `ai/ask-sessions/${encodePathParam(args.session_id)}`, options });
}

/** POST /api/v1/ai/ask-sessions/:session_id/prompts */
export function promptAskSession(
  apiPrefix: string | undefined,
  args: { session_id: string; body: AskPromptInput },
  options?: RequestOptions,
): Promise<PromptAccepted> {
  return request<PromptAccepted>({ apiPrefix, method: "POST", path: `ai/ask-sessions/${encodePathParam(args.session_id)}/prompts`, body: args.body, options });
}

/** DELETE /api/v1/ai/ask-sessions/:session_id/prompts/:prompt_id */
export function withdrawAskPrompt(
  apiPrefix: string | undefined,
  args: { session_id: string; prompt_id: string },
  options?: RequestOptions,
): Promise<AskSessionSnapshot> {
  return request<AskSessionSnapshot>({ apiPrefix, method: "DELETE", path: `ai/ask-sessions/${encodePathParam(args.session_id)}/prompts/${encodePathParam(args.prompt_id)}`, options });
}

/** POST /api/v1/ai/ask-sessions/:session_id/cancel */
export function cancelAskSession(
  apiPrefix: string | undefined,
  args: { session_id: string },
  options?: RequestOptions,
): Promise<AskSessionCancelView> {
  return request<AskSessionCancelView>({ apiPrefix, method: "POST", path: `ai/ask-sessions/${encodePathParam(args.session_id)}/cancel`, options });
}

/** POST /api/v1/ai/ask-sessions/:session_id/resume */
export function resumeAskSession(
  apiPrefix: string | undefined,
  args: { session_id: string; body: ResumeAskSessionInput },
  options?: RequestOptions,
): Promise<AskSessionSnapshot> {
  return request<AskSessionSnapshot>({ apiPrefix, method: "POST", path: `ai/ask-sessions/${encodePathParam(args.session_id)}/resume`, body: args.body, options });
}

/** POST /api/v1/ai/ask-sessions/:session_id/requests/:request_id */
export function answerAskRequest(
  apiPrefix: string | undefined,
  args: { session_id: string; request_id: string; body: AnswerAskRequestInput },
  options?: RequestOptions,
): Promise<AskRequestResolution> {
  return request<AskRequestResolution>({ apiPrefix, method: "POST", path: `ai/ask-sessions/${encodePathParam(args.session_id)}/requests/${encodePathParam(args.request_id)}`, body: args.body, options });
}

/** POST /api/v1/ai/ask-sessions/:session_id/config */
export function setAskSessionConfig(
  apiPrefix: string | undefined,
  args: { session_id: string; body: SetAskConfigInput },
  options?: RequestOptions,
): Promise<AskSessionConfigView> {
  return request<AskSessionConfigView>({ apiPrefix, method: "POST", path: `ai/ask-sessions/${encodePathParam(args.session_id)}/config`, body: args.body, options });
}

/** DELETE /api/v1/ai/ask-sessions/:session_id */
export function closeAskSession(
  apiPrefix: string | undefined,
  args: { session_id: string },
  options?: RequestOptions,
): Promise<AskSessionClosedView> {
  return request<AskSessionClosedView>({ apiPrefix, method: "DELETE", path: `ai/ask-sessions/${encodePathParam(args.session_id)}`, options });
}
