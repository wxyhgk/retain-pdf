import type { ReaderAskPort } from "../contracts/ask.js";
import type { ReaderMarginEntry } from "../extensions/types.js";
import type { AskMark, AskPointOf } from "./use-ask-marks.js";
type AnswerPort = Pick<ReaderAskPort, "threads" | "conversations">;
/** 这一问的回答：主对话里紧跟着它的那条；以前按书存的是那一次的第一条回答。没有是空的。 */
export declare function loadAnswer(port: AnswerPort, documentId: string, mark: AskMark): Promise<string>;
/** 问的那句：没留下字的（以前的记录）写选中的那段。 */
export declare const askTitle: ({ title, anchor }: AskMark) => string;
export declare function askMargin({ marks, pointOf, port, documentId, open, setOpen, onMark, onCite }: {
    marks: readonly AskMark[];
    /** 问的那一块现在在哪（书的块常常比问过的记录晚读出来）。 */
    pointOf: AskPointOf;
    port: AnswerPort;
    documentId: string;
    open: string | null;
    setOpen: (key: string | null) => void;
    /** 打开提问窗，滚到这一问。 */
    onMark: (mark: AskMark) => void;
    onCite: ((ref: string) => void) | null;
}): ReaderMarginEntry[];
export {};
//# sourceMappingURL=AskMargin.d.ts.map