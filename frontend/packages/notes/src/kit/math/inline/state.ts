// 来自 RetainNote（MIT）：packages/editor-kit/math/inline/state.ts @ 6f88550e
import { PluginKey, type Transaction } from '@milkdown/prose/state';

/**
 * What the inline formula plugin keeps between transactions: the formula whose source is open (`live`), and where the
 * next one starts after a `$` that closed the last (`arm`); and the names of the two marks it puts on text.
 */

/** A `$` typed with `\$`. It is not a formula delimiter. */
export const literalDollarMarkName = 'literal_dollar';

/** Source of a formula the caret is still inside. Serializes as inline math. */
export const mathPendingMarkName = 'math_pending';

/** `paired`: its closing `$` was put there with the opening one (typing `$`); Esc takes it away again. */
export type LiveRange = { from: number; to: number; paired?: boolean };

export type InlineMathState = {
	live: LiveRange | null;
	/** Text after this position is the body of a formula whose opening `$` closed the previous one. */
	arm: number | null;
};

export type ArmedMeta = { arm: number | null; live: null };

export const idleMath: InlineMathState = { live: null, arm: null };

export const liveMathKey = new PluginKey<InlineMathState>('live-math');

export function isLiveRange(meta: unknown): meta is LiveRange {
	if (!meta || typeof meta !== 'object' || !('from' in meta) || !('to' in meta)) return false;
	return typeof meta.from === 'number' && typeof meta.to === 'number';
}

export function isArmedMeta(meta: unknown): meta is ArmedMeta {
	if (!meta || typeof meta !== 'object' || !('arm' in meta)) return false;
	const arm = (meta as { arm: unknown }).arm;
	return arm === null || typeof arm === 'number';
}

export function mapLive(tr: Transaction, live: LiveRange): LiveRange | null {
	const from = tr.mapping.map(live.from, -1);
	const to = tr.mapping.map(live.to, -1);
	if (from >= to) return null;
	return live.paired ? { from, to, paired: true } : { from, to };
}
