import { type Node as ProseMirrorNode } from '@milkdown/prose/model';
import type { EditorView } from '@milkdown/prose/view';
/** The formula of a one-line paragraph fenced by `$$ … $$` (at most three spaces before), or null. */
export declare function singleLineDisplayMath(raw: string): string | null;
/**
 * A `$` typed at the end of a paragraph whose text is `before`: it closes `$$ … $$` (the line becomes that formula),
 * it is part of a `$$` line not closed yet (typed as it is, no pair, no inline formula), or it is neither (null).
 */
export declare function displayFenceDollar(before: string): {
    kind: 'compile';
    formula: string;
} | {
    kind: 'literal';
} | null;
/** Enter at the end of a formula's source whose last line is empty: the source without that line; null otherwise. */
export declare function doubleEnterExit(value: string, start: number, end: number): string | null;
/** `$` typed at the end of a source that ends in `$` (not `\$`): the closing `$$`, so the source without it; null otherwise. */
export declare function fenceExit(value: string, start: number, end: number): string | null;
/**
 * The paragraph at `pos` replaced by a formula block holding `formula`, when a block can go where it is (in a list
 * item, after a paragraph of its own); `cursor` is in the block, at the end of its source.
 */
export declare function planFormulaFromParagraph(doc: ProseMirrorNode, pos: number, formula: string): {
    from: number;
    to: number;
    nodes: ProseMirrorNode[];
    cursor: number;
} | null;
/**
 * Enter at the end of a paragraph `$$ x $$`: that formula as a block, and a new paragraph under it for the caret.
 */
export declare function planDisplayParagraph(doc: ProseMirrorNode, pos: number): {
    from: number;
    to: number;
    nodes: ProseMirrorNode[];
    cursor: number;
} | null;
/** Keeps that the nodes now at [from, to) were, a moment ago, the paragraph `literal` (Backspace or Esc gives it back). */
export declare function rememberPromotion(view: EditorView, from: number, to: number, literal: string, attrs?: Record<string, unknown>): void;
/** Whether the formula block at `pos` has just been made from a paragraph, nothing changed since. */
export declare function freshPromotion(view: EditorView, pos: number): boolean;
export declare function forgetPromotion(view: EditorView): void;
/** The paragraph back as it was written, the caret at its end. False when there is none to give back. */
export declare function rollBackPromotion(view: EditorView): boolean;
