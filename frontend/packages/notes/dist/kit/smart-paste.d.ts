import type { MilkdownPlugin } from '@milkdown/ctx';
/** The cells of the clipboard: an HTML table's, or columns of text (one line of them too); null for none. */
export declare function clipboardCells(html: string, text: string): string[][] | null;
/**
 * A table or code ending what is pasted (here, by the clipboard's own handling): the caret on after it.
 * In a table's cell, in a heading, and at the ends of what is pasted: fitted to where it goes (clipboard/fit.ts).
 */
export declare const smartPastePlugins: MilkdownPlugin[];
