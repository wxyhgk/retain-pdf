import type { AskMemoryNotice, AskTurnRecord } from "@retainpdf/ask";
import type { ReaderAskMemoriesPort } from "../contracts/ask.js";
export declare function useTurnMemories(memories: ReaderAskMemoriesPort | null): {
    notices: ReadonlyMap<string, readonly AskMemoryNotice[]>;
    turnMemories: (conversationId: string, { memoryIds, startedAt, answerId }: Pick<AskTurnRecord, "memoryIds" | "startedAt" | "answerId">) => Promise<string[]>;
    clearNotices: () => void;
};
//# sourceMappingURL=use-turn-memories.d.ts.map