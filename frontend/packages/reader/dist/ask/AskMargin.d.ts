import type { AskConversationMessageRecord } from "@retainpdf/api/ai";
import type { ReaderAskPort } from "../contracts/ask.js";
import type { ReaderMarginEntry } from "../extensions/types.js";
import type { AskMark, AskPointOf } from "./use-ask-marks.js";
import { type AskPlace } from "./use-ask-place.js";
type AnswerPort = Pick<ReaderAskPort, "threads" | "conversations">;
/** 一问的回答：正文；没答完的多一句怎么了；settled 是定了（正在答的过会儿还要再取）。 */
export type MarkAnswer = {
    text: string;
    quiet: string;
    settled: boolean;
};
/** 这一问的回答：主对话里紧跟着它的那条；以前按书存的是那一次的第一条回答。 */
export declare function loadAnswer(port: AnswerPort, documentId: string, mark: AskMark): Promise<MarkAnswer>;
/** 问的那句：没留下字的（以前的记录）写选中的那段。 */
export declare const askTitle: ({ title, anchor }: AskMark) => string;
/** 对着同一处、一句接一句问的并成一条（按问的先后，认得出是哪一块、选的哪几个字才并）。 */
export declare function askGroups(marks: readonly AskMark[]): AskMark[][];
/** 刚答完的先记着：收起来再点开不用再去取。 */
export declare function rememberAnswer(documentId: string, messageId: string, record: Pick<AskConversationMessageRecord, "text" | "status" | "error">): void;
type MarginCommon = {
    port: AnswerPort;
    documentId: string;
    onCite: ((ref: string) => void) | null;
};
export declare function askMargin({ marks, pointOf, port, documentId, open, setOpen, onMark, onFollow, onCite }: MarginCommon & {
    marks: readonly AskMark[];
    /** 问的那一块现在在哪（书的块常常比问过的记录晚读出来）。 */
    pointOf: AskPointOf;
    open: string | null;
    setOpen: (key: string | null) => void;
    /** 打开右边那一栏，滚到这一问。 */
    onMark: (mark: AskMark) => void;
    /** 接着问：写在这几句下面（页边写不下时自己会放右边）。以前按书存的只能看。 */
    onFollow: (marks: readonly AskMark[]) => void;
}): ReaderMarginEntry[];
/** 正在问的那一处：开着时提问窗画进 setHost 的那个元素里。 */
export declare function liveMargin({ place, setOpen, port, documentId, onCite }: MarginCommon & {
    place: AskPlace;
    setOpen: (key: string | null) => void;
}): ReaderMarginEntry[];
export {};
//# sourceMappingURL=AskMargin.d.ts.map