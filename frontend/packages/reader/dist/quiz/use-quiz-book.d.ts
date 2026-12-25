import { type Attempt, type LearningRecords, type LearningStorePort, type Question, type QuestionRecord } from "@retainpdf/quiz";
export type QuizBook = LearningRecords & {
    status: "loading" | "ready" | "failed";
    /** 每道做过的题最近一次的结果、错过几次。 */
    records: ReadonlyMap<string, QuestionRecord>;
    /** 没存成（或没读出来）的原因；空的是都存好了。 */
    problem: string;
    retry: () => void;
    add: (questions: readonly Question[]) => void;
    /** 同一轮作答编号一样，后来的盖掉前面的。 */
    record: (attempt: Attempt) => void;
    remove: (ids: readonly string[]) => void;
};
export declare function useQuizBook(port: LearningStorePort | null, documentId: string, offerUndo: (label: string, restore: () => Promise<void>) => void): QuizBook;
//# sourceMappingURL=use-quiz-book.d.ts.map