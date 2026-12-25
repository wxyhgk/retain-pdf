import { type ReactElement } from "react";
import { type ReaderAnnotation } from "../shared/content/reader-annotations.js";
import type { AnnotationFocus } from "./annotations-state.js";
import { type AnnotationItemProps } from "./AnnotationItem.js";
export declare function AnnotationList({ annotations, focus, editing, currentPage, onJumpPage, versionId, ...item }: {
    annotations: readonly ReaderAnnotation[];
    focus: AnnotationFocus | null;
    editing: string | null;
    currentPage: () => number;
    onJumpPage: (page: number) => void;
    versionId: string | null;
} & Omit<AnnotationItemProps, "entry" | "where" | "active" | "editing">): ReactElement;
//# sourceMappingURL=AnnotationList.d.ts.map