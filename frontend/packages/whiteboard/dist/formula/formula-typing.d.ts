import { type LatexEdit } from "../math/latex-assist.js";
export declare function applyTextEdit(text: string, edit: LatexEdit): string;
/** 贴进来的公式常带着外面的 `$$…$$`、`\[…\]`：去掉，只留里面的。没配对的（打到一半）不动。 */
export declare function bareTex(text: string): string;
/** 按 Tab：跳进后面下一个 `{}`；没有空了就跳出光标所在的这一层 `{}`；都没有是 null（照常离开输入框）。 */
export declare function planTab(tex: string, caret: number): LatexEdit | null;
