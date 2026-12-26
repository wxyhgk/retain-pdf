import { type ReactElement } from "react";
import type { ReaderAnnotation } from "../shared/content/reader-annotations.js";
import type { AnnotationSaver } from "./use-annotation-saver.js";
export declare function AnnotationEditor({ entry, saver, focused, at, onDone }: {
    entry: ReaderAnnotation;
    saver: Pick<AnnotationSaver, "drafts" | "failures" | "flush">;
    /** 正在写的那条才抢焦点；没存成留着的那几条不抢。 */
    focused: boolean;
    /** 点着哪里开始改的（屏幕上的一点）：光标落在那儿；没有就在最后。 */
    at?: {
        x: number;
        y: number;
    } | null;
    onDone: (key: string) => void;
}): ReactElement;
//# sourceMappingURL=AnnotationEditor.d.ts.map