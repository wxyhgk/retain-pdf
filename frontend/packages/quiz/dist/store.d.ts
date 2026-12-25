import type { Attempt, Question } from "./types.js";
export type LearningRecords = {
    questions: Question[];
    attempts: Attempt[];
};
export type LearningStorePort = {
    /** 一本书的题（先加的在前）和它们的作答。 */
    load: (documentId: string) => Promise<LearningRecords>;
    /** 加题、加作答，一次存成或者都没存；编号一样的盖掉。没存成抛错。 */
    save: (records: Partial<LearningRecords>) => Promise<void>;
    /** 删一道题，连它的作答。撤销就把删掉的再 save 回来。 */
    remove: (questionId: string) => Promise<void>;
};
export declare function createMemoryStore(): LearningStorePort;
export declare function createIndexedDbStore(factory?: () => IDBFactory | undefined): LearningStorePort;
