import type { ReactElement } from "react";
import type { ReaderAnnotationFilter } from "../shared/content/reader-annotations.js";
/** 超过这么多条才出搜索和筛选。 */
export declare const SEARCH_FROM = 10;
export declare function AnnotationToolbar({ total, query, onQuery, filter, onFilter, copied, onCopy, onDownload }: {
    total: number;
    query: string;
    onQuery: (query: string) => void;
    filter: ReaderAnnotationFilter;
    onFilter: (filter: ReaderAnnotationFilter) => void;
    copied: boolean;
    onCopy: () => void;
    onDownload: () => void;
}): ReactElement;
//# sourceMappingURL=AnnotationToolbar.d.ts.map