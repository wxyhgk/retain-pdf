import type { ExerciseBlock, MaterialBlock, PageRange, Question, QuestionSource, QuizPane } from "@retainpdf/quiz";
import { type PdfOutlineNode } from "../pdf/pdf-outline.js";
import type { PageRect, PageRects } from "../pdf/selection-bands.js";
import { type ReaderMetadata, type ReaderRegion } from "../shared/data/reader-regions.js";
/** 这一块正在读的那一栏的字；译文栏没译文的（公式、保留原文的）给原文。公式包成 $$…$$。 */
export declare function blockText(region: ReaderRegion, pane: QuizPane): string;
/** 整本书能出题的块，按阅读顺序；页眉页脚、目录、参考文献、没有字的图不要。 */
export declare function materialBlocks(regions: readonly ReaderRegion[], pane: QuizPane): MaterialBlock[];
export declare function exerciseBlocks(regions: readonly ReaderRegion[]): ExerciseBlock[];
/** 选区碰到了哪几块。 */
export declare function blocksUnder(regions: readonly ReaderRegion[], metadata: ReaderMetadata | null, pages: readonly PageRects[]): string[];
/** 出处画在哪：哪一栏、哪一页、那一块的框；quote 是空的就标整块。 */
export type QuizSpot = {
    ref: string;
    pane: QuizPane;
    page: number;
    box: PageRect | null;
    quote: string;
};
/** 眼前没开着出处那一栏时画在开着的那一栏（那边的字对不上引文，标整块）。 */
export declare function spotOf(source: QuestionSource, { regions, metadata, visibleMode }: {
    regions: readonly ReaderRegion[];
    metadata: ReaderMetadata | null;
    visibleMode: "source" | "compare" | "translated";
}): QuizSpot;
export type QuizDot = {
    key: string;
    page: number;
    pane: QuizPane;
    box: PageRect;
    ids: string[];
    left: number;
};
/** 页边的小圆点：做过的题按出处那一块合成一个；left 是里面还不会的有几道。 */
export declare function quizDots(questions: readonly Question[], known: (id: string) => boolean | null, view: Parameters<typeof spotOf>[1]): QuizDot[];
/** 正读的这一页在哪一节：从最小的一节到整章。有书签用书签，没有用标题块。 */
export declare function sectionRanges(bookmarks: readonly PdfOutlineNode[], regions: readonly ReaderRegion[], page: number): PageRange[];
//# sourceMappingURL=quiz-blocks.d.ts.map