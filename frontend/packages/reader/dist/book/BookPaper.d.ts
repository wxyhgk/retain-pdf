import { type ReactElement } from "react";
import type { BookLight } from "./use-reader-book.js";
import { type ReaderBookPaper } from "../shared/state/reader-book-paper.js";
export declare function BookPaper({ paper, onPaper, light, lit, onLight }: {
    paper: ReaderBookPaper;
    onPaper: (paper: ReaderBookPaper) => void;
    light: BookLight;
    lit: boolean;
    onLight: (next: Partial<BookLight>) => void;
}): ReactElement;
//# sourceMappingURL=BookPaper.d.ts.map