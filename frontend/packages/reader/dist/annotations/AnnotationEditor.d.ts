import { type ReactElement } from "react";
import type { ReaderAnnotation } from "../shared/content/reader-annotations.js";
import type { AnnotationSaver } from "./use-annotation-saver.js";
export declare function AnnotationEditor({ entry, saver, focused, onDone }: {
    entry: ReaderAnnotation;
    saver: Pick<AnnotationSaver, "drafts" | "failures" | "flush">;
    /** 正在写的那条才抢焦点；没存成留着的那几条不抢。 */
    focused: boolean;
    onDone: (key: string) => void;
}): ReactElement;
//# sourceMappingURL=AnnotationEditor.d.ts.map