import type { ReaderAskPort } from "../contracts/ask.js";
export type AskOnceErrorKind = "cancelled" | "timeout" | "unavailable" | "failed";
export declare class AskOnceError extends Error {
    readonly kind: AskOnceErrorKind;
    constructor(kind: AskOnceErrorKind, message: string);
}
export type AskOnceResult = {
    text: string;
    agentId: string;
    /** 用的模型；agent 没报是空的。 */
    model: string;
};
export declare function askOnce({ port, jobId, prompt, signal, timeoutMs }: {
    port: Pick<ReaderAskPort, "listAgents" | "openSession">;
    jobId: string;
    prompt: string;
    signal?: AbortSignal;
    /** 从头到尾（连 agent 加回答）最多等多久。 */
    timeoutMs?: number;
}): Promise<AskOnceResult>;
//# sourceMappingURL=ask-once.d.ts.map