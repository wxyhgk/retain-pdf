import type { ReactElement } from "react";
import type { ReaderIssueNav } from "../hooks/use-reader-issues.js";
import type { ReaderFinderState } from "./use-reader-finder.js";
import type { PdfOutlineNode } from "../pdf/pdf-outline.js";
import type { JumpJournal } from "./use-jump-journal.js";
export declare function ReaderFinderArea({ state, bookmarkScope, issues, journal, outline }: {
    state: ReaderFinderState;
    /** 书签按这本书存（和阅读位置同一个 scope）；空的就没有「书签」页签。 */
    bookmarkScope: string;
    /** 待处理（阅读页拿的那一份）；没有就没有这个页签。 */
    issues: ReaderIssueNav;
    /** 足迹：「去过」页签列它（2026-11-30）。 */
    journal: JumpJournal;
    /** PDF 目录：「去过」里写那一页在哪一节。 */
    outline: readonly PdfOutlineNode[];
}): ReactElement | null;
//# sourceMappingURL=ReaderFinderArea.d.ts.map