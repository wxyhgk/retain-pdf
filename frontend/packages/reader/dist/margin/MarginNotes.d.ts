import { type ReactElement } from "react";
import type { ReaderContributions, ReaderPageLayer } from "../extensions/registry.js";
import type { ReaderMarginEntry, ReaderPageLayerProps } from "../extensions/types.js";
/** 这一页的旁注，按高低排；对照时只写在它自己那一栏旁边，只看一栏时两栏的都写。 */
export declare function marginOnPage(entries: readonly ReaderMarginEntry[], page: number, pane: ReaderPageLayerProps["pane"], single: boolean): ReaderMarginEntry[];
export declare function MarginNotes({ entries, height, width, names }: {
    entries: readonly ReaderMarginEntry[];
    width: number;
    height: number;
    /** 右边尺子旁边写着重点的名字：让出一条。 */
    names?: boolean;
}): ReactElement;
/** 几个扩展给的旁注合成一层；谁都没给就没有这一层。pinned：钉在右边，对照时两栏的都写在译文那一栏外面。 */
export declare function marginLayer(contributions: ReaderContributions, single: boolean, pinned?: boolean): ReaderPageLayer[];
//# sourceMappingURL=MarginNotes.d.ts.map