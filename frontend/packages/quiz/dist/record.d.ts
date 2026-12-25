import type { Attempt, AttemptResult } from "./types.js";
export type QuestionRecord = {
    last: AttemptResult;
    misses: number;
};
/** 每道做过的题：最近一次的结果、没答上来几次。 */
export declare function recordsOf(attempts: readonly Attempt[]): Map<string, QuestionRecord>;
