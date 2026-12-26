import type { AskRequests, PendingPermission, PendingQuestion } from "../acp/permissions.js";
import type { LiveAnswer, LiveRequest } from "./types.js";
export declare class LiveRequests implements AskRequests {
    private readonly send;
    private requests;
    /** 点了、后端还没说答好的：先不画，免得点两下。没答成的放回来。 */
    private answering;
    private listeners;
    private version;
    constructor(send: (requestId: string, answer: LiveAnswer) => Promise<unknown>);
    sync(requests: readonly LiveRequest[]): void;
    get(toolCallId: string): PendingPermission | undefined;
    pendingQuestions(): PendingQuestion[];
    subscribe: (listener: () => void) => () => boolean;
    snapshot: () => number;
    private waiting;
    private answer;
    private bump;
}
