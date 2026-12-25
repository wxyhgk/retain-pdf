import type { Material } from "./material.js";
import type { Question } from "./types.js";
/** 公式排得出来吗：排不出回原因，排得出回空的。用界面上画公式的同一个引擎。 */
export type MathCheck = (tex: string, display: boolean) => Promise<string>;
/** 过了检查、还没有编号的题。 */
export type DraftQuestion = Pick<Question, "kind" | "stem" | "options" | "blanks" | "answer" | "steps" | "rubric" | "hints" | "explain" | "sources">;
export declare const BLANK: RegExp;
/** 从回答里取出题目；读不出来抛错（消息是原因）。 */
export declare function readQuestions(answer: string): unknown[];
/** 一道题：过了给整理好的，没过给原因。 */
export declare function checkQuestion(raw: unknown, material: Material, mathError: MathCheck): Promise<{
    question: DraftQuestion | null;
    problems: string[];
}>;
