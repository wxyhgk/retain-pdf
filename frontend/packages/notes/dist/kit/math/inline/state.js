// 来自 RetainNote（MIT）：packages/editor-kit/math/inline/state.ts @ 6f88550e
import { PluginKey } from '@milkdown/prose/state';
/**
 * What the inline formula plugin keeps between transactions: the formula whose source is open (`live`), and where the
 * next one starts after a `$` that closed the last (`arm`); and the names of the two marks it puts on text.
 */
/** A `$` typed with `\$`. It is not a formula delimiter. */
export const literalDollarMarkName = 'literal_dollar';
/** Source of a formula the caret is still inside. Serializes as inline math. */
export const mathPendingMarkName = 'math_pending';
export const idleMath = { live: null, arm: null };
export const liveMathKey = new PluginKey('live-math');
export function isLiveRange(meta) {
    if (!meta || typeof meta !== 'object' || !('from' in meta) || !('to' in meta))
        return false;
    return typeof meta.from === 'number' && typeof meta.to === 'number';
}
export function isArmedMeta(meta) {
    if (!meta || typeof meta !== 'object' || !('arm' in meta))
        return false;
    const arm = meta.arm;
    return arm === null || typeof arm === 'number';
}
export function mapLive(tr, live) {
    const from = tr.mapping.map(live.from, -1);
    const to = tr.mapping.map(live.to, -1);
    if (from >= to)
        return null;
    return live.paired ? { from, to, paired: true } : { from, to };
}
