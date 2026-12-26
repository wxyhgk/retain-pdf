// 阅读页提问接到后端托管的会话上（2026-12-26，契约 ask-sessions.v1）：提问窗的 AskLivePort → 生成的请求函数和事件流。
// 接口见 docs/api/16-AI/04-后端托管的问答会话.md。自带 agent 用哪条模型、密钥引用由 ask-port.ts 给。
import type { AskConfigOption, AskLivePort, LiveEvent, LivePrompt } from "@retainpdf/ask";
import type { HttpError } from "@retainpdf/api/http";
import {
  answerAskRequest,
  cancelAskSession,
  getAskSession,
  openAskSession,
  promptAskSession,
  resumeAskSession,
  setAskSessionConfig,
  streamAskSessionEvents,
  withdrawAskPrompt,
  type AskModelConnectionInput,
  type AskPromptInput,
} from "@retainpdf/api/ai";

import { API_PREFIX } from "@/platform/config/api-constants.js";

type Config = Readonly<Record<string, string | boolean>>;

export type AskLiveDeps = {
  /** 自带 agent 的模型连接；本机 agent 是 null。没配模型抛错。 */
  connection: (agentId: string, config: Config) => Promise<AskModelConnectionInput | null>;
  /** 自带 agent 的「模型」一项（换它要换密钥和地址，重新打开会话）；本机 agent 是空的。 */
  modelOptions: (agentId: string, config: Config) => AskConfigOption[];
  reopenConversation: (conversationId: string) => Promise<unknown>;
};

/** 后端的错误码 → 给人看的一句。没列的照后端的原话。 */
const FAILURES: Record<string, string> = {
  ask_queue_full: "排着的问题太多了，等前面的答完再问",
  ask_agent_crash_loop: "这个 agent 连着退出了好几次，再问一次会重新起它",
  ask_conversation_limit: "这段对话太长了，开个新对话再问",
};

async function explained<T>(request: Promise<T>): Promise<T> {
  try {
    return await request;
  } catch (error) {
    const failure = error as HttpError;
    const said = FAILURES[failure?.reason ?? ""] ?? (failure?.status === 503 ? "后端正在重启，过一会儿再问" : failure instanceof TypeError ? "连不上后端" : "");
    if (!said) throw error;
    throw Object.assign(new Error(said), { status: failure.status, reason: failure.reason });
  }
}

/** 一问 → 请求体。出处那段字和结构化的都带，后端按 agent 认不认挑一个；另外带的几处、图放进 blocks。 */
export function toPromptInput({ clientId, text, images, context, editedFrom }: LivePrompt, documentId: string): AskPromptInput {
  const selection = (context?.meta as { retainpdf?: { selection?: AskPromptInput["selection"] } } | undefined)?.retainpdf?.selection ?? null;
  const extra = `${context?.extra || ""}`.trim();
  const blocks = extra || images.length ? [
    ...(extra ? [{ type: "text", text: extra }] : []),
    { type: "text", text },
    ...images.map((image) => ({ type: "image", ...image })),
  ] : null;
  // 两处都给又不一样后端回 400：出处里有书就以出处为准。
  const book = selection?.document_id || documentId;
  return {
    client_message_id: clientId,
    text,
    ...(blocks ? { blocks: blocks as unknown as NonNullable<AskPromptInput["blocks"]> } : {}),
    ...(context?.preamble ? { preamble: context.preamble } : {}),
    ...(context?.meta ? { meta: context.meta } : {}),
    ...(book ? { document_id: book } : {}),
    ...(selection ? { selection } : {}),
    ...(editedFrom ? { edited_from: editedFrom } : {}),
  };
}

export function createAskLivePort({ conversationId, documentId, jobId }: { conversationId: string; documentId: string; jobId: string }, deps: AskLiveDeps): AskLivePort {
  return {
    open: async ({ agentId, config, switch: change }) => {
      const connection = await deps.connection(agentId, config);
      return explained(openAskSession(API_PREFIX, {
        conversation_id: conversationId,
        agent_id: agentId,
        ...(jobId ? { job_id: jobId } : {}),
        ...(connection ? { connection } : {}),
        ...(change ? { switch: true } : {}),
      }));
    },
    snapshot: (sessionId) => getAskSession(API_PREFIX, sessionId),
    subscribe: (sessionId, { after, signal, onOpen, onEvent }) => streamAskSessionEvents(API_PREFIX, sessionId, {
      after,
      signal,
      onOpen,
      onEvent: (event) => onEvent(event as LiveEvent | { type: "reset" }),
    }),
    prompt: (sessionId, prompt) => explained(promptAskSession(API_PREFIX, sessionId, toPromptInput(prompt, documentId))),
    cancel: (sessionId) => explained(cancelAskSession(API_PREFIX, sessionId)),
    withdraw: (sessionId, promptId) => withdrawAskPrompt(API_PREFIX, sessionId, promptId),
    resume: (sessionId) => explained(resumeAskSession(API_PREFIX, sessionId)),
    answer: (sessionId, requestId, answer) => answerAskRequest(API_PREFIX, sessionId, requestId, answer as Parameters<typeof answerAskRequest>[3]),
    setConfig: async (sessionId, configId, value) => (await setAskSessionConfig(API_PREFIX, sessionId, { config_id: configId, value })).config_options,
    reopenConversation: () => deps.reopenConversation(conversationId),
    hostConfig: deps.modelOptions,
  };
}
