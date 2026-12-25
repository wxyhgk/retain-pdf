import { type ReactElement } from "react";
import type { ToolPictureKind } from "../../book/tool-pictures.js";
import type { ReaderInk } from "../../hooks/use-reader-ink.js";
export type InkPen = "pencil" | "danger" | "accent" | "ok" | "highlighter";
export type InkHeld = InkPen | "eraser";
export declare const INK_PENS: readonly string[];
export declare const INK_TOOLS: readonly {
    key: InkHeld;
    picture: ToolPictureKind;
    label: string;
    title?: string;
}[];
/** 画笔状态 → 手里是哪一支。以前还能选黄钢笔，现在没有了，存着黄的按红的算。 */
export declare function heldOf(ink: Pick<ReaderInk, "tool" | "color"> | null): InkHeld | null;
/** 拿起一支；已经在手里的放回去（null 也是放回去）。 */
export declare function pickTool(ink: ReaderInk, key: InkHeld | null): void;
/** 立着的一排：拿在手里的那支往上抽出来一截，再点一下放回去。 */
export declare function InkToolRow({ ink, titles, onPick }: {
    ink: ReaderInk;
    titles?: Partial<Record<InkHeld, string>>;
    onPick?: () => void;
}): ReactElement;
/** 上下滚动的书页上，鼠标就是手里那支笔；图还没下载好、浏览器不认时照旧是十字。 */
export declare function useToolCursor(ink: ReaderInk): string | undefined;
//# sourceMappingURL=InkTools.d.ts.map