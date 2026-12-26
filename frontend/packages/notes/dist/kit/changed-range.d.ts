import type { Node as ProseNode } from '@milkdown/prose/model';
/**
 * Where an edit changed a document: from `from` to `toBefore` in the
 * document before it, to `toAfter` in the one after; null when nothing
 * changed. Plugins that look the document over at each edit look only
 * here: in a long article, the rest is thousands of blocks no edit touched.
 */
export type ChangedRange = {
    from: number;
    toBefore: number;
    toAfter: number;
};
export declare function changedRange(before: ProseNode, after: ProseNode): ChangedRange | null;
/** Whether a node in `doc` between `from` and `to` (or one holding that stretch) is one `test` looks for. */
export declare function touches(doc: ProseNode, from: number, to: number, test: (node: ProseNode) => boolean): boolean;
/** Whether an edit from `before` to `after` changed, made or took away a node `test` looks for. */
export declare function editTouches(before: ProseNode, after: ProseNode, test: (node: ProseNode) => boolean): boolean;
