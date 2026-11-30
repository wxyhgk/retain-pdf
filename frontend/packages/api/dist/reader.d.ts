export { createReaderNote, deleteReaderNote, listReaderNotes, updateReaderNote } from "./generated/reader-notes.js";
export declare function fetchReaderRegions(jobId: string, apiPrefix?: string): Promise<any>;
export declare function fetchReaderMetadata(jobId: string, apiPrefix?: string): Promise<any>;
