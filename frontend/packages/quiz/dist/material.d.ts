import type { QuizPane } from "./types.js";
export type MaterialBlock = {
    ref: string;
    page: number;
    text: string;
    heading?: boolean;
};
export type Material = {
    blocks: MaterialBlock[];
    /** 考的是哪几块；别的是上下文。 */
    focus: string[];
    /** 用户选的那几个字（没选是空的）。 */
    selection: string;
    pane: QuizPane;
};
/** blocks 是整本书按阅读顺序排好的（页眉页脚去掉）。点在标题上时考它底下的两块。一块都对不上是 null。 */
export declare function buildMaterial(blocks: readonly MaterialBlock[], focus: readonly string[], options: {
    selection?: string;
    pane: QuizPane;
}): Material | null;
