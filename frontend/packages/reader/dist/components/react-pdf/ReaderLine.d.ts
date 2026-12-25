import { type ReactElement, type ReactNode } from "react";
import type { PdfOutlineNode } from "../../pdf/pdf-outline.js";
import { type ReaderHudBook, type ReaderHudSpread } from "./ReaderDisplayTools.js";
import type { ReaderFinderTab } from "./ReaderFinder.js";
import { type ReaderWorkspaceMode, type ReaderWorkspaceTabsProps } from "./ReaderWorkspaceTabs.js";
import type { ReaderAssistantPanel } from "./reader-assistant-types.js";
/** 四个角（ReaderCorners）收的是同一份。 */
export type ReaderLineProps = ReaderWorkspaceTabsProps & {
    /** 书签按这本书存（和阅读位置同一个 scope）。 */
    bookmarkScope: string;
    spread: ReaderHudSpread;
    book: ReaderHudBook;
    /** 开着哪个面板。 */
    panel: ReaderAssistantPanel | null;
    /** 左栏（搜索、书签、待改）。 */
    finder: {
        open: ReaderFinderTab | null;
        onToggle: () => void;
        issueCount: number;
    };
    /** 目录卡（书页区左缘）。 */
    toc: {
        open: boolean;
        onToggle: () => void;
        bookmarks: readonly PdfOutlineNode[];
        onJumpPage: (page: number) => void;
        onJumpBlock: (itemId: string) => void;
    };
    /** 顶上那一小条里跟在进度后面的（改了译文还没排进 PDF）。 */
    notice?: ReactNode;
};
/** 只写当前的看法，点一下换下一种（不能用的跳过去）。 */
export declare function nextWorkspace(mode: ReaderWorkspaceMode, disabled: (id: ReaderWorkspaceMode) => boolean): ReaderWorkspaceMode;
export declare function ReaderLine(props: ReaderLineProps): ReactElement;
//# sourceMappingURL=ReaderLine.d.ts.map