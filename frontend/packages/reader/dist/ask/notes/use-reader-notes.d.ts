import { type NoteMix } from "@retainpdf/notes";
import type { ReaderNote, ReaderNoteAnchor, ReaderNotesPort, ReaderNoteVersion } from "../../contracts/ask.js";
import type { ReaderLoadState } from "../../hooks/use-reader-highlights.js";
/** 还没存的那张（右键记一笔）的编号。 */
export declare const DRAFT_NOTE_ID = "draft";
/** 旧正文和「别处也改过」：笔记面板、页边、浮卡都用这一份。 */
export type NoteHistory = {
    /** 刚才存的时候和别处的合过：joined 改的不是同一处，both 同一处两份都留着。下次改完就没了。 */
    mixed: Readonly<Record<string, NoteMix>>;
    versions: ((note: ReaderNote) => Promise<ReaderNoteVersion[]>) | null;
    version: (note: ReaderNote, versionId: string) => Promise<string>;
    restore: (note: ReaderNote, body: string) => Promise<unknown>;
};
export type OpenNote = {
    id: string;
    editing: boolean;
};
/** 按页、页内高低排；同一处按建的先后。 */
export declare function sortNotes(notes: readonly ReaderNote[]): ReaderNote[];
/** 列表、悬停里用的标题：正文第一行有字的，太长截短。 */
export declare function noteTitle(body: string, max?: number): string;
export declare function useReaderNotes({ port, documentId, resetKey }: {
    port: ReaderNotesPort | null;
    documentId: string;
    resetKey: string;
}): {
    enabled: boolean;
    notes: ReaderNote[];
    open: OpenNote;
    setOpen: import("react").Dispatch<import("react").SetStateAction<OpenNote>>;
    draft: ReaderNoteAnchor;
    error: string;
    setError: import("react").Dispatch<import("react").SetStateAction<string>>;
    load: ReaderLoadState;
    reload: () => void;
    create: (anchor: ReaderNoteAnchor, body: string, source?: ReaderNote["source"], important?: boolean) => Promise<ReaderNote>;
    save: (noteId: string, body: string) => Promise<void>;
    updateBody: (note: ReaderNote, body: string, base?: string) => Promise<ReaderNote | null>;
    move: (noteId: string, anchor: ReaderNoteAnchor) => Promise<void>;
    setImportant: (noteId: string, important: boolean) => Promise<void>;
    remove: (noteId: string) => Promise<void>;
    drop: (noteId: string) => Promise<void>;
    startDraft: (anchor: ReaderNoteAnchor) => void;
    close: () => void;
    history: NoteHistory;
};
export type ReaderNotesState = ReturnType<typeof useReaderNotes>;
//# sourceMappingURL=use-reader-notes.d.ts.map