import { type MarkdownBlockSlice } from './blocks.js';
/** How a stretch of the three versions changed: not at all, only on one side, the same on both, or differently on each. */
export type ChunkKind = 'unchanged' | 'mine' | 'theirs' | 'both-same' | 'conflict';
/** One stretch, aligned across the three versions. */
export type Chunk<T> = {
    kind: ChunkKind;
    base: T[];
    mine: T[];
    theirs: T[];
};
/**
 * For each item of `a`, the index of the item of `b` it is matched with (the longest common subsequence, by `key`),
 * or -1. The common head and tail first: most changes touch a few places.
 */
export declare function matchAnchors(a: readonly string[], b: readonly string[]): number[];
/**
 * The three versions in stretches (after ArcMD's NewSession): the units unchanged on all three, and between them what
 * changed, by whom. Units are compared by `key`. Without a base (`base` empty, both others not), the units mine and
 * theirs have in common stand for it, so what they share is not one big conflict.
 *
 * Unlike ArcMD (and diff3), changes that only touch (the author's to a paragraph, the disk's to the next) are not a
 * conflict: only changes to the same base units, or two insertions at one place, are.
 */
export declare function mergeChunks<T>(base: readonly T[], mine: readonly T[], theirs: readonly T[], key: (unit: T) => string): Chunk<T>[];
/** A Markdown unit: a top-level block, or a list's item; where it came from, to join it to what follows as written. */
export type MarkdownUnit = {
    /** What it says, for comparing: its text without the blank lines round it. */
    key: string;
    /** Its text as written, the line breaks after it too. */
    text: string;
    /** A list's item: what goes between its list's items (a line break, or a blank line for a loose list); else null. */
    inner: string | null;
    /** Which version it is from (0 base, 1 mine, 2 theirs) and where in it. */
    from: number;
    at: number;
};
/**
 * A Markdown body in the units it is merged by: its top-level blocks (a fenced code block, a display formula, a
 * table, whole), a list in its items; each with the line breaks after it, the first with what is before it too.
 * Joined in order they are the body as written.
 */
export declare function markdownUnits(body: string, from?: number, blocks?: readonly MarkdownBlockSlice[]): MarkdownUnit[];
/** `joined`：两边改的不是同一处，都收进来了；`both`：同一处两边都改过，上下都留着。 */
export type NoteMix = 'joined' | 'both';
/**
 * 一条笔记两边都改了：不同的地方各收各的；同一处都改了的，别处的在上、自己的在下，两份都留。
 * mix 是 null 时别处的改动本来就在自己写的里面，没多出东西。
 */
export declare function mergeNote(base: string, mine: string, theirs: string): {
    body: string;
    mix: NoteMix | null;
};
