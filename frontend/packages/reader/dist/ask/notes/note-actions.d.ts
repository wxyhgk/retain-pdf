/** 笔记接到阅读页上的几处（2026-11-29）：右键「在这里记一笔」的位置、回答底下「存成笔记」、存好以后浮一句、底栏「笔记」的列表。 */
import { type ReactElement } from "react";
import type { AskAnswerAction, AskMessageContext } from "@retainpdf/ask";
import type { ReaderAskAnchor, ReaderNote, ReaderNoteAnchor } from "../../contracts/ask.js";
import { type ReaderNotesState } from "./use-reader-notes.js";
/** 右键那一处 → 笔记钉的位置（译文栏带正在读的那版译文）。 */
export declare function toNoteAnchor(anchor: ReaderAskAnchor, versionId: string | null): ReaderNoteAnchor;
/** 问题的出处 → 笔记钉的位置：带结构化出处的照它；只带页码的（没选字时的「第 N 页」）钉在那页顶上。 */
export declare function anchorOfContext(target: AskMessageContext, pointOf: (itemId: string | null, pane: "source" | "translated", page: number) => {
    x: number;
    y: number;
} | null, pane: "source" | "translated"): ReaderNoteAnchor | null;
/** 回答底下「存成笔记」：回答里选着一段就存那段，不然整条；钉在问的那一处，记下是哪条对话哪一问。 */
export declare function answerNoteAction({ anchorOf, sourceOf, save }: {
    anchorOf: (target: AskMessageContext) => ReaderNoteAnchor | null;
    sourceOf: (questionId: string | undefined) => ReaderNote["source"];
    save: (anchor: ReaderNoteAnchor, body: string, source: ReaderNote["source"]) => void;
}): AskAnswerAction;
/** 存好了浮一句（底下居中），点「看一眼」翻到那一页、打开它；3 秒后自己收。没存成写原因。 */
export declare function SavedNoteChip({ saved, onShow, onDone }: {
    saved: {
        note: ReaderNote | null;
        error: string;
        serial: number;
    } | null;
    onShow: (note: ReaderNote) => void;
    onDone: () => void;
}): ReactElement | null;
/** 底栏「笔记」点开的列表：按页排，点一条翻到那一页、打开它。 */
export declare function ReaderNotesList({ notes, onPick }: {
    notes: ReaderNotesState;
    onPick: (note: ReaderNote) => void;
}): ReactElement;
//# sourceMappingURL=note-actions.d.ts.map