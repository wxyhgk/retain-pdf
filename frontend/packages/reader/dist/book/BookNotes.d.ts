import { type ReactElement, type RefObject } from "react";
import type { ReaderBookNotes } from "../extensions/types.js";
import type { BookStage } from "./book-stage.js";
import type { BookHistory } from "./use-book-history.js";
type BookNotesProps = {
    stage: RefObject<BookStage | null>;
    notes: ReaderBookNotes;
    history: BookHistory;
    pages: readonly [number, number];
    /** 登记一个「画完一帧叫我」；返回取消。 */
    onFrame: (listener: () => void) => () => void;
};
export declare function BookNotes({ stage, notes, history, pages, onFrame }: BookNotesProps): ReactElement | null;
export {};
//# sourceMappingURL=BookNotes.d.ts.map