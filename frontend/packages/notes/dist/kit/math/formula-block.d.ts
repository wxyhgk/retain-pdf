import type { Node as ProseMirrorNode, NodeType } from '@milkdown/prose/model';
/**
 * A block of math, as Crepe keeps it (the Milkdown fork's `mathBlockAttrs`):
 * a LaTeX code block that remembers it is written as `$$ … $$`.
 */
export declare const FORMULA_BLOCK_ATTRS: {
    readonly language: 'LaTeX';
    readonly fence: '$$';
};
/**
 * Whether a code block is a formula: what the blog draws with KaTeX, a `$$`
 * block or a ```math fence. A ```latex fence is code in the blog, and here.
 */
export declare function isFormulaBlock(node: ProseMirrorNode): boolean;
/** A new block of math holding `source`. */
export declare function createFormulaBlock(code: NodeType, source?: string): ProseMirrorNode;
