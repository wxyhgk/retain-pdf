import { type ReactElement } from "react";
import type { ReaderTocChapter } from "../../shared/content/reader-toc.js";
export declare function usePageRuler({ currentPage, numPages, chapters, bookmarkScope, onGoToPage, onTouch }: {
    currentPage: number;
    numPages: number;
    chapters: readonly ReaderTocChapter[];
    bookmarkScope: string;
    onGoToPage?: (page: number) => void;
    /** 手指点页码先问这里：返回 true 就不变输入框（栏收着时先展开）。 */
    onTouch?: () => boolean;
}): {
    number: ReactElement;
    ruler: ReactElement | null;
};
//# sourceMappingURL=use-page-ruler.d.ts.map