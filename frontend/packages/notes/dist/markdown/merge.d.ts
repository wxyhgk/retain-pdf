import { type MarkdownBlockSlice } from './blocks.js';
export type MarkdownBodyMerge = {
    /** Body assembled in the order emitted by the editor. */
    readonly body: string;
    /** Semantically unchanged blocks restored from the original source. */
    readonly retainedBlocks: number;
    /** New or changed blocks accepted from the editor. */
    readonly changedBlocks: number;
};
/**
 * For each of the edited body's blocks, the original block it means the
 * same as (its index there), or null for one that is new or changed: the
 * same lining up the merge below makes.
 */
export declare function alignBodyBlocks(originalBlocks: readonly MarkdownBlockSlice[], editedBlocks: readonly MarkdownBlockSlice[]): (number | null)[];
/**
 * Keeps byte-exact source for semantically unchanged top-level Markdown blocks.
 * Crepe output is used only for blocks that were inserted or genuinely edited,
 * and the whole always means what the editor shows: where a kept block would
 * read differently next to an edited one (two lists running together, say),
 * it is written the editor's way too.
 */
export declare function mergeMarkdownBody(originalBody: string, editedBody: string): MarkdownBodyMerge;
