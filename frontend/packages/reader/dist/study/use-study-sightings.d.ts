import type { ReaderStudySighting } from "../contracts/study.js";
import type { StudyIndex } from "./study-words.js";
export declare const STUDY_DWELL_MS = 6000;
export declare function studyPort(): import("../contracts/study.js").ReaderStudyWordsPort;
/** 用户这边的日期（2026-12-25）。 */
export declare function localDay(now?: Date): string;
export declare function sightingsOn(index: StudyIndex, page: number, day: string): ReaderStudySighting[];
/** 返回「过一会儿送」：点了词也用它。 */
export declare function useStudySightings({ documentId, index, reading, currentPage }: {
    documentId: string;
    index: StudyIndex;
    /** 屏上有译文。 */
    reading: boolean;
    currentPage: () => number;
}): () => void;
//# sourceMappingURL=use-study-sightings.d.ts.map