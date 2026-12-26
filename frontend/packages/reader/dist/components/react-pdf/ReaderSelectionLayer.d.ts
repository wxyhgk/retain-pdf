import { type ReactElement } from "react";
import type { ReaderMenuContext, ReaderMenuItem } from "../../extensions/types.js";
/** 松手时：选区的头或尾在行内公式里，就撑到整个公式。改了返回 true。 */
export declare function snapSelectionToFormulas(selection: Selection | null): boolean;
export declare function ReaderSelectionLayer({ menuItemsAt }: {
    /** 扩展的右键项（取标了 inSelectionBar 的放进浮条）。 */
    menuItemsAt: (context: ReaderMenuContext) => readonly ReaderMenuItem[];
}): ReactElement;
//# sourceMappingURL=ReaderSelectionLayer.d.ts.map