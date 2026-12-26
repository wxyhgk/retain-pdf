import type { AskConversationMessageRecord } from "@retainpdf/api/ai";
import type { ReaderAskAnchor, ReaderAskPort } from "../contracts/ask.js";
/** 问过的一处：问的哪儿；以前按书存的有 threadId，主对话里的有 messageId 和它在库里的位置（取回答用）。 */
export type AskMark = {
    key: number;
    anchor: ReaderAskAnchor;
    threadId?: string;
    messageId?: string;
    title?: string; /** 什么时候问的（ISO）。 */
    at?: string;
    stored?: {
        conversationId: string;
        seq: number;
    };
};
export type AskPointOf = (itemId: string | null, pane: "source" | "translated", page: number) => {
    x: number;
    y: number;
} | null;
/** 主对话里的一问 → 页边的一条；没有页码的不画。 */
export declare function recordMark(record: AskConversationMessageRecord, key: number, pointOf: AskPointOf): AskMark | null;
export declare function useAskMarks({ port, documentId, resetKey, pointOf }: {
    port: ReaderAskPort | null;
    documentId: string;
    resetKey: string;
    pointOf: AskPointOf;
}): {
    marks: AskMark[];
    addRecords: (records: readonly AskConversationMessageRecord[], point?: ReaderAskAnchor["point"]) => void;
    removeMark: (key: number) => void;
    removeMessages: (ids: readonly string[]) => void;
};
//# sourceMappingURL=use-ask-marks.d.ts.map