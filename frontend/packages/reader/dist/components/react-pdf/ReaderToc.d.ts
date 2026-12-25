import { type ReactElement } from "react";
import type { PdfOutlineNode } from "../../pdf/pdf-outline.js";
import { type ReaderTocChapter } from "../../shared/content/reader-toc.js";
/** 这本书的章和节：有 PDF 书签按书签，没有按认出的标题。目录、左边的 ReaderContents、尺子上的章用同一份。 */
export declare function useReaderChapters(bookmarks: readonly PdfOutlineNode[]): ReaderTocChapter[];
export declare function ReaderToc({ bookmarks, onJumpPage, onJumpBlock, pinned, docked, onPinChange, called, onCalledChange, tucked, tabs }: {
    /** PDF 自带的书签（有就按它列）。 */
    bookmarks: readonly PdfOutlineNode[];
    onJumpPage: (page: number) => void;
    /** 按标题来的目录跳到那一块。 */
    onJumpBlock: (itemId: string) => void;
    /** 固定了（卡片顶上的图钉）：卡片一直开着。 */
    pinned?: boolean;
    /** 固定成实占的一栏（屏够宽时阅读页把它摆进中间工作区最左边）：不画书签，只画卡片的内容。 */
    docked?: boolean;
    /** 点图钉；浮着固定时在卡片里按 Esc 是 false。 */
    onPinChange?: (pinned: boolean) => void;
    /** 左上角（手机在「更多」里）的「目录」叫出来的：卡片开着，点别处、按 Esc、跳过去就收。 */
    called?: boolean;
    onCalledChange?: (called: boolean) => void;
    /** 章节书签一直收成窄边（「书本」）。 */
    tucked?: boolean;
    /** 画不画章节书签：书页左边写着整本目录时（ReaderContents）不画。 */
    tabs?: boolean;
}): ReactElement | null;
//# sourceMappingURL=ReaderToc.d.ts.map