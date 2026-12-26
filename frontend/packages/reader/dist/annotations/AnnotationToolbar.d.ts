import type { ReactElement } from "react";
import type { RulerFilter } from "../shared/content/reader-ruler.js";
export declare const FILTER_NAMES: Record<RulerFilter, string>;
export declare function AnnotationToolbar({ total, empty, filters, query, onQuery, filter, onFilter, copied, onCopy, onDownload, pinned, onPin }: {
    total: number;
    /** 眼前一条都没有：没东西可复制、下载。 */
    empty: boolean;
    /** 有哪几种可挑；只有一种就不列。 */
    filters: readonly RulerFilter[];
    query: string;
    onQuery: (query: string) => void;
    filter: RulerFilter;
    onFilter: (filter: RulerFilter) => void;
    copied: boolean;
    onCopy: () => void;
    onDownload: () => void;
    /** 笔记固定在书页右边没有；onPin 固定上或取消，窗口放不下时不给。 */
    pinned?: boolean;
    onPin?: () => void;
}): ReactElement;
//# sourceMappingURL=AnnotationToolbar.d.ts.map