import { type RefObject } from "react";
import type { ReaderBookNotes } from "../extensions/types.js";
import type { ReaderInk } from "../hooks/use-reader-ink.js";
import type { HandNotes } from "./book-hand.js";
import { type PlacedNote } from "./book-notes.js";
import type { BookStage } from "./book-stage.js";
import type { BookHistory } from "./use-book-history.js";
type BookNotesOptions = {
    notes: ReaderBookNotes | null;
    ink: ReaderInk | null;
    pane: "source" | "translated";
    history: BookHistory;
    /** 手里拿着一张要贴的。 */
    sheet: boolean;
    setSheet: (sheet: boolean) => void;
    stage: RefObject<BookStage | null>;
    /** 书页上的重画一遍。 */
    refresh: () => void;
};
export declare function useBookNotes(options: BookNotesOptions): {
    on: (page: number, pointed?: (serial: number) => boolean) => PlacedNote[];
    forHand: () => HandNotes | null;
};
export {};
//# sourceMappingURL=use-book-notes.d.ts.map