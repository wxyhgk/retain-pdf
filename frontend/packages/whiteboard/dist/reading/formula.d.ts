import type { FontSizeKey } from "../layout/measure.js";
export declare const INK = "#1d1d1f";
export type FormulaData = {
    kind: "formula";
    tex: string;
    size: FontSizeKey;
    color?: string;
};
export declare function formulaData(element: {
    type: string;
    customData?: Record<string, unknown>;
} | null | undefined): FormulaData | null;
/** 图片编号：同一条公式同一个颜色是同一张。局域网 http 打开的页面没有 crypto.subtle，自己算一个短的（两路 FNV-1a）。 */
export declare function formulaImageId(tex: string, size: FontSizeKey, color: string): string;
export type FormulaImage = {
    w: number;
    h: number;
    file: {
        id: string;
        mimeType: string;
        dataURL: string;
        created: number;
    };
};
/** 排不出来时抛错，message 是 MathJax 说的原因。 */
export declare function renderFormula(tex: string, size?: FontSizeKey, color?: string): Promise<FormulaImage>;
