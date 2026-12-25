import type { Question, QuizPane } from "./types.js";
export type ExerciseBlock = {
    ref: string;
    page: number;
    /** document.v1 的 sub_type。 */
    sub: string;
    /** 原文（认习题只看原文）。 */
    text: string;
};
export type Exercise = {
    no: string;
    page: number;
    refs: string[];
};
export declare function findExercises(blocks: readonly ExerciseBlock[]): Exercise[];
export type PageRange = {
    title: string;
    from: number;
    to: number;
};
/** 正读的这一节（ranges 从小节到章）里的习题；这一节没有就往上找一层。都没有是 null。 */
export declare function exercisesNear(exercises: readonly Exercise[], ranges: readonly PageRange[], page: number): {
    title: string;
    exercises: Exercise[];
} | null;
/** 一道习题 → 题库里的一道：书里没有答案，做完自己评。textOf 给那一块要显示的字（译文或原文）。 */
export declare function exerciseQuestion(exercise: Exercise, { documentId, pane, textOf, pageOf, now }: {
    documentId: string;
    pane: QuizPane;
    textOf: (ref: string) => string;
    pageOf: (ref: string) => number;
    now?: Date;
}): Question | null;
