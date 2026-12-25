export type QuestionKind = "choice" | "fill" | "judge" | "short" | "derive";
/** 原文栏还是译文栏的字。 */
export type QuizPane = "source" | "translated";
export type QuestionOption = {
    text: string;
    correct: boolean;
    /** 错的写错在哪（答错时给他看，不说出正确答案）；对的是空的。 */
    why: string;
};
/** 出处：哪一块、第几页、那一块里的原话（书里的习题没有引文，出处就是整块）。 */
export type QuestionSource = {
    ref: string;
    page: number;
    quote: string;
    pane?: QuizPane;
};
export type Question = {
    id: string;
    documentId: string;
    kind: QuestionKind;
    /** Markdown，公式写 $…$；填空的空写 ____。 */
    stem: string;
    /** 选择题才有。 */
    options: QuestionOption[];
    /** 填空题才有，按空的先后。 */
    blanks: {
        accept: string[];
    }[];
    /** 判断题是对错；简答、推导是参考答案（没有是空的）；选择、填空是 null。 */
    answer: boolean | string | null;
    /** 推导的步骤，简答的要点：对着它自己评。 */
    steps: string[];
    rubric: string[];
    hints: string[];
    /** 答完给的一句解释。 */
    explain: string;
    sources: QuestionSource[];
    origin: "ai" | "book" | "user";
    generator: {
        model: string;
        promptVersion: string;
    } | null;
    /** 题干和答案的指纹：一样的题不存两份。 */
    contentHash: string;
    /** 考的是哪几块（同一段再点「考考我」先看这几道）。 */
    focus: string[];
    createdAt: string;
};
/** 选择题是第几个选项，判断题是对错，填空是每个空填的，简答和推导是自己写的字；没答是 null。 */
export type QuizAnswer = number | boolean | string | string[] | null;
export type AttemptResult = "right" | "wrong" | "unknown";
/** 和 FSRS 的名字一样；easy 不用。 */
export type AttemptRating = "again" | "hard" | "good";
/** 一次作答，只追加不改。排期、错过几次都从它算。 */
export type Attempt = {
    id: string;
    questionId: string;
    at: string;
    answer: QuizAnswer;
    result: AttemptResult;
    /** 看过几次提示。 */
    hintLevel: number;
    /** 有多大把握（0–1）；界面上还没问，是 null。 */
    confidence: number | null;
    rating: AttemptRating;
};
/** 下次什么时候复习。能从作答记录重放出来，不存。 */
export type Schedule = {
    questionId: string;
    due: string;
    card: {
        stability: number;
        difficulty: number;
        reps: number;
        lapses: number;
        intervalDays: number;
        lastReview: string;
    };
    algo: string;
};
