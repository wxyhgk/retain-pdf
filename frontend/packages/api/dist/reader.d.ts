import { type RequestOptions } from "./request.js";
export { createReaderNote, deleteReaderNote, listReaderNotes, updateReaderNote } from "./generated/reader-notes.js";
export { getReaderCitations } from "./generated/reader-data.js";
export declare function fetchReaderRegions(jobId: string, apiPrefix?: string): Promise<any>;
export declare function fetchReaderMetadata(jobId: string, apiPrefix?: string): Promise<any>;
export type HighlightRect = {
    x: number;
    y: number;
    w: number;
    h: number;
};
export type HighlightRecord = {
    highlight_id: string;
    document_id: string;
    pane: "source" | "translated";
    page: number;
    translation_version_id: string | null;
    item_id: string | null;
    rects: HighlightRect[];
    text: string;
    color: "yellow";
    created_at: string;
};
export type CreateHighlightInput = Omit<HighlightRecord, "highlight_id" | "document_id" | "created_at">;
/** GET /documents/:document_id/highlights：这本书的高亮（按页、第一条矩形的 y 排）。 */
export declare function listReaderHighlights(apiPrefix: string | undefined, documentId: string, options?: RequestOptions): Promise<{
    highlights: HighlightRecord[];
}>;
/** POST /documents/:document_id/highlights：划一条（一本书最多 5000 条，超了 409 highlight_limit）。 */
export declare function createReaderHighlight(apiPrefix: string | undefined, documentId: string, body: CreateHighlightInput, options?: RequestOptions): Promise<HighlightRecord>;
/** DELETE /documents/:document_id/highlights/:highlight_id：删一条（进回收站）。 */
export declare function deleteReaderHighlight(apiPrefix: string | undefined, documentId: string, highlightId: string, options?: RequestOptions): Promise<unknown>;
