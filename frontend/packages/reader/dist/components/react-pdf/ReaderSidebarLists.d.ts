import type { ReactElement } from "react";
import type { JumpPlace } from "../../shared/types/reader-jump.js";
import type { PdfOutlineNode } from "../../pdf/pdf-outline.js";
import { type ReaderIssueNav } from "../../hooks/use-reader-issues.js";
import type { ReaderRegion } from "../../shared/data/reader-regions.js";
export declare function ReaderBookmarkList({ scope, regions, currentPage, numPages, onJumpPage }: {
    scope: string;
    regions?: readonly ReaderRegion[];
    currentPage: number;
    numPages: number;
    onJumpPage: (page: number) => void;
}): ReactElement;
export declare function ReaderIssueList({ nav }: {
    nav: ReaderIssueNav;
}): ReactElement;
/** 这一页属于哪一节：目录里页码不超过它的最后一条。 */
export declare function sectionOf(outline: readonly PdfOutlineNode[], page: number): string;
/** 「去过」：最近跳过的地方（跳走前读到的、跳到的），同一页只留最新的，新的在前；点一条回到那一处，按住看一眼。 */
export declare function ReaderJumpList({ visited, outline, currentPage, onVisit }: {
    visited: readonly JumpPlace[];
    outline: readonly PdfOutlineNode[];
    currentPage: number;
    onVisit: (place: JumpPlace) => void;
}): ReactElement;
//# sourceMappingURL=ReaderSidebarLists.d.ts.map