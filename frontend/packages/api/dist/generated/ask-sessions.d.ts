import type { AnswerAskRequestInput, AskPromptInput, AskRequestResolution, AskSessionCancelView, AskSessionClosedView, AskSessionConfigView, AskSessionListView, AskSessionSnapshot, OpenAskSessionInput, PromptAccepted, ResumeAskSessionInput, SetAskConfigInput } from "@retainpdf/contracts/ask-sessions";
import { type RequestOptions } from "../request.js";
/** POST /api/v1/ai/ask-sessions */
export declare function openAskSession(apiPrefix: string | undefined, args: {
    body: OpenAskSessionInput;
}, options?: RequestOptions): Promise<AskSessionSnapshot>;
/** GET /api/v1/ai/ask-sessions */
export declare function listAskSessions(apiPrefix: string | undefined, _args?: Record<string, never>, options?: RequestOptions): Promise<AskSessionListView>;
/** GET /api/v1/ai/ask-sessions/:session_id */
export declare function getAskSession(apiPrefix: string | undefined, args: {
    session_id: string;
}, options?: RequestOptions): Promise<AskSessionSnapshot>;
/** POST /api/v1/ai/ask-sessions/:session_id/prompts */
export declare function promptAskSession(apiPrefix: string | undefined, args: {
    session_id: string;
    body: AskPromptInput;
}, options?: RequestOptions): Promise<PromptAccepted>;
/** DELETE /api/v1/ai/ask-sessions/:session_id/prompts/:prompt_id */
export declare function withdrawAskPrompt(apiPrefix: string | undefined, args: {
    session_id: string;
    prompt_id: string;
}, options?: RequestOptions): Promise<AskSessionSnapshot>;
/** POST /api/v1/ai/ask-sessions/:session_id/cancel */
export declare function cancelAskSession(apiPrefix: string | undefined, args: {
    session_id: string;
}, options?: RequestOptions): Promise<AskSessionCancelView>;
/** POST /api/v1/ai/ask-sessions/:session_id/resume */
export declare function resumeAskSession(apiPrefix: string | undefined, args: {
    session_id: string;
    body: ResumeAskSessionInput;
}, options?: RequestOptions): Promise<AskSessionSnapshot>;
/** POST /api/v1/ai/ask-sessions/:session_id/requests/:request_id */
export declare function answerAskRequest(apiPrefix: string | undefined, args: {
    session_id: string;
    request_id: string;
    body: AnswerAskRequestInput;
}, options?: RequestOptions): Promise<AskRequestResolution>;
/** POST /api/v1/ai/ask-sessions/:session_id/config */
export declare function setAskSessionConfig(apiPrefix: string | undefined, args: {
    session_id: string;
    body: SetAskConfigInput;
}, options?: RequestOptions): Promise<AskSessionConfigView>;
/** DELETE /api/v1/ai/ask-sessions/:session_id */
export declare function closeAskSession(apiPrefix: string | undefined, args: {
    session_id: string;
}, options?: RequestOptions): Promise<AskSessionClosedView>;
