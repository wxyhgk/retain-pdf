import { type EditorState, type Transaction } from '@milkdown/prose/state';
/**
 * A pipe row typed as a line, `| 交互路径 | 单帧构建 (P50) |`, and ↩ at its end: a table with that row as its header
 * and one empty row under it, the caret in that row's first cell. The cells keep their marks; `\|` is a pipe in a cell;
 * a row of `---` only (the separator typed first) makes an empty header.
 */
/**
 * The cells of a pipe row, as [from, to) offsets into `line` with the spaces round each trimmed off; null when it is
 * not one. It starts with `|` (spaces before it aside); a closing `|` may be left off when there are two pipes at
 * least; it has two cells at least. An escaped pipe (`\|`) does not divide.
 */
export declare function splitPipeCells(line: string): Array<[number, number]> | null;
/** A cell of a separator row: `---`, `:--`, `--:`, `:-:` (two dashes at least). */
export declare function isPipeRuleCell(text: string): boolean;
/**
 * ↩ at the end of a paragraph that is a pipe row: the transaction making it a table (the caret in the first cell of
 * its empty row), or null. Where a table may not go (in a list item's first line, a heading), nothing.
 */
export declare function pipeTableEnter(state: EditorState): Transaction | null;
