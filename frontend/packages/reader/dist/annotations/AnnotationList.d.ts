import { type ReactElement } from "react";
import type { ReaderMarginEntry } from "../extensions/types.js";
import { type RulerEntry } from "../shared/content/reader-ruler.js";
import type { ReaderTocChapter } from "../shared/content/reader-toc.js";
import type { AnnotationFocus } from "./annotations-state.js";
import { type AnnotationItemProps } from "./AnnotationItem.js";
export declare function AnnotationList({ entries, chapters, margin, numbers, focus, editing, currentPage, startAtPage, onJumpPage, onOpen, versionId, ...item }: {
    entries: readonly RulerEntry[];
    chapters: readonly ReaderTocChapter[];
    margin: ReadonlyMap<string, ReaderMarginEntry>;
    numbers: ReadonlyMap<string, number>;
    focus: AnnotationFocus | null;
    editing: string | null;
    currentPage: () => number;
    /** 打开时停到正读的那页；上面有复习时不停，让它露着。 */
    startAtPage?: boolean;
    onJumpPage: (page: number) => void;
    onOpen: (entry: RulerEntry) => void;
    versionId: string | null;
} & Omit<AnnotationItemProps, "entry" | "where" | "active" | "editing" | "number" | "onJump">): ReactElement;
//# sourceMappingURL=AnnotationList.d.ts.map