import { type ReactElement } from "react";
import { type ReaderTocChapter } from "../../shared/content/reader-toc.js";
export declare function ReaderRuler({ from, start, pages, chapters, bookmarkScope, onDone }: {
    /** 按下时指针的横坐标、那时在第几页。 */
    from: number;
    start: number;
    pages: number;
    chapters: readonly ReaderTocChapter[];
    bookmarkScope: string;
    /** 松手：去第几页；null 是不去了。 */
    onDone: (page: number | null) => void;
}): ReactElement;
//# sourceMappingURL=ReaderRuler.d.ts.map