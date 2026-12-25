import { CaptureUpdateAction } from "@excalidraw/excalidraw";
import type { BoardElement, BoardImage, SourceRef } from "./board-doc.js";
import { type FormulaImage } from "./formula.js";
/** Helvetica：用系统字体，中文也不下载字体。 */
export declare const BOARD_FONT = 2;
export declare const INKS: readonly [{
    readonly color: "#1d1d1f";
    readonly label: "墨";
}, {
    readonly color: "#8e8e93";
    readonly label: "灰";
}, {
    readonly color: "#c0392b";
    readonly label: "朱";
}];
export declare function make(skeletons: unknown[]): BoardElement[];
export declare function bumped(element: BoardElement, change: Partial<BoardElement>): BoardElement;
/** 「↖ 第 N 页」：不用 Excalidraw 的链接——那样会多一个改不了颜色的蓝色小图标。点它由 ReadingBoard 认。 */
export declare function sourceLabel(source: SourceRef, x: number, y: number, group: string): unknown;
export declare function quoteElements(text: string, source: SourceRef, width: number, x: number, y: number): BoardElement[];
export declare function pictureElements(fileId: string, w: number, h: number, source: SourceRef, x: number, y: number): BoardElement[];
export declare function formulaElements(tex: string, color: string, image: FormulaImage, source: SourceRef | undefined, x: number, y: number, scale?: number): BoardElement[];
/** 改一条公式的字或颜色；用户拉大过的话保持同样的放大倍数。 */
export declare function redrawFormula(element: BoardElement, change: {
    tex?: string;
    color?: string;
}): Promise<{
    element: BoardElement;
    image: FormulaImage;
} | null>;
/** 存着的板 → Excalidraw 要的图片：截图原样，公式按 TeX 重排（排不出来的留着空框，字还在）。 */
export declare function boardFiles(elements: readonly BoardElement[], images: Record<string, BoardImage>): Promise<{
    elements: BoardElement[];
    files: FormulaImage["file"][];
}>;
export { CaptureUpdateAction };
