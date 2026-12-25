import type { CreateHighlightInput, HighlightDeleteResultView, HighlightListView, HighlightRecord, PatchHighlightInput } from "@retainpdf/contracts/reader-highlights";
import { type RequestOptions } from "../request.js";
/** GET /api/v1/documents/:document_id/highlights */
export declare function listReaderHighlights(apiPrefix: string | undefined, args: {
    document_id: string;
}, options?: RequestOptions): Promise<HighlightListView>;
/** POST /api/v1/documents/:document_id/highlights */
export declare function createReaderHighlight(apiPrefix: string | undefined, args: {
    document_id: string;
    body: CreateHighlightInput;
}, options?: RequestOptions): Promise<HighlightRecord>;
/** PATCH /api/v1/documents/:document_id/highlights/:highlight_id */
export declare function updateReaderHighlight(apiPrefix: string | undefined, args: {
    document_id: string;
    highlight_id: string;
    body: PatchHighlightInput;
}, options?: RequestOptions): Promise<HighlightRecord>;
/** DELETE /api/v1/documents/:document_id/highlights/:highlight_id */
export declare function deleteReaderHighlight(apiPrefix: string | undefined, args: {
    document_id: string;
    highlight_id: string;
}, options?: RequestOptions): Promise<HighlightDeleteResultView>;
