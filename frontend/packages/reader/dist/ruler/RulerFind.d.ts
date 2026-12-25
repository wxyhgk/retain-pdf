import { type ReactElement } from "react";
import { type RulerEntry, type RulerFilter } from "../shared/content/reader-ruler.js";
import type { ReaderTocChapter } from "../shared/content/reader-toc.js";
import type { ReaderCopy } from "../shared/state/reader-copies.js";
export declare function RulerFind({ found, copies, chapters, from, query, onQuery, filter, onFilter, onOpen, onOpenCopy, onClose }: {
    found: readonly RulerEntry[];
    copies: readonly ReaderCopy[];
    chapters: readonly ReaderTocChapter[];
    /** 从哪一页点进来的：单子先滚到那里。 */
    from: number;
    query: string;
    onQuery: (query: string) => void;
    filter: RulerFilter;
    onFilter: (filter: RulerFilter) => void;
    onOpen: (entry: RulerEntry) => void;
    onOpenCopy: (copy: ReaderCopy) => void;
    onClose: () => void;
}): ReactElement;
//# sourceMappingURL=RulerFind.d.ts.map