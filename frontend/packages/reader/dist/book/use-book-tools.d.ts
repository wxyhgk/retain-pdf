import type { ReaderBookMarker, ReaderBookPaint } from "../extensions/types.js";
import type { ReaderInk } from "../hooks/use-reader-ink.js";
export type BookTools = {
    ink: ReaderInk | null;
    marker: ReaderBookMarker | null;
    paint: (page: number, pane: "source" | "translated") => ReaderBookPaint[];
};
export declare function useBookTools(): BookTools;
//# sourceMappingURL=use-book-tools.d.ts.map