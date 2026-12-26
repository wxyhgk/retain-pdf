import { Fragment, Slice, type Schema } from '@milkdown/prose/model';
import type { EditorView } from '@milkdown/prose/view';
/** Blocks as one line of words: each block's own, one under another (line breaks between). */
export declare function blocksAsLine(content: Fragment, schema: Schema): Fragment;
/**
 * `slice` put in as the rules above say, when the caret is in a table's cell or a heading; false for anywhere else
 * (the clipboard's own handling then).
 */
export declare function placePasted(view: EditorView, slice: Slice): boolean;
/**
 * Blocks pasted, from a page or an AI's answer: a heading, code, a formula or a block drawn whole at either end is
 * closed there (pasted as a block, the line split round it), not run into the line it is pasted into. One block alone
 * is left open (words from inside a heading or code are words).
 */
export declare function closeWholeEnds(slice: Slice): Slice;
