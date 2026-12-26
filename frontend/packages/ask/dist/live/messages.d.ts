import type { AskMessage } from "../contract.js";
import { toInitialMessages } from "../acp/messages.js";
import { type LiveEntry } from "./chat.js";
import { answerStatus } from "./parts.js";
import type { LiveNotice } from "./types.js";
export type LiveMessage = Omit<ReturnType<typeof toInitialMessages>[number], "content" | "metadata" | "status"> & {
    content: string | readonly unknown[];
    status?: ReturnType<typeof answerStatus>;
    attachments?: readonly unknown[];
    metadata?: {
        custom: Record<string, unknown>;
    };
};
/** 一个窗口一份：记着上次给出的对象，和哪几轮在库里出现过。 */
export declare function createLiveMessages(): (records: readonly AskMessage[], { entries, notices, opened }: {
    entries: readonly LiveEntry[];
    notices: readonly LiveNotice[];
    opened: boolean;
}) => LiveMessage[];
