import { type ReactElement } from "react";
import type { ReaderMenuContext, ReaderMenuItem } from "../../extensions/types.js";
export type ReaderPageSelection = {
    /** 收拾过的字。 */
    text: string;
    page: number;
    pane: "source" | "translated";
    /** 选区开头所在的文字层（给扩展的右键项认是哪一页）。 */
    layer: Element;
};
/** 现在书页上选着的字（pdf.js 文字层、HTML 页的两层，page-selection.ts）；没选着、选的不是书页上的字是 null。 */
export declare function readPageSelection(selection?: Selection | null): ReaderPageSelection | null;
/** 写剪贴板：先用 clipboard API；不行（局域网 http 打开的页面没有）就让浏览器复制现在的选区，copy 事件里换成收拾过的字。 */
export declare function copySelectionText(text: string): Promise<boolean>;
/** 复制书页上选的字，复制成了记进「最近复制」（右边的尺子里）。 */
export declare function copyPicked({ text, page, pane }: Pick<ReaderPageSelection, "text" | "page" | "pane">): Promise<boolean>;
/** 右键时选着书页上的字：菜单最上面的「复制」（「高亮这段」「批注这段」「问这段」是扩展的，跟在后面）。 */
export declare function selectionMenuItems(): ReaderMenuItem[];
/** 松手时：选区的头或尾在行内公式里，就撑到整个公式。改了返回 true。 */
export declare function snapSelectionToFormulas(selection: Selection | null): boolean;
export declare function ReaderSelectionLayer({ menuItemsAt }: {
    /** 扩展的右键项（取标了 inSelectionBar 的放进浮条）。 */
    menuItemsAt: (context: ReaderMenuContext) => readonly ReaderMenuItem[];
}): ReactElement;
//# sourceMappingURL=ReaderSelectionLayer.d.ts.map