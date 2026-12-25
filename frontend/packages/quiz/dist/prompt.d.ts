import type { Material } from "./material.js";
export declare const PROMPT_VERSION = "quiz-1";
/** 一次最多出几道。 */
export declare const MAX_QUESTIONS = 3;
export declare function quizPrompt(material: Material, avoid?: readonly string[]): string;
/** 没过检查的退回去重出：原题和每条原因都带上。raw 是空的（整段读不出来）时只说原因。 */
export type RejectedQuestion = {
    raw: unknown;
    problems: readonly string[];
};
export declare function retryPrompt(material: Material, rejected: readonly RejectedQuestion[], avoid?: readonly string[]): string;
