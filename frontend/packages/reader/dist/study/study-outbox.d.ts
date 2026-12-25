import type { ReaderStudyClick, ReaderStudySighting, ReaderStudyWordsPort } from "../contracts/study.js";
type Batch = {
    clicks: ReaderStudyClick[];
    seen: ReaderStudySighting[];
};
export declare function queueStudyWords(documentId: string, { clicks, seen }: Partial<Batch>): void;
/** 把攒着的都送出去，一本书一本书、一批一批。断网、后端出错就停下留着；后端说这一批不对（4xx）就丢掉，重发也没用。 */
export declare function sendStudyWords(port: ReaderStudyWordsPort): Promise<void>;
export {};
//# sourceMappingURL=study-outbox.d.ts.map