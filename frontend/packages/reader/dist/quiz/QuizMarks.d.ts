import type { ReactElement } from "react";
import type { QuizDot } from "./quiz-blocks.js";
import type { QuizMark } from "./use-quiz-source.js";
export declare function QuizMarks({ marks, dots, width, height, onOpen }: {
    marks: readonly QuizMark[];
    dots: readonly QuizDot[];
    width: number;
    height: number;
    onOpen: (dot: QuizDot) => void;
}): ReactElement | null;
//# sourceMappingURL=QuizMarks.d.ts.map