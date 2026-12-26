import { type ReaderTranslationVersions } from "../hooks/use-reader-version-compare.js";
export type StudyToggle = {
    /** 正在读学习版。 */
    on: boolean;
    /** 正在换过去。 */
    busy: boolean;
    /** 换没换成的原因；没有是空串。 */
    error: string;
    /** 做没做：none 还没有，making 正在做，failed 没做成，fresh 做好了、没有替用户换过去，ready 有。 */
    state: "none" | "making" | "failed" | "fresh" | "ready";
    /** 换过去 / 换回来；已经是了就什么都不做。没有的先做，做完换过去。 */
    choose: (on: boolean) => void;
};
export declare function isReadingStudy({ study, readingVersionId }: Pick<ReaderTranslationVersions, "study" | "readingVersionId">, jobId: string): boolean;
/** 没有译文、不知道是哪本书时是 null。 */
export declare function useStudyVersion({ documentId, jobId, versions, page, mode, translated }: {
    documentId: string;
    jobId: string;
    versions: ReaderTranslationVersions;
    /** 现在读到的页：换过去还停在这里。 */
    page: number;
    /** 现在看的是原文、对照还是译文：做的时候改看别的了，做完就不替他换。 */
    mode: string;
    /** 这本书有译文。 */
    translated: boolean;
}): StudyToggle | null;
//# sourceMappingURL=use-study-version.d.ts.map