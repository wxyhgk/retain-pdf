import { type ReactElement } from "react";
import { type Question, type QuizAnswer, type Round } from "@retainpdf/quiz";
export declare function QuizText({ body, inline, className }: {
    body: string;
    inline?: boolean;
    className?: string;
}): ReactElement;
export declare function QuizQuestion({ question, round, draft, onDraft, onAnswer, onSubmit }: {
    question: Question;
    round: Round;
    /** 正在填的：填空是每个空的字，简答、推导是第一个。 */
    draft: readonly string[];
    onDraft: (draft: string[]) => void;
    onAnswer: (answer: QuizAnswer) => void;
    onSubmit: () => void;
}): ReactElement;
//# sourceMappingURL=QuizQuestion.d.ts.map