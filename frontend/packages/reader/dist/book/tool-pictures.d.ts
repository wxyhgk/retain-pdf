export type ToolPictureKind = "pen" | "pencil" | "highlighter" | "eraser";
/** stand：立着，笔尖朝上；held：拿在手里，笔尖在左下。 */
export type ToolPictureView = "stand" | "held";
/** 画一支笔，rgb 是笔身的颜色（只有钢笔认）。 */
export declare function drawTool(canvas: HTMLCanvasElement, kind: ToolPictureKind, view: ToolPictureView, rgb: readonly number[]): Promise<void>;
export declare function toolCursor(kind: ToolPictureKind, rgb: readonly number[]): Promise<string>;
//# sourceMappingURL=tool-pictures.d.ts.map