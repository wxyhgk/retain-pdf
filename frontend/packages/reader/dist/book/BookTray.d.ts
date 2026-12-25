import type { ReactElement } from "react";
import type { ReaderBookPaper } from "../shared/state/reader-book-paper.js";
import type { BookLight } from "./use-reader-book.js";
import type { BookHistory } from "./use-book-history.js";
export declare function BookTray({ history, desk, lit, onLamp, sheet, onSheet, light, onLight, paper, onPaper, shut, onShut }: {
    history: BookHistory;
    desk: boolean;
    lit: boolean;
    onLamp: () => void;
    /** 手里拿着一张要贴的便签。 */
    sheet: boolean;
    onSheet: (sheet: boolean) => void;
    light: BookLight;
    onLight: (next: Partial<BookLight>) => void;
    paper: ReaderBookPaper;
    onPaper: (paper: ReaderBookPaper) => void;
    /** 书合着。 */
    shut: boolean;
    onShut: () => void;
}): ReactElement | null;
//# sourceMappingURL=BookTray.d.ts.map