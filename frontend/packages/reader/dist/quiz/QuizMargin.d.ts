import type { Question } from "@retainpdf/quiz";
import type { ReaderMarginEntry } from "../extensions/types.js";
import type { QuizDot } from "./quiz-blocks.js";
export declare function quizMargin({ dots, questions, open, setOpen, onOpen }: {
    dots: readonly QuizDot[];
    questions: readonly Question[];
    open: string | null;
    setOpen: (key: string | null) => void;
    /** 打开题卡，做这几道。 */
    onOpen: (dot: QuizDot) => void;
}): ReaderMarginEntry[];
//# sourceMappingURL=QuizMargin.d.ts.map