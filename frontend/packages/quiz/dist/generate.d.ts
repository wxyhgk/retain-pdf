import type { Material } from "./material.js";
import type { Question } from "./types.js";
import { type MathCheck } from "./validate.js";
export declare const MAX_ROUNDS = 3;
/** 问一次模型，回整段文字和用的模型。取消、超时、连不上由它抛错。 */
export type QuizAsk = (prompt: string) => Promise<{
    text: string;
    model: string;
}>;
/** 题干和答案一样就是同一道题。 */
export declare function contentHash(question: Pick<Question, "kind" | "stem" | "options" | "blanks" | "answer">): string;
export type GenerateOptions = {
    material: Material;
    documentId: string;
    ask: QuizAsk;
    mathError: MathCheck;
    /** 已经有的题：不出重的，也写进提示词。 */
    known?: readonly Pick<Question, "stem" | "contentHash">[];
    /** 第几轮开始了（1 起）。 */
    onRound?: (round: number) => void;
    /** 又过了几道。 */
    onAccepted?: (questions: Question[]) => void;
    now?: () => Date;
};
/** 回过了检查的题；一道都没过时是空的，problems 是最后一轮的原因。第一轮之后问不成了，有几道算几道。 */
export declare function generateQuestions({ material, documentId, ask, mathError, known, onRound, onAccepted, now }: GenerateOptions): Promise<{
    questions: Question[];
    problems: string[];
}>;
