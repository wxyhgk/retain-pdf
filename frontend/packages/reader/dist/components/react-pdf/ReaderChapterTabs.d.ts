import { type ReactElement } from "react";
import type { ReaderTocChapter, ReaderTocNode } from "../../shared/content/reader-toc.js";
/** 多于这么多章，离得远的收成薄片；薄片最多画这么多，再多隔几章画一片。 */
export declare const TABS_ALL_NAMED = 16;
export declare const TABS_MOST = 40;
/** 画哪几张、哪几张写字。 */
export declare function chapterTabs(chapters: readonly ReaderTocChapter[], currentId: string | null): {
    mark: string;
    name: string;
    chapter: ReaderTocChapter;
    thin: boolean;
    current: boolean;
}[];
export declare function ReaderChapterTabs({ chapters, current, page, tucked, onJump }: {
    chapters: readonly ReaderTocChapter[];
    current: {
        chapterId: string | null;
        nodeId: string | null;
    };
    /** 眼下第几页（量书页左边还空多少）。 */
    page: number;
    /** 一直收着（「书本」的桌面左边摆着台灯、便签）。 */
    tucked?: boolean;
    onJump: (node: ReaderTocNode) => void;
}): ReactElement;
//# sourceMappingURL=ReaderChapterTabs.d.ts.map