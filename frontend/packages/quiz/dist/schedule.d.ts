import type { Attempt, Question, Schedule } from "./types.js";
export declare const SCHEDULE_ALGO = "ts-fsrs@5.4.2";
/** 没做过的题一天最多排这么多进「今天」：一次加进来一节的习题，不一下子全压上来。 */
export declare const NEW_PER_DAY = 10;
/** 一道题的作答 → 下次什么时候。同一天做几遍只算第一遍：刚看过答案再答对，不说明记住了。没做过是 null。 */
export declare function replay(questionId: string, attempts: readonly Attempt[]): Schedule | null;
export type ReviewItem = {
    question: Question;
    misses: number;
    /** 还有几天到；今天和过了的是 0。没做过的是 null。 */
    days: number | null;
};
/** 今天的（到期的在前，再是没做过的几道）和以后的（近的在前，排不进今天的新题在最后）。 */
export declare function reviewPlan(questions: readonly Question[], attempts: readonly Attempt[], now: Date): {
    today: ReviewItem[];
    later: ReviewItem[];
};
export declare function dueLabel(days: number | null): string;
