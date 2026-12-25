/** 一条笔记的浮卡（2026-11-29）：Markdown 和公式照样画，能改、删、回到对话；右键「在这里记一笔」那张还没存的也是它，开着改。
 * 「书本」上的便签、页边写不下时点号码弹出来的都是这张；页边写得下就直接写在页边（annotations/AnnotationMargin）。 */
import { type ReactElement } from "react";
import type { ReaderNote, ReaderNoteAnchor } from "../../contracts/ask.js";
import { type ReaderNotesState } from "./use-reader-notes.js";
/** 从回答存下来的出处 [[段号#句号]] 换成按先后编号的角标（行内代码里的不动），原文照存。 */
export declare function citeMarks(body: string): string;
/** 正文：marked 加公式（和 Markdown 面板同一套），消毒后挂上去；出处角标点了交给 onCite。 */
export declare function NoteBody({ body, onCite }: {
    body: string;
    onCite?: (ref: string) => void;
}): ReactElement;
export declare function NoteCard({ note, anchor, editing, notes, important, onBack, onCite }: {
    note: ReaderNote | null;
    anchor: ReaderNoteAnchor;
    editing: boolean;
    notes: ReaderNotesState;
    /** 能标重点的地方才给（「书本」上的便签不给，在批注面板里标）。 */
    important?: {
        on: boolean;
        toggle: () => void;
    };
    onBack?: (note: ReaderNote) => void;
    onCite?: (ref: string) => void;
}): ReactElement;
//# sourceMappingURL=NoteCard.d.ts.map