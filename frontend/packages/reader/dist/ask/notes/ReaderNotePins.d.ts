/** 书页上的笔记（2026-11-29）：右边白边里一个小便签，悬停看头一行；点开浮卡（Markdown 和公式照样画），能改、删、回到对话。
 * 右键「在这里记一笔」那张还没存的也画在这里，开着改。和左边的「?」（ReaderAskMarks）分两边，不挤。 */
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
export declare function NoteCard({ note, anchor, editing, notes, onBack, onCite }: {
    note: ReaderNote | null;
    anchor: ReaderNoteAnchor;
    editing: boolean;
    notes: ReaderNotesState;
    onBack?: (note: ReaderNote) => void;
    onCite?: (ref: string) => void;
}): ReactElement;
/** 一页上的笔记：便签按页内高低摆在右边白边，开着的那张旁边浮卡片。 */
export declare function ReaderNotePins({ notes, page, height, onBack, onCite, pane, single }: {
    notes: ReaderNotesState;
    page: number;
    /** 这一页画出来多高（像素）。 */
    height: number;
    onBack?: (note: ReaderNote) => void;
    /** 笔记里的出处角标点了（跳到书页那一处）。 */
    onCite?: ((ref: string) => void) | null;
    /** 画在哪一栏；对照时（single 是 false）只画笔记钉的那一栏，两栏不重复。 */
    pane?: "source" | "translated" | "compare";
    single?: boolean;
}): ReactElement | null;
//# sourceMappingURL=ReaderNotePins.d.ts.map