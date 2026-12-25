import { type ReactElement } from "react";
import { type ReaderAnnotation } from "../shared/content/reader-annotations.js";
import type { AnnotationFocus } from "./annotations-state.js";
import { type AnnotationItemProps } from "./AnnotationItem.js";
export declare function AnnotationList({ annotations, focus, editing, currentPage, startAtPage, onJumpPage, versionId, ...item }: {
    annotations: readonly ReaderAnnotation[];
    focus: AnnotationFocus | null;
    editing: string | null;
    currentPage: () => number;
    /** 打开时停到正读的那页；上面有复习时不停，让它露着。 */
    startAtPage?: boolean;
    onJumpPage: (page: number) => void;
    versionId: string | null;
} & Omit<AnnotationItemProps, "entry" | "where" | "active" | "editing">): ReactElement;
//# sourceMappingURL=AnnotationList.d.ts.map