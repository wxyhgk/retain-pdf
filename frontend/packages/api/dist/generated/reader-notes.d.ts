import type { CreateNoteInput, NoteDeleteResultView, NoteListView, NoteRecord, NoteVersionListView, NoteVersionRecord, PatchNoteInput } from "@retainpdf/contracts/reader-notes";
import { type RequestOptions } from "../request.js";
/** GET /api/v1/documents/:document_id/notes */
export declare function listReaderNotes(apiPrefix: string | undefined, args: {
    document_id: string;
}, options?: RequestOptions): Promise<NoteListView>;
/** POST /api/v1/documents/:document_id/notes */
export declare function createReaderNote(apiPrefix: string | undefined, args: {
    document_id: string;
    body: CreateNoteInput;
}, options?: RequestOptions): Promise<NoteRecord>;
/** PATCH /api/v1/documents/:document_id/notes/:note_id */
export declare function updateReaderNote(apiPrefix: string | undefined, args: {
    document_id: string;
    note_id: string;
    body: PatchNoteInput;
}, options?: RequestOptions): Promise<NoteRecord>;
/** DELETE /api/v1/documents/:document_id/notes/:note_id */
export declare function deleteReaderNote(apiPrefix: string | undefined, args: {
    document_id: string;
    note_id: string;
}, options?: RequestOptions): Promise<NoteDeleteResultView>;
/** GET /api/v1/documents/:document_id/notes/:note_id/versions */
export declare function listReaderNoteVersions(apiPrefix: string | undefined, args: {
    document_id: string;
    note_id: string;
}, options?: RequestOptions): Promise<NoteVersionListView>;
/** GET /api/v1/documents/:document_id/notes/:note_id/versions/:version_id */
export declare function getReaderNoteVersion(apiPrefix: string | undefined, args: {
    document_id: string;
    note_id: string;
    version_id: string;
}, options?: RequestOptions): Promise<NoteVersionRecord>;
