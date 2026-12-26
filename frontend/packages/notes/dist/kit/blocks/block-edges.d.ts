import type { MilkdownPlugin } from '@milkdown/ctx';
import type { Node as ProseNode } from '@milkdown/prose/model';
import { type EditorState, type Transaction } from '@milkdown/prose/state';
import type { EditorView } from '@milkdown/prose/view';
type Dispatch = (tr: Transaction) => void;
/** A block that is not text being written: a figure, a table, columns, code or a formula. */
export declare function holdsNoProse(node: ProseNode): boolean;
/**
 * ⌫ at the start of a line after a figure, a table, code or a formula: an
 * empty line goes and that block is selected; a line with text only goes to
 * that block. Never merged into it (prose into code, or a press to select an
 * image and another to delete it with the empty line still there).
 */
export declare function backspaceAfterBlock(state: EditorState, dispatch?: Dispatch): boolean;
/** ⌦ at the end of a line before a figure, a table, code or a formula: as ⌫ after one. */
export declare function deleteBeforeBlock(state: EditorState, dispatch?: Dispatch): boolean;
/**
 * ⌫ at the start of the first line in a quote or a callout (a container that `liftsAtStart`: containers.ts): that line
 * goes out in front of it, not into the line above.
 */
export declare function liftOutAtStart(state: EditorState, dispatch?: Dispatch): boolean;
/** ⌫ at the start of a heading: a line of text, in one press (not a bigger heading, then another). */
export declare function headingToText(state: EditorState, dispatch?: Dispatch): boolean;
/**
 * ↩ on an empty line in the middle of a quote, a callout or a toggle (a container that `keepsEmptyLines`:
 * containers.ts): a new line there, not the block split in two.
 */
export declare function enterInsideHolder(state: EditorState, dispatch?: Dispatch): boolean;
/**
 * ↑ or ↓ into a code block from the line next to it: on its nearest line, as
 * far across as the caret was (as SiYuan keeps it), not where its editor's
 * caret last was, nor past the code.
 */
export declare function intoCode(direction: -1 | 1): (state: EditorState, dispatch?: Dispatch, view?: EditorView) => boolean;
/** Before the editor's own keys (Milkdown's ⌫ joins into the block above first). */
export declare const blockEdgePlugin: MilkdownPlugin;
export {};
