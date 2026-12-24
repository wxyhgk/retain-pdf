import { type ReactElement } from "react";
import { type AnnotationDrafts } from "./annotation-drafts.js";
export declare function AnnotationComposer({ drafts, currentPage, onSave }: {
    drafts: AnnotationDrafts;
    currentPage: () => number;
    /** 记在这一页；没存成会抛错。 */
    onSave: (page: number, body: string) => Promise<void>;
}): ReactElement;
//# sourceMappingURL=AnnotationComposer.d.ts.map