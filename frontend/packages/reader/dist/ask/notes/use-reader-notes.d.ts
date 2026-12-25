import type { ReaderNote, ReaderNoteAnchor, ReaderNotesPort } from "../../contracts/ask.js";
import type { ReaderLoadState } from "../../hooks/use-reader-highlights.js";
/** 还没存的那张（右键记一笔）的编号。 */
export declare const DRAFT_NOTE_ID = "draft";
export type OpenNote = {
    id: string;
    editing: boolean;
};
/** 按页、页内高低排；同一处按建的先后。 */
export declare function sortNotes(notes: readonly ReaderNote[]): ReaderNote[];
/** 列表、悬停里用的标题：正文第一行有字的（去掉 Markdown 的井号、星号这些），太长截短。 */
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
    updateBody: (noteId: string, body: string) => Promise<ReaderNote>;
    move: (noteId: string, anchor: ReaderNoteAnchor) => Promise<void>;
    setImportant: (noteId: string, important: boolean) => Promise<void>;
    remove: (noteId: string) => Promise<void>;
    drop: (noteId: string) => Promise<void>;
    startDraft: (anchor: ReaderNoteAnchor) => void;
    close: () => void;
};
export type ReaderNotesState = ReturnType<typeof useReaderNotes>;
//# sourceMappingURL=use-reader-notes.d.ts.map