import type { RecordStudyWordsInput, StudyWordsRecorded } from "@retainpdf/contracts/study-words";
import { type RequestOptions } from "../request.js";
/** POST /api/v1/documents/:document_id/study-words/events */
export declare function recordStudyWords(apiPrefix: string | undefined, args: {
    document_id: string;
    body: RecordStudyWordsInput;
}, options?: RequestOptions): Promise<StudyWordsRecorded>;
