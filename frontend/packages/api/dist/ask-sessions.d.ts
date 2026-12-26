import type { RequestOptions } from "./request.js";
import type { AnswerAskRequestInput, AskPromptInput, AskRequestResolution, AskSessionCancelView, AskSessionConfigView, AskSessionEvent, AskSessionSnapshot, OpenAskSessionInput, PromptAccepted, ResumeAskSessionInput, SetAskConfigInput } from "@retainpdf/contracts/ask-sessions";
export type { AnswerAskRequestInput, AskPromptInput, AskRequestResolution, AskSessionEvent, AskSessionSnapshot, OpenAskSessionInput, PromptAccepted, SetAskConfigInput, } from "@retainpdf/contracts/ask-sessions";
type Prefix = string | undefined;
/** 打开一个对话的会话；已经有活的就是它（switch 时换成现在要的 agent、书、模型）。不起 agent。 */
export declare function openAskSession(apiPrefix: Prefix, body: OpenAskSessionInput, options?: RequestOptions): Promise<AskSessionSnapshot>;
/** 快照；会话没了是 404。 */
export declare function getAskSession(apiPrefix: Prefix, sessionId: string, options?: RequestOptions): Promise<AskSessionSnapshot>;
export declare function promptAskSession(apiPrefix: Prefix, sessionId: string, body: AskPromptInput, options?: RequestOptions): Promise<PromptAccepted>;
export declare function cancelAskSession(apiPrefix: Prefix, sessionId: string, options?: RequestOptions): Promise<AskSessionCancelView>;
/** 撤回还在排队的一问；已经发出去的是 409 ask_prompt_already_sent。 */
export declare function withdrawAskPrompt(apiPrefix: Prefix, sessionId: string, promptId: string, options?: RequestOptions): Promise<AskSessionSnapshot>;
/** 停住的队列接着发；agent 连着退出以后再试。fresh：下一问新开会话。 */
export declare function resumeAskSession(apiPrefix: Prefix, sessionId: string, body?: ResumeAskSessionInput, options?: RequestOptions): Promise<AskSessionSnapshot>;
export declare function answerAskRequest(apiPrefix: Prefix, sessionId: string, requestId: string, body: AnswerAskRequestInput, options?: RequestOptions): Promise<AskRequestResolution>;
export declare function setAskSessionConfig(apiPrefix: Prefix, sessionId: string, body: SetAskConfigInput, options?: RequestOptions): Promise<AskSessionConfigView>;
/** 流里除了契约里的事件，还有一条不带 seq 的 reset（补不全了，重取快照再订阅）。 */
export type AskStreamEvent = AskSessionEvent | {
    type: "reset";
};
export type StreamAskSessionOptions = {
    after: number;
    signal?: AbortSignal;
    fetchImpl?: typeof fetch;
    /** 连上了（后端回了 200，还没有事件）。 */
    onOpen?: () => void;
    onEvent: (event: AskStreamEvent) => void;
};
/** 从 after 往后的事件，边来边交；流结束才返回（reset、会话关了、后端停机）。会话没了抛 404。 */
export declare function streamAskSessionEvents(apiPrefix: Prefix, sessionId: string, { after, signal, fetchImpl, onOpen, onEvent }: StreamAskSessionOptions): Promise<void>;
