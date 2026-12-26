import { type EditorState, type Transaction } from '@milkdown/prose/state';
import type { EditorView } from '@milkdown/prose/view';
import type { LatexEdit } from '../latex-assist.js';
import { type FormulaSource } from './source.js';
import { type LiveRange } from './state.js';
/** The steps the inline formula's keys, clicks and commands dispatch: a source drawn as a formula, a formula opened as its source. */
export declare function collapseMath(state: EditorState, plan: {
    from: number;
    to: number;
    value: string;
    cursor: number;
}): Transaction | null;
export declare function applyExpand(view: EditorView, pos: number, caret: 'start' | 'end'): boolean;
export declare function finishLiveMath(view: EditorView, live: LiveRange): boolean;
/** The caret just past an open formula's closing `$`, its source left as text. */
export declare function leaveLiveMath(view: EditorView, live: LiveRange): boolean;
/**
 * Types the closing `$`, then turns `$…$` into the formula as a step of its
 * own, so that undo first gives back the text as typed. `armNext`: the `$`
 * may also open the next formula.
 */
export declare function closeTypedFormula(view: EditorView, plan: {
    from: number;
    to: number;
    value: string;
}, armNext: boolean): boolean;
/** Types an edit of a formula's text into the document. */
export declare function applyFormulaEdit(view: EditorView, source: FormulaSource, edit: LatexEdit): void;
/**
 * A new inline formula where the caret is, being written: `$$` with the caret between them, as typing them makes one
 * (the 行内公式 of the slash menu, ⌘⇧E). What was selected becomes its source. False where none can go (in code).
 */
export declare function insertInlineFormula(view: EditorView): boolean;
