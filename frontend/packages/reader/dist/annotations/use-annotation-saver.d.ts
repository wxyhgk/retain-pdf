import type { ReaderNote, ReaderNoteAnchor } from "../contracts/ask.js";
import type { ReaderLoadState } from "../hooks/use-reader-highlights.js";
import { type ReaderAnnotation } from "../shared/content/reader-annotations.js";
import { type AnnotationDrafts } from "./annotation-drafts.js";
export type AnnotationSaver = {
    drafts: AnnotationDrafts;
    /** 没存成的原因，按条；有原因的那条一直开着编辑框。 */
    failures: Readonly<Record<string, string>>;
    /** 和别处写的合并过几次；编辑框拿它作 key，合并后重新读字。 */
    merges: Readonly<Record<string, number>>;
    /** 把这一条的草稿存掉；没有草稿就什么都不做。没存成会抛错，草稿留着。 */
    flush: (entry: ReaderAnnotation) => Promise<void>;
    /** 要删这一条了：不再收新的存，等正在存的存完，返回它现在的笔记。 */
    close: (entry: ReaderAnnotation) => Promise<ReaderNote | null>;
    /** 删成了就清掉草稿；没删成接着能存。 */
    closed: (key: string, deleted: boolean) => void;
};
export declare function useAnnotationSaver({ documentId, canWrite, annotations, notesLoad, highlightsReady, create, updateBody, removeNote }: {
    documentId: string;
    canWrite: boolean;
    annotations: readonly ReaderAnnotation[];
    notesLoad: ReaderLoadState;
    highlightsReady: boolean;
    create: (anchor: ReaderNoteAnchor, body: string) => Promise<ReaderNote>;
    updateBody: (note: ReaderNote, body: string, base: string) => Promise<ReaderNote | null>;
    removeNote: (note: ReaderNote) => Promise<void>;
}): AnnotationSaver;
//# sourceMappingURL=use-annotation-saver.d.ts.map