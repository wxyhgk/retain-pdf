import type { Node as ProseNode } from '@milkdown/prose/model';
import { Selection, type EditorState } from '@milkdown/prose/state';
import type { Mappable } from '@milkdown/prose/transform';
export type BlockSpan = {
    from: number;
    to: number;
    anchor: number;
    head: number;
};
/**
 * The block a pointer is aiming at. List items and quotes stay whole; a
 * block at its own start (as a handle names it) is that block, in a quote
 * too. Anywhere else, the block is the top-level node.
 */
export declare function selectableBlock(doc: ProseNode, pos: number): {
    pos: number;
    node: ProseNode;
} | null;
/** Inclusive block span. A drag that crosses a list boundary selects the whole list. */
export declare function blockSpan(doc: ProseNode, anchorPos: number, headPos: number): BlockSpan | null;
/** `from`–`to`, or the whole list when it is all of a list's items. */
export declare function coveredRange(doc: ProseNode, from: number, to: number): {
    from: number;
    to: number;
};
/**
 * Blocks selected from the margin or from blank space.
 * The browser text highlight stays hidden; decorations paint the blocks.
 */
export declare class BlockRangeSelection extends Selection {
    constructor(doc: ProseNode, anchor: number, head: number);
    static tryCreate(doc: ProseNode, anchor: number, head: number): BlockRangeSelection | null;
    eq(other: Selection): boolean;
    map(doc: ProseNode, mapping: Mappable): Selection;
    toJSON(): {
        type: string;
        anchor: number;
        head: number;
    };
    static fromJSON(doc: ProseNode, json: {
        anchor: number;
        head: number;
    }): BlockRangeSelection;
    getBookmark(): BlockRangeBookmark;
}
declare class BlockRangeBookmark {
    readonly anchor: number;
    readonly head: number;
    constructor(anchor: number, head: number);
    map(mapping: Mappable): BlockRangeBookmark;
    resolve(doc: ProseNode): Selection;
}
/** Keyboard while whole blocks are selected. Returns false when the key belongs to text editing. */
export declare function blockRangeKey(state: EditorState, key: {
    key: string;
    text?: string;
    shiftKey?: boolean;
    metaKey?: boolean;
    ctrlKey?: boolean;
    altKey?: boolean;
}, dispatch?: (tr: EditorState['tr']) => void): boolean;
export {};
