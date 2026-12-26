/** 一条笔记的浮卡（2026-11-29）：Markdown 和公式照样画，能改、删、回到对话；右键「在这里记一笔」那张还没存的也是它，开着改。
 * 「书本」上的便签、页边写不下时点号码弹出来的都是这张；页边写得下就直接写在页边（annotations/AnnotationMargin）。 */
import { type ReactElement } from "react";
import type { ReaderNote, ReaderNoteAnchor } from "../../contracts/ask.js";
import { NoteBody } from "./note-text.js";
import { type ReaderNotesState } from "./use-reader-notes.js";
export { NoteBody };
export declare function NoteCard({ note, anchor, editing, notes, important, onBack, onCite }: {
    note: ReaderNote | null;
    anchor: ReaderNoteAnchor;
    editing: boolean;
    notes: ReaderNotesState;
    /** 能标重点的地方才给（「书本」上的便签不给，在笔记面板里标）。 */
    important?: {
        on: boolean;
        toggle: () => void;
    };
    onBack?: (note: ReaderNote) => void;
    onCite?: (ref: string) => void;
}): ReactElement;
//# sourceMappingURL=NoteCard.d.ts.map