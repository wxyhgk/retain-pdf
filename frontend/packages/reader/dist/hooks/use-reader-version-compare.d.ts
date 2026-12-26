import type { ReaderStudyVersion, ReaderTranslationVersionsPort, ReaderVersionOption } from "../contracts/session.js";
import { type ReaderRegion } from "../shared/data/reader-regions.js";
export type ComparedVersion = {
    versionId: string;
    name: string;
    jobId: string;
    url: string;
    /** 那一份的块，source 换成了那一份的译文（左栏当原文栏用）。 */
    regions: ReaderRegion[];
};
export type VersionCompare = {
    /** 能对比：宿主给了端口，这本书至少两份译文。 */
    available: boolean;
    versions: ReaderVersionOption[];
    /** 右边正在读的那一份（任务落在哪一份；找不到用书的当前版本）。 */
    readingVersionId: string;
    compared: ComparedVersion | null;
    /** 正在载入哪一份（版本 id），没在载是空串。 */
    loading: string;
    error: string;
    choose: (versionId: string) => void;
    clear: () => void;
    /** 「用这一份」。 */
    adopt: () => Promise<void>;
};
export declare function versionsPort(): ReaderTranslationVersionsPort | null;
/** 左栏当原文栏用：source 换成那一份的译文（位置一样，只换字）。 */
export declare function asComparePaneRegions(regions: readonly ReaderRegion[]): ReaderRegion[];
/** 正在读的任务在哪一份里；找不到（合并出来的虚拟任务）用书的当前版本。 */
export declare function readingVersionOf(versions: readonly ReaderVersionOption[], jobId: string, currentVersionId: string | null): string;
/** 把地址里的 job_id 换掉，阅读页按地址重新载入。page 是现在读到的页（1 起）；不给就用地址里的，那个要停一会儿才跟上。 */
export declare function readerUrlWithJob(href: string, jobId: string, page?: number): string;
export type ReaderTranslationVersions = {
    versions: ReaderVersionOption[];
    /** 正在读的那一份（任务落在哪一份；找不到用书的当前版本）；没有是空串。 */
    readingVersionId: string;
    /** 这本书阅读用的那一份；null 是自动。 */
    currentVersionId: string | null;
    /** 生成过的学习版；没有是 null。 */
    study: ReaderStudyVersion | null;
    /** 列表读回来了（没读回来时不知道有没有学习版）。 */
    loaded: boolean;
};
/** 这本书的几份译文和正在读哪一份：阅读页自己的（提问要记读的是哪份、对比版本要列出来），2026-11-27 从对比版本里拆出。 */
export declare function useReaderTranslationVersions({ documentId, jobId }: {
    documentId: string;
    jobId: string;
}): ReaderTranslationVersions;
/** 对比版本（扩展 extensions/builtin/compare）：几份译文和正在读哪份从阅读页来（useReaderTranslationVersions）。 */
export declare function useReaderVersionCompare({ documentId, jobId, versions, readingVersionId }: {
    documentId: string;
    jobId: string;
} & Pick<ReaderTranslationVersions, "versions" | "readingVersionId">): VersionCompare;
//# sourceMappingURL=use-reader-version-compare.d.ts.map