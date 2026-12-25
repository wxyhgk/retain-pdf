import { type ReactElement } from "react";
import { type ReaderTocChapter, type ReaderTocNode } from "../../shared/content/reader-toc.js";
/** 节的编号（3.2）单独一列；没有编号的不占那一列。 */
export declare function splitSection(title: string): {
    mark: string;
    name: string;
};
export declare function ReaderContents({ title, chapters, page, onJump }: {
    title: string;
    chapters: readonly ReaderTocChapter[];
    /** 眼下第几页。 */
    page: number;
    onJump: (node: ReaderTocNode) => void;
}): ReactElement | null;
//# sourceMappingURL=ReaderContents.d.ts.map