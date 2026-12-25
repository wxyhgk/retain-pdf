import { type ReactElement } from "react";
export declare function ReaderPageNumber({ currentPage, pageTo, numPages, onGoToPage }: {
    currentPage: number;
    /** 书本摊开两页时右边那一页。 */
    pageTo?: number;
    numPages: number;
    onGoToPage?: (page: number) => void;
}): ReactElement;
//# sourceMappingURL=ReaderPageNumber.d.ts.map