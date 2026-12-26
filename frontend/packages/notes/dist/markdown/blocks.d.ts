/** One block of a body as it was written: its bytes and where they are. (原在 packages/document/types.ts。) */
export type MarkdownBlockSlice = {
    readonly kind: string;
    readonly raw: string;
    readonly start: number;
    readonly end: number;
};
/** Parses a body without treating a leading thematic break as frontmatter. */
export declare function parseMarkdownBodyBlocks(body: string): MarkdownBlockSlice[];
/**
 * A body's blocks, from those of the body before an edit to it: only from
 * the block before the change to the block after it is cut again; the rest
 * are the ones before, moved by what the edit added or took away. The block
 * after the change has to come out as it was, or the change reaches further
 * (a fence opened, say) and the whole is cut again. As parseMarkdownBodyBlocks.
 */
export declare function reparseBodyBlocks(before: {
    body: string;
    blocks: readonly MarkdownBlockSlice[];
}, body: string): MarkdownBlockSlice[];
