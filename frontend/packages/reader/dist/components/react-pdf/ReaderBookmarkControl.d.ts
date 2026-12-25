import type { ReaderRegion } from "../../shared/data/reader-regions.js";
export type ReaderBookmarkControlProps = {
    scope: string;
    currentPage: number;
    /** 书本摊开两页时，眼前右边那一页：两页里有一页夹了书签就算。 */
    pageTo?: number;
    numPages: number;
    regions?: readonly ReaderRegion[];
    /** 在「更多」里：一行，写名字；点了收起来。 */
    close?: () => void;
};
/** 书签图标：加过书签的页填实。 */
export declare function BookmarkMark({ filled }: {
    filled: boolean;
}): import("react").JSX.Element;
export declare function ReaderBookmarkControl({ scope, currentPage, pageTo, numPages, regions, close }: ReaderBookmarkControlProps): import("react").JSX.Element;
//# sourceMappingURL=ReaderBookmarkControl.d.ts.map