import { PluginKey, type Transaction } from '@milkdown/prose/state';
/**
 * What the inline formula plugin keeps between transactions: the formula whose source is open (`live`), and where the
 * next one starts after a `$` that closed the last (`arm`); and the names of the two marks it puts on text.
 */
/** A `$` typed with `\$`. It is not a formula delimiter. */
export declare const literalDollarMarkName = "literal_dollar";
/** Source of a formula the caret is still inside. Serializes as inline math. */
export declare const mathPendingMarkName = "math_pending";
/** `paired`: its closing `$` was put there with the opening one (typing `$`); Esc takes it away again. */
export type LiveRange = {
    from: number;
    to: number;
    paired?: boolean;
};
export type InlineMathState = {
    live: LiveRange | null;
    /** Text after this position is the body of a formula whose opening `$` closed the previous one. */
    arm: number | null;
};
export type ArmedMeta = {
    arm: number | null;
    live: null;
};
export declare const idleMath: InlineMathState;
export declare const liveMathKey: PluginKey<InlineMathState>;
export declare function isLiveRange(meta: unknown): meta is LiveRange;
export declare function isArmedMeta(meta: unknown): meta is ArmedMeta;
export declare function mapLive(tr: Transaction, live: LiveRange): LiveRange | null;
