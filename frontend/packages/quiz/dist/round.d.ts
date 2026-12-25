import type { Attempt, AttemptRating, AttemptResult, Question, QuizAnswer } from "./types.js";
export type Round = {
    /** asking 在答；missed 答错了，看着提示；judging 对着要点自己评；done 完了。 */
    phase: "asking" | "missed" | "judging" | "done";
    answer: QuizAnswer;
    /** 选错过的选项。 */
    tried: readonly number[];
    misses: number;
    hintLevel: number;
    /** 现在给他看的提示。 */
    tip: string;
    result: AttemptResult | null;
};
/** 对着要点自己评的：简答、推导，和书里没有答案的习题。 */
export declare function selfJudged(question: Pick<Question, "kind">): boolean;
/** 有没有东西可以对（要点、步骤、参考答案）；书里的习题没有。 */
export declare function hasReference(question: Pick<Question, "steps" | "rubric" | "answer">): boolean;
export declare const newRound: () => Round;
/** 每个空对不对。 */
export declare function blankResults(question: Question, answer: QuizAnswer): boolean[];
export declare function isRight(question: Question, answer: QuizAnswer): boolean;
/** 还有没有没看过的提示（答题之前能要的）。 */
export declare const hasHint: (question: Question, round: Round) => boolean;
export declare function giveHint(question: Question, round: Round): Round;
export declare function submitAnswer(question: Question, round: Round, answer: QuizAnswer): Round;
export declare const tryAgain: (round: Round) => Round;
/** 不知道、直接看答案。自己评的题先给要点看，记成不会。 */
export declare function showAnswer(round: Round): Round;
export declare const judgeSelf: (round: Round, right: boolean) => Round;
export declare function ratingOf(result: AttemptResult, hintLevel: number): AttemptRating;
/** 这一轮记成一次作答。答错过、没答完就走的也算（again）；一下都没答的不算，回 null。 */
export declare function attemptOf(question: Question, round: Round, id: string, at: Date): Attempt | null;
