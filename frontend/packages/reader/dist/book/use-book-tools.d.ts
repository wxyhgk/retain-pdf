import type { ReaderBookMarker, ReaderBookNotes, ReaderBookPaint } from "../extensions/types.js";
import type { ReaderInk } from "../hooks/use-reader-ink.js";
export type BookTools = {
    ink: ReaderInk | null;
    marker: ReaderBookMarker | null;
    notes: ReaderBookNotes | null;
    words: (page: number, pane: "source" | "translated") => RegExp | null;
    paint: (page: number, pane: "source" | "translated") => ReaderBookPaint[];
};
export declare function useBookTools(): BookTools;
//# sourceMappingURL=use-book-tools.d.ts.map