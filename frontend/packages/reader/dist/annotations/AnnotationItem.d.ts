import { type ReactElement } from "react";
import type { NoteHistory } from "../ask/notes/use-reader-notes.js";
import { type ReaderAnnotation } from "../shared/content/reader-annotations.js";
import type { ReaderAnnotationsState } from "./annotations-state.js";
/** 这一条在哪一栏记的：译文（换过版本的写「另一版译文」）、收藏；原文的不写。 */
export declare function annotationWhere(entry: ReaderAnnotation, versionId: string | null): string;
export type AnnotationItemProps = {
    entry: ReaderAnnotation;
    /** 在哪一栏记的；这一页全一样时写在页码后面，这里是空的。 */
    where: string;
    /** 页边写的号码；只涂了黄的没有。 */
    number: number | undefined;
    active: boolean;
    editing: boolean;
    canWrite: boolean;
    setEditing: ReaderAnnotationsState["setEditing"];
    saver: ReaderAnnotationsState["saver"];
    /** 笔记没读出来：不知道原来写没写过，先不让写。 */
    notesReady: boolean;
    onImportant: (entry: ReaderAnnotation) => void;
    onRemove: (entry: ReaderAnnotation) => void;
    onJump: (entry: ReaderAnnotation) => void;
    bridge: ReaderAnnotationsState["bridge"];
    /** 旧正文、和别处合过没有。 */
    history: NoteHistory;
};
export declare const AnnotationItem: import("react").MemoExoticComponent<({ entry, where, number, active, editing, canWrite, setEditing, saver, notesReady, onImportant, onRemove, onJump, bridge, history }: AnnotationItemProps) => ReactElement>;
//# sourceMappingURL=AnnotationItem.d.ts.map