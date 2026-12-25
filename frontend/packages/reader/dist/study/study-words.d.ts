import type { ReaderTextMark } from "../shared/content/reader-text-marks.js";
import { type ReaderMetadata, type ReaderRegion, type ReaderStudyWord } from "../shared/data/reader-regions.js";
export declare const STUDY_WORD_CLASS = "reader-study-word";
export declare const STUDY_WORD_ATTR = "data-study-word";
/** 书里的一处。 */
export type StudyPlace = StudyWordAt & {
    region: ReaderRegion;
};
export type StudyWordAt = {
    word: ReaderStudyWord;
    page: number;
};
export type StudyIndex = ReadonlyMap<number, readonly StudyPlace[]>;
/** 每一页换进了哪些词；没有就是空的（不是学习版）。 */
export declare function buildStudyIndex(regions: readonly ReaderRegion[]): StudyIndex;
/** 这一页的词的查找式：长的在前（molecular dynamics 先于 molecular）；前后挨着字母的不算（不认 simulations 里的 simulation）。 */
export declare function studyPattern(places: readonly StudyPlace[]): RegExp | null;
export declare function studyTextMarks(text: string, pattern: RegExp): ReaderTextMark[];
/** 点在这一页的 point（0–1）、写着 text 的那一处是哪一处：落在（或最挨着）哪一块；同一块里有几处就取高低最接近的。附近没有是 null。 */
export declare function studyPlaceAt(places: readonly StudyPlace[], metadata: ReaderMetadata | null, text: string, point: {
    x: number;
    y: number;
}): StudyPlace | null;
/** range 是在哪段字里数的：一段拆成几块时是自己那一截。 */
export declare function studyText(region: ReaderRegion): string;
/** 那个词所在的一句。 */
export declare function studySentence({ region, word }: Pick<StudyPlace, "region" | "word">): string;
//# sourceMappingURL=study-words.d.ts.map