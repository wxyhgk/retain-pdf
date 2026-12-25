import { generateQuestions, type GenerateOptions } from "@retainpdf/quiz";
import type { ReaderAskPort } from "../contracts/ask.js";
export declare function makeQuestions({ port, jobId, signal, ...options }: Omit<GenerateOptions, "ask" | "mathError"> & {
    port: ReaderAskPort;
    jobId: string;
    signal: AbortSignal;
}): ReturnType<typeof generateQuestions>;
//# sourceMappingURL=make-questions.d.ts.map