import { Slice, type NodeType } from '@milkdown/prose/model';
import type { EditorView } from '@milkdown/prose/view';
/**
 * Formulas in pasted text: `$…$`, `\(…\)`, `\[…\]` and `$$…$$` written as text (an AI answer, a web page) become
 * formulas; a paragraph that is only a display formula becomes a formula block.
 */
/** `display` marks a formula written with display delimiters (`\[…\]`, `$$…$$`). */
export type InlineMathPiece = {
    kind: 'text';
    text: string;
} | {
    kind: 'math';
    value: string;
    display?: boolean;
};
/**
 * Pair formulas inside one pasted run: `\(…\)`, `\[…\]` and `$$…$$` first,
 * then `$…$` in the text between them. Returns null when nothing closes.
 */
export declare function splitInlineMath(text: string): InlineMathPiece[] | null;
/**
 * HTML paste keeps formulas as text. Close `$...$` pairs the same way a typed
 * `$` does, and `\(…\)`, `\[…\]`, `$$…$$` as well. A top-level paragraph that
 * holds only a display formula becomes a LaTeX block.
 */
export declare function expandInlineMathSlice(slice: Slice, math: NodeType): Slice | null;
/** HTML pasted into prose: its formulas written as text made formulas (`expandInlineMathSlice`). Whether it was taken. */
export declare function pasteInlineMath(view: EditorView, event: ClipboardEvent, slice: Slice): boolean;
