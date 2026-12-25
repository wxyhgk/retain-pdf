import { type ReaderTranslationVersions } from "../hooks/use-reader-version-compare.js";
export type StudyToggle = {
    /** 正在读学习版。 */
    on: boolean;
    busy: boolean;
    /** 换没换成的原因；没有是空串。 */
    error: string;
    /** 换过去 / 换回来；已经是了就什么都不做。 */
    choose: (on: boolean) => void;
};
export declare function isReadingStudy({ study, readingVersionId }: Pick<ReaderTranslationVersions, "study" | "readingVersionId">, jobId: string): boolean;
/** 没有学习版是 null。 */
export declare function useStudyVersion({ documentId, jobId, versions, page }: {
    documentId: string;
    jobId: string;
    versions: ReaderTranslationVersions; /** 现在读到的页：换过去还停在这里。 */
    page: number;
}): StudyToggle | null;
//# sourceMappingURL=use-study-version.d.ts.map