import { type EditorState, type Transaction } from '@milkdown/prose/state';
/**
 * Notion's keys for whole blocks:
 * - Esc selects the block being written in (then ↑↓, ⇧↑↓, ⌫ as with blocks
 *   picked from the margin; Esc or ↩ goes back to writing);
 * - ⌘⇧↑ / ⌘⇧↓ move the block (or the selected blocks) past their neighbour;
 * - ⌘D puts a copy of it under it;
 * - `[] ` at the start of a paragraph makes it a to-do;
 * - ⌫ at the start of a list item makes it a line again;
 * - ⌘A selects the text of the block being written in, and pressed again everything;
 * - `[text](url)` typed makes a link.
 * The keys are bound in the RetainNote (src/retainnote/editor/block-key-plugins.ts). A block is what the margin and the block menu take as one: a list item,
 * a quote or a table whole, otherwise the block at the top of the page.
 */
export type Dispatch = (tr: Transaction) => void;
/** Moves the blocks in hand past the block before (-1) or after (1) them, keeping what is selected. */
export declare function moveBlocks(state: EditorState, direction: -1 | 1, dispatch?: Dispatch): boolean;
/** Puts a copy of the blocks in hand under them; what was selected is then selected in the copy. */
export declare function duplicateBlocks(state: EditorState, dispatch?: Dispatch): boolean;
/**
 * ⇧↑ (or ⇧↓) with the selection's head on the first (or last) line of its
 * block, as SiYuan has it: the head to the block's start (end); pressed
 * there, the blocks the selection is in, selected as blocks, which the next
 * ⇧↑ grows block by block. Without this the selection went on line by line
 * into the blocks above, as text.
 */
export declare function growIntoBlocks(state: EditorState, direction: -1 | 1, atEdgeLine: boolean, dispatch?: Dispatch): boolean;
/** Selects the block being written in, as a click in its margin does. */
export declare function selectBlockInHand(state: EditorState, dispatch?: Dispatch): boolean;
/** `[] `, `[ ] ` or `[x] ` at the start of a paragraph: a to-do (in a list item, that item becomes one). */
export declare function todoInputRule(state: EditorState, match: RegExpMatchArray, start: number, end: number): Transaction | null;
/** ⌫ at the start of a list item: the item is a line again (one level out, if it is in another item), not joined to the one above. */
export declare function unlistAtStart(state: EditorState, dispatch?: Dispatch): boolean;
/**
 * ⌘A: the text of the block being written in; if that is all selected already
 * (or there is none), every block, selected as blocks (as SiYuan has it), not
 * all the text highlighted.
 */
export declare function selectTextblock(state: EditorState, dispatch?: Dispatch): boolean;
/** `[text](url)` just typed: the text, linked (`![alt](src)`, an image, is left to the image rule). */
export declare function linkInputRule(state: EditorState, match: RegExpMatchArray, start: number, end: number): Transaction | null;
/**
 * A click below the last block, as in Notion: the caret goes into an empty
 * paragraph at the end, the one there if the last block is one, a new one
 * otherwise.
 */
export declare function writeAtEnd(state: EditorState, dispatch?: Dispatch): boolean;
