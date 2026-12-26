import { type Node as ProseMirrorNode } from '@milkdown/prose/model';
import { type LiveRange } from './state.js';
/**
 * What typing does to a formula, as plans on the document (no view): a `$` that closes a pair or stays text, Esc
 * after one `$`, the `$` that also opens the next formula, leaving a formula's source, `$$` and Enter becoming a
 * formula block, and the keys of the source field.
 */
export type InlineMathKeyAction = 'commit' | 'exit-before' | 'exit-after' | 'delete' | 'promote';
export type DollarPlan = {
    kind: 'math';
    from: number;
    to: number;
    value: string;
} | {
    kind: 'literal';
    from: number;
    to: number;
};
/**
 * A typed `$` stays literal, or it closes a pair such as `$\sum$`.
 * Closing a pair renders the formula and leaves the caret after it.
 * A space right after the opening `$` stays text. Spaces before the closing `$` are removed.
 * A digit after the closer keeps the dollar. `\$` inserts a plain dollar and does not close a pair.
 */
export declare function planDollarMath(doc: ProseMirrorNode, from: number, to: number): DollarPlan | null;
/**
 * Whether the text of a run before the caret leaves a formula open there: none, an inline `$…`, or a `$$…` written
 * in the line. `dollar(index)` says which `$` count (not after a backslash, not typed as `\$`).
 */
export declare function dollarState(text: string, dollar?: (index: number) => boolean): 'none' | 'inline' | 'display';
/**
 * Behaviour after ArcMD (https://github.com/Ciao1019/ArcMD), internal/editor/autopair.go, MIT License.
 * A `$` typed where it opens a formula comes with its closing `$`, the caret between them (the formula's capsule
 * opens): not after a backslash or a `$`, not before a digit or a `$`, not where a formula is already open, not in
 * code and not over a selection. Where it opens one, `at` is where the pair goes.
 */
export declare function planDollarPair(doc: ProseMirrorNode, from: number, to: number): {
    at: number;
} | null;
/**
 * A caret placed between an empty `$$` pair. Typing there writes an inline formula.
 * A dollar typed with `\$`, or a `$` inside code, does not open one.
 */
export declare function openEmptyMathPair(doc: ProseMirrorNode, pos: number): {
    from: number;
    to: number;
} | null;
/**
 * Esc right after one `$` inserts the closing `$` and leaves the caret between them.
 * `$$` and a dollar typed with `\$` stay as they are.
 */
export declare function planDollarEscape(doc: ProseMirrorNode, pos: number): {
    at: number;
} | null;
/**
 * A `$` typed to leave a formula can also be the opener of the next one.
 * `pos` is the caret, and `arm` is where that next body starts.
 * An empty body, a body that starts with a space, or a digit after the caret stays text.
 * Spaces before the closing `$` are removed.
 */
export declare function planArmedFormula(doc: ProseMirrorNode, arm: number, pos: number): {
    from: number;
    to: number;
    value: string;
} | null;
export type MathSourcePlan = {
    action: 'noop';
} | {
    action: 'keep';
} | {
    action: 'clear';
} | {
    action: 'collapse';
    from: number;
    to: number;
    value: string;
    cursor: number;
};
/**
 * A pair stays as `$source$` while the caret is strictly inside it.
 * Leaving a valid pair renders it. An empty or broken pair is left as text.
 */
export declare function planMathSource(doc: ProseMirrorNode, live: LiveRange | null, selection: {
    from: number;
    to: number;
}): MathSourcePlan;
/** Arrow or click into a rendered formula expands `$value$` and puts the caret inside. */
export declare function planExpandInlineMath(doc: ProseMirrorNode, pos: number, caret: 'start' | 'end'): {
    from: number;
    to: number;
    text: string;
    cursor: number;
} | null;
/** Enter at the end of a paragraph whose text is `$$` turns it into a LaTeX block. */
export declare function planDollarBlock(doc: ProseMirrorNode, pos: number): {
    from: number;
    to: number;
    nodes: ProseMirrorNode[];
    cursor: number;
} | null;
/** A paragraph whose text is only `$$` keeps a following space instead of becoming a formula block. */
export declare function planLiteralDollarChar(doc: ProseMirrorNode, from: number, to: number, text: string): {
    from: number;
    to: number;
    text: string;
} | null;
/**
 * An empty inline formula followed by `$` becomes a LaTeX block.
 * Surrounding text stays in its own paragraphs. A list item keeps a paragraph in front.
 */
export declare function planPromoteInlineMath(doc: ProseMirrorNode, pos: number): {
    from: number;
    to: number;
    nodes: ProseMirrorNode[];
    cursor: number;
} | null;
/** Keys handled by the in-place source field. A backslash keeps the following `$` in the source. `$` finishes the formula. */
export declare function inlineMathKeyAction(value: string, start: number, end: number, key: string): InlineMathKeyAction | null;
