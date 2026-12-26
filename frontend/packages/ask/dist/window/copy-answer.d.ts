/** 复制回答（2026-12-26，提问窗第三批）。两条路都给干净的字：
 * - 选一段按 ⌘C：公式还原成 TeX（KaTeX 画出来的字复制下来是重的），出处角标不带，列表、代码、表格的换行照旧；没有公式和角标的不管，照浏览器的。
 * - 回答底下的「复制」：Markdown 原文，只要回答（中途那句「我先翻一下」不要），公式统一写成 $…$ / $$…$$，出处记号不带。
 */
import { type RefObject } from "react";
import { type ProcessPart } from "./process-parts.js";
/** 一头落在公式里，就把整个公式算进来（切一半的公式读不回 TeX）。 */
export declare function wholeFormulas(range: Range): Range;
/** 公式换成 $…$（单独一行的用 display 写），角标拿掉。改的是抄下来的那份。 */
export declare function plainFormulas(box: Element, display?: (tex: string) => string): void;
/** 选区里有公式或角标才收拾；没有给 null，照浏览器的。 */
export declare function copyOf(range: Range): {
    text: string;
    html: string;
} | null;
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
