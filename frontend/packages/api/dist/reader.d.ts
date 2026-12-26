export { createReaderNote, deleteReaderNote, getReaderNoteVersion, listReaderNotes, listReaderNoteVersions, updateReaderNote } from "./generated/reader-notes.js";
export { getReaderCitations } from "./generated/reader-data.js";
export declare function fetchReaderRegions(jobId: string, apiPrefix?: string): Promise<any>;
export declare function fetchReaderMetadata(jobId: string, apiPrefix?: string): Promise<any>;
export { createReaderHighlight, deleteReaderHighlight, listReaderHighlights, updateReaderHighlight } from "./generated/reader-highlights.js";
