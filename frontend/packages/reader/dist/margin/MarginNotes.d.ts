import { type ReactElement } from "react";
import type { ReaderContributions, ReaderPageLayer } from "../extensions/registry.js";
import type { ReaderMarginEntry } from "../extensions/types.js";
export declare function MarginNotes({ entries, height, width, names, onListed }: {
    entries: readonly ReaderMarginEntry[];
    width: number;
    height: number;
    /** 右边尺子旁边写着重点的名字：让出一条。 */
    names?: boolean;
    /** 笔记单子开着：字都在单子里，页边只留号码，点号码在单子里指给你看。 */
    onListed?: (key: string) => void;
}): ReactElement;
/** 几个扩展给的旁注合成一层；谁都没给就没有这一层。pinned：钉在右边，对照时两栏的都写在译文那一栏外面。 */
export declare function marginLayer(contributions: ReaderContributions, single: boolean, pinned?: boolean): ReaderPageLayer[];
//# sourceMappingURL=MarginNotes.d.ts.map