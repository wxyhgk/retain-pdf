import type { Node as ProseMirrorNode } from '@milkdown/prose/model';
import { Plugin } from '@milkdown/prose/state';
/**
 * A block that opens when the caret comes into it (a formula's editor, a molecule's sheet), pasted or dropped: the
 * caret after it, not in it, as Notion leaves it. A paste ends with the caret at the end of what came in, which for
 * such a block is in its text, and it opened at once over what one was doing.
 * (Milkdown's clipboard plugin dispatches the paste without ProseMirror's `uiEvent`: the DOM event is what says it.)
 */
export declare function caretPastPasted(opensOnCaret: (node: ProseMirrorNode) => boolean): Plugin;
/**
 * A table or a block of code that ends what is pasted (columns, a sheet's or a page's table, Markdown ending in a
 * fence, code from VS Code): the caret in the line after it, one made if there is none, as Google Docs leaves it.
 * A paste ends with the caret at the end of what came in, which for these is their last cell or line: words typed on
 * went into the cell, and a second table pasted went over the first from there. Pasted where the caret already was in
 * a table or code (cells into the cells, smart-paste.ts; lines into code), the caret stays.
 */
export declare function caretPastPastedBlocks(): Plugin;
/** caretPastPastedBlocks for an editor: the article's and the AI's input. */
export declare const caretPastPastedBlocksPlugin: import("@milkdown/utils").$Prose;
