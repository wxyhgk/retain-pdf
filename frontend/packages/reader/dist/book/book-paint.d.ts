import type { ReaderBookPaint } from "../extensions/types.js";
import { type PlacedNote } from "./book-notes.js";
import type { PageRect } from "../pdf/selection-bands.js";
/** 书页内容在整张纸里占的那一块（比例）：大小和书不一样的页居中放，四周留白。 */
export type PaperBox = {
    x: number;
    y: number;
    w: number;
    h: number;
};
/** 一页上要画的全部；key 一样就不用重画。 */
export type BookMarks = {
    paints: readonly ReaderBookPaint[];
    /** 贴在这一页上的便签：盖住底下的字（stage 把它们的位置交给书页的材质）。 */
    notes?: readonly PlacedNote[];
    selection?: {
        rects: readonly PageRect[];
        tone: "pick" | "mark";
        ends?: boolean;
    } | null;
    key: string;
};
/** color：笔迹颜色的名字 → 能画的颜色（跟着皮肤）。 */
export declare function paintMarks(ctx: CanvasRenderingContext2D, box: PaperBox, marks: BookMarks, color: (name: string) => string): void;
//# sourceMappingURL=book-paint.d.ts.map