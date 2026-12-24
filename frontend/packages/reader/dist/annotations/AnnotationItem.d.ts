import { type ReactElement } from "react";
import { type ReaderAnnotation } from "../shared/content/reader-annotations.js";
import type { ReaderAnnotationsState } from "./annotations-state.js";
export type AnnotationItemProps = {
    entry: ReaderAnnotation;
    versionId: string | null;
    active: boolean;
    editing: boolean;
    canWrite: boolean;
    setEditing: ReaderAnnotationsState["setEditing"];
    saver: ReaderAnnotationsState["saver"];
    /** 笔记没读出来：不知道原来写没写过，先不让写。 */
    notesReady: boolean;
    onRemove: (entry: ReaderAnnotation) => void;
    onJump: (entry: ReaderAnnotation) => void;
    bridge: ReaderAnnotationsState["bridge"];
};
export declare const AnnotationItem: import("react").MemoExoticComponent<({ entry, versionId, active, editing, canWrite, setEditing, saver, notesReady, onRemove, onJump, bridge }: AnnotationItemProps) => ReactElement>;
//# sourceMappingURL=AnnotationItem.d.ts.map