import { type ReactElement } from "react";
import { type ReaderTocChapter, type ReaderTocNode } from "../../shared/content/reader-toc.js";
export declare function ReaderTocColumn({ chapters, page, onJump, onUnpin }: {
    chapters: readonly ReaderTocChapter[];
    page: number;
    onJump: (node: ReaderTocNode) => void;
    onUnpin: () => void;
}): ReactElement;
//# sourceMappingURL=ReaderTocColumn.d.ts.map