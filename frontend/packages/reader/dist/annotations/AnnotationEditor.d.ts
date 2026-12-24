import { type ReactElement } from "react";
import type { ReaderAnnotation } from "../shared/content/reader-annotations.js";
export declare function AnnotationEditor({ entry, onSave, onDone }: {
    entry: ReaderAnnotation;
    onSave: (entry: ReaderAnnotation, body: string) => Promise<void>;
    onDone: (key: string) => void;
}): ReactElement;
//# sourceMappingURL=AnnotationEditor.d.ts.map