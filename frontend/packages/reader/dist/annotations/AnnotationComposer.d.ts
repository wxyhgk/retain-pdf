import { type ReactElement } from "react";
export declare function AnnotationComposer({ text, onText, currentPage, onSave }: {
    text: string;
    onText: (text: string) => void;
    currentPage: () => number;
    /** 记在这一页；没存成会抛错。 */
    onSave: (page: number, body: string) => Promise<void>;
}): ReactElement;
//# sourceMappingURL=AnnotationComposer.d.ts.map