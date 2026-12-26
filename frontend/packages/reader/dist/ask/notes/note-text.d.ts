/** 笔记的字（2026-12-26）：写和看都用 @retainpdf/notes（核心搬自 RetainNote），这里只接上阅读页自己的几样：KaTeX 的地址、出处角标。 */
import type { ReactElement } from "react";
import { type NoteEditorProps } from "@retainpdf/notes";
/** 点它不算要改：链接、出处角标。 */
export declare const NOTE_CLICKABLE = "a, sup.note-cite";
/** 画出来看的；出处角标点了交给 onCite。 */
export declare function NoteBody({ body, onCite }: {
    body: string;
    onCite?: (ref: string) => void;
}): ReactElement;
/** 一份旧的和现在差在哪。 */
export declare function NoteChanges({ old, now }: {
    old: string;
    now: string;
}): ReactElement;
/** 写的：边打边排版，进出都是 Markdown。 */
export declare function NoteInput(props: Omit<NoteEditorProps, "katexStylesheetUrl">): ReactElement;
//# sourceMappingURL=note-text.d.ts.map