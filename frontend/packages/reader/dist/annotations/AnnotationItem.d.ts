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
    onSave: ReaderAnnotationsState["saveBody"];
    onRemove: (entry: ReaderAnnotation) => void;
    onJump: (entry: ReaderAnnotation) => void;
    bridge: ReaderAnnotationsState["bridge"];
};
export declare const AnnotationItem: import("react").MemoExoticComponent<({ entry, versionId, active, editing, canWrite, setEditing, onSave, onRemove, onJump, bridge }: AnnotationItemProps) => ReactElement>;
//# sourceMappingURL=AnnotationItem.d.ts.map