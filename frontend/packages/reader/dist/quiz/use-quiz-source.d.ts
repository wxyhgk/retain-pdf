import type { Question } from "@retainpdf/quiz";
import type { ReaderApi } from "../extensions/types.js";
import { type PageRect } from "../pdf/selection-bands.js";
import { type Box } from "./card-place.js";
import { type QuizSpot } from "./quiz-blocks.js";
export type QuizMark = {
    page: number;
    pane: "source" | "translated";
    rects: PageRect[];
};
export declare const stageOf: (api: ReaderApi) => Element | null;
/** 书页区里能放东西的地方：让开顶上的返回和页签、底下那条、右边的尺子。 */
export declare function roomOf(stage: Element): Box;
/** 出处那一页、那一处在屏幕上的位置（摆题卡用）；没在眼前是 null。 */
export declare function spotOnScreen(api: ReaderApi, spot: QuizSpot | null, rects?: readonly PageRect[]): {
    page: Box;
    source: Box | null;
} | null;
export declare function useQuizSource(api: ReaderApi): {
    marks: readonly QuizMark[];
    show: (question: Question, card: () => Element | null) => Promise<void>;
    clear: () => void;
};
//# sourceMappingURL=use-quiz-source.d.ts.map