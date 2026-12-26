/** 复制回答（2026-12-26，提问窗第三批）。两条路都给干净的字：
 * - 选一段按 ⌘C：公式还原成 TeX（KaTeX 画出来的字复制下来是重的），出处角标不带，列表、代码、表格的换行照旧；没有公式和角标的不管，照浏览器的。
 * - 回答底下的「复制」：Markdown 原文，只要回答（中途那句「我先翻一下」不要），公式统一写成 $…$ / $$…$$，出处记号不带。
 */
import { type RefObject } from "react";
import { type ProcessPart } from "./process-parts.js";
/** 复制时不带的：出处角标。 */
export declare const CITE = ".ask-cite, .ask-cite-missing";
/** 窗口里选一段按 ⌘C。 */
export declare function useCleanCopy(root: RefObject<HTMLElement | null>): void;
/** 「复制」给的字。 */
export declare function answerMarkdown(parts: readonly ProcessPart[]): string;
export declare function useCopyAnswer(): {
    copied: boolean;
    empty: boolean;
    copy: () => void;
};
/** 「导出成 Markdown」：和「复制」一样的字，存成文件。 */
export declare function useSaveAnswer(): () => void;
