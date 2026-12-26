// 来自 RetainNote（MIT）：packages/editor-kit/math/inline/typing.ts @ 6f88550e
import { Fragment, type Node as ProseMirrorNode } from '@milkdown/prose/model';

import { createFormulaBlock } from '../formula-block.js';
import { dollarIndex, escapingBackslash, formulaText, formulaValue, markAtOffset, readMathSource, textBeforeCaret } from './source.js';
import { literalDollarMarkName, type LiveRange } from './state.js';

/**
 * What typing does to a formula, as plans on the document (no view): a `$` that closes a pair or stays text, Esc
 * after one `$`, the `$` that also opens the next formula, leaving a formula's source, `$$` and Enter becoming a
 * formula block, and the keys of the source field.
 */

export type InlineMathKeyAction = 'commit' | 'exit-before' | 'exit-after' | 'delete' | 'promote';

export type DollarPlan = { kind: 'math'; from: number; to: number; value: string } | { kind: 'literal'; from: number; to: number };

/**
 * A typed `$` stays literal, or it closes a pair such as `$\sum$`.
 * Closing a pair renders the formula and leaves the caret after it.
 * A space right after the opening `$` stays text. Spaces before the closing `$` are removed.
 * A digit after the closer keeps the dollar. `\$` inserts a plain dollar and does not close a pair.
 */
export function planDollarMath(doc: ProseMirrorNode, from: number, to: number): DollarPlan | null {
	if (from < 0 || to < from || to > doc.content.size) return null;
	const $from = doc.resolve(from);
	const $to = doc.resolve(to);
	if (!$from.sameParent($to) || !$from.parent.isTextblock || $from.parent.type.spec.code) return null;
	if ($from.marks().some((mark) => mark.type.spec.code || mark.type.name === 'code')) return null;
	const slash = escapingBackslash($from.parent, $from.parentOffset);
	if (slash != null) return { kind: 'literal', from: $from.pos - ($from.parentOffset - slash), to };
	if (from !== to) return { kind: 'literal', from, to };
	const before = textBeforeCaret($from.parent, $from.parentOffset);
	if (!before.text) return { kind: 'literal', from, to };
	const prev = before.text[before.text.length - 1];
	if (prev === '\\') return { kind: 'literal', from, to };
	const next =
		$from.parentOffset < $from.parent.content.size
			? $from.parent.textBetween($from.parentOffset, $from.parentOffset + 1)
			: '';
	if (next >= '0' && next <= '9') return { kind: 'literal', from, to };
	const start = $from.pos - $from.parentOffset + before.fromOffset;
	const dollar = (index: number) => index >= 0 && dollarIndex($from.parent, before.fromOffset, before.text, index);
	if (prev === '$') {
		// `$$x$` and this `$` close `$$x$$`.
		const close = before.text.length - 1;
		if (!dollar(close)) return { kind: 'literal', from, to };
		for (let index = close - 1; index >= 1; index -= 1) {
			if (!dollar(index)) continue;
			const value = dollar(index - 1) ? formulaValue(before.text.slice(index + 1, close)) : null;
			return value ? { kind: 'math', from: start + index - 1, to, value } : { kind: 'literal', from, to };
		}
		return { kind: 'literal', from, to };
	}
	for (let index = before.text.length - 1; index >= 0; index -= 1) {
		if (!dollar(index)) continue;
		const value = formulaValue(before.text.slice(index + 1));
		if (!value) continue;
		// After `$$x`, one `$` is half the closing `$$`.
		if (dollar(index - 1)) return { kind: 'literal', from, to };
		return { kind: 'math', from: start + index, to, value };
	}
	return { kind: 'literal', from, to };
}

/**
 * Whether the text of a run before the caret leaves a formula open there: none, an inline `$…`, or a `$$…` written
 * in the line. `dollar(index)` says which `$` count (not after a backslash, not typed as `\$`).
 */
export function dollarState(text: string, dollar: (index: number) => boolean = (index) => text[index] === '$'): 'none' | 'inline' | 'display' {
	let state: 'none' | 'inline' | 'display' = 'none';
	for (let index = 0; index < text.length; index += 1) {
		if (!dollar(index)) continue;
		const double = dollar(index + 1);
		if (state === 'none') state = double ? 'display' : 'inline';
		else if (state === 'inline') state = 'none';
		else if (double) state = 'none';
		else continue;
		if (double && state !== 'inline') index += 1;
	}
	return state;
}

/**
 * Behaviour after ArcMD (https://github.com/Ciao1019/ArcMD), internal/editor/autopair.go, MIT License.
 * A `$` typed where it opens a formula comes with its closing `$`, the caret between them (the formula's capsule
 * opens): not after a backslash or a `$`, not before a digit or a `$`, not where a formula is already open, not in
 * code and not over a selection. Where it opens one, `at` is where the pair goes.
 */
export function planDollarPair(doc: ProseMirrorNode, from: number, to: number): { at: number } | null {
	if (from !== to || from < 0 || from > doc.content.size) return null;
	const $from = doc.resolve(from);
	if (!$from.parent.isTextblock || $from.parent.type.spec.code) return null;
	if ($from.marks().some((mark) => mark.type.spec.code || mark.type.name === 'code')) return null;
	const offset = $from.parentOffset;
	if (escapingBackslash($from.parent, offset) != null) return null;
	const before = textBeforeCaret($from.parent, offset);
	const previous = before.text[before.text.length - 1];
	if (previous === '$' || previous === '\\') return null;
	const next = offset < $from.parent.content.size ? $from.parent.textBetween(offset, offset + 1, '', '\ufffc') : '';
	if (next === '$' || (next >= '0' && next <= '9')) return null;
	const state = dollarState(before.text, (index) => dollarIndex($from.parent, before.fromOffset, before.text, index));
	if (state !== 'none') return null;
	return { at: from };
}

/**
 * A caret placed between an empty `$$` pair. Typing there writes an inline formula.
 * A dollar typed with `\$`, or a `$` inside code, does not open one.
 */
export function openEmptyMathPair(doc: ProseMirrorNode, pos: number): { from: number; to: number } | null {
	if (pos < 1 || pos >= doc.content.size) return null;
	const $pos = doc.resolve(pos);
	if (!$pos.parent.isTextblock || $pos.parent.type.spec.code) return null;
	if ($pos.marks().some((mark) => mark.type.spec.code || mark.type.name === 'code')) return null;
	const offset = $pos.parentOffset;
	if (offset < 1 || offset >= $pos.parent.content.size) return null;
	if ($pos.parent.textBetween(offset - 1, offset) !== '$' || $pos.parent.textBetween(offset, offset + 1) !== '$') return null;
	if (escapingBackslash($pos.parent, offset - 1) != null || escapingBackslash($pos.parent, offset) != null) return null;
	if (markAtOffset($pos.parent, offset - 1, literalDollarMarkName) || markAtOffset($pos.parent, offset, literalDollarMarkName)) return null;
	const from = pos - 1;
	return { from, to: from + 2 };
}

/**
 * Esc right after one `$` inserts the closing `$` and leaves the caret between them.
 * `$$` and a dollar typed with `\$` stay as they are.
 */
export function planDollarEscape(doc: ProseMirrorNode, pos: number): { at: number } | null {
	if (pos < 0 || pos > doc.content.size) return null;
	const $pos = doc.resolve(pos);
	if (!$pos.parent.isTextblock || $pos.parent.type.spec.code) return null;
	if ($pos.marks().some((mark) => mark.type.spec.code || mark.type.name === 'code')) return null;
	const offset = $pos.parentOffset;
	if (offset < 1 || $pos.parent.textBetween(offset - 1, offset) !== '$') return null;
	if (offset >= 2 && $pos.parent.textBetween(offset - 2, offset - 1) === '$') return null;
	if (offset < $pos.parent.content.size && $pos.parent.textBetween(offset, offset + 1) === '$') return null;
	if (escapingBackslash($pos.parent, offset - 1) != null) return null;
	if (markAtOffset($pos.parent, offset - 1, literalDollarMarkName)) return null;
	return { at: pos };
}

/**
 * A `$` typed to leave a formula can also be the opener of the next one.
 * `pos` is the caret, and `arm` is where that next body starts.
 * An empty body, a body that starts with a space, or a digit after the caret stays text.
 * Spaces before the closing `$` are removed.
 */
export function planArmedFormula(
	doc: ProseMirrorNode,
	arm: number,
	pos: number,
): { from: number; to: number; value: string } | null {
	if (arm < 0 || pos <= arm || pos > doc.content.size) return null;
	const $arm = doc.resolve(arm);
	const $pos = doc.resolve(pos);
	if (!$arm.sameParent($pos) || !$arm.parent.isTextblock || $arm.parent.type.spec.code) return null;
	if ($pos.marks().some((mark) => mark.type.spec.code || mark.type.name === 'code')) return null;
	const parent = $arm.parent;
	const start = $arm.parentOffset;
	const end = $pos.parentOffset;
	let seen = 0;
	for (let index = 0; index < parent.childCount; index += 1) {
		const child = parent.child(index);
		const next = seen + child.nodeSize;
		if (next <= start) {
			seen = next;
			continue;
		}
		if (seen >= end) break;
		if (!child.isText) return null;
		seen = next;
	}
	const raw = parent.textBetween(start, end);
	if (raw.includes('$') || !formulaText(raw)) return null;
	const value = formulaValue(raw);
	if (!value) return null;
	const next = end < parent.content.size ? parent.textBetween(end, end + 1) : '';
	if (next >= '0' && next <= '9') return null;
	return { from: arm, to: pos, value };
}

export type MathSourcePlan =
	| { action: 'noop' }
	| { action: 'keep' }
	| { action: 'clear' }
	| { action: 'collapse'; from: number; to: number; value: string; cursor: number };

/**
 * A pair stays as `$source$` while the caret is strictly inside it.
 * Leaving a valid pair renders it. An empty or broken pair is left as text.
 */
export function planMathSource(
	doc: ProseMirrorNode,
	live: LiveRange | null,
	selection: { from: number; to: number },
): MathSourcePlan {
	if (!live) return { action: 'noop' };
	if (live.from < 0 || live.to > doc.content.size || live.from >= live.to) return { action: 'clear' };
	const $from = doc.resolve(live.from);
	const $to = doc.resolve(live.to);
	if (!$from.sameParent($to)) return { action: 'clear' };
	const inside = selection.from > live.from && selection.to < live.to;
	if (inside) return { action: 'keep' };
	if (selection.from !== selection.to) return { action: 'keep' };
	const source = readMathSource(doc, live.from, live.to);
	if (!source) return { action: 'clear' };
	const span = live.to - live.from;
	let cursor = live.from + 1;
	if (selection.from >= live.to) cursor = selection.from - span + 1;
	else if (selection.from <= live.from) cursor = selection.from;
	return { action: 'collapse', from: live.from, to: live.to, value: source.value, cursor };
}

/** Arrow or click into a rendered formula expands `$value$` and puts the caret inside. */
export function planExpandInlineMath(
	doc: ProseMirrorNode,
	pos: number,
	caret: 'start' | 'end',
): { from: number; to: number; text: string; cursor: number } | null {
	if (pos < 0 || pos > doc.content.size) return null;
	const node = doc.nodeAt(pos);
	if (!node || node.type.name !== 'math_inline') return null;
	const value = String(node.attrs.value ?? '');
	const text = `$${value}$`;
	const cursor = caret === 'start' ? pos + 1 : pos + 1 + value.length;
	return { from: pos, to: pos + node.nodeSize, text, cursor };
}

/** Enter at the end of a paragraph whose text is `$$` turns it into a LaTeX block. */
export function planDollarBlock(
	doc: ProseMirrorNode,
	pos: number,
): { from: number; to: number; nodes: ProseMirrorNode[]; cursor: number } | null {
	if (pos < 0 || pos > doc.content.size) return null;
	const $pos = doc.resolve(pos);
	if (!$pos.parent.isTextblock || $pos.parent.type.spec.code) return null;
	if ($pos.parent.textContent !== '$$' || $pos.parentOffset !== $pos.parent.content.size) return null;
	const code = doc.type.schema.nodes.code_block;
	if (!code) return null;
	const block = createFormulaBlock(code);
	const container = $pos.node($pos.depth - 1);
	const index = $pos.index($pos.depth - 1);
	let nodes: ProseMirrorNode[] = [block];
	if (!container.canReplace(index, index + 1, Fragment.from(nodes))) {
		nodes = [$pos.parent.type.create($pos.parent.attrs), block];
		if (!container.canReplace(index, index + 1, Fragment.from(nodes))) return null;
	}
	const from = $pos.before($pos.depth);
	let cursor = from;
	for (const node of nodes) {
		if (node.type === code) {
			cursor += 1;
			break;
		}
		cursor += node.nodeSize;
	}
	return { from, to: from + $pos.parent.nodeSize, nodes, cursor };
}

/** A paragraph whose text is only `$$` keeps a following space instead of becoming a formula block. */
export function planLiteralDollarChar(
	doc: ProseMirrorNode,
	from: number,
	to: number,
	text: string,
): { from: number; to: number; text: string } | null {
	if ((text !== ' ' && text !== '\n') || from !== to) return null;
	const $from = doc.resolve(from);
	if (!$from.parent.isTextblock || $from.parent.type.spec.code) return null;
	if ($from.parent.textContent !== '$$' || $from.parentOffset !== $from.parent.content.size) return null;
	return { from, to, text };
}

/**
 * An empty inline formula followed by `$` becomes a LaTeX block.
 * Surrounding text stays in its own paragraphs. A list item keeps a paragraph in front.
 */
export function planPromoteInlineMath(
	doc: ProseMirrorNode,
	pos: number,
): { from: number; to: number; nodes: ProseMirrorNode[]; cursor: number } | null {
	if (pos < 0 || pos > doc.content.size) return null;
	const math = doc.nodeAt(pos);
	if (!math || math.type.name !== 'math_inline') return null;
	const $pos = doc.resolve(pos);
	if ($pos.depth < 1 || !$pos.parent.isTextblock) return null;
	const code = doc.type.schema.nodes.code_block;
	if (!code) return null;
	const block = createFormulaBlock(code);
	const start = $pos.parentOffset;
	const before = $pos.parent.content.cut(0, start);
	const after = $pos.parent.content.cut(start + math.nodeSize);
	const nodes: ProseMirrorNode[] = [];
	if (before.size) nodes.push($pos.parent.type.create($pos.parent.attrs, before));
	nodes.push(block);
	if (after.size) nodes.push($pos.parent.type.create($pos.parent.attrs, after));
	const container = $pos.node($pos.depth - 1);
	const index = $pos.index($pos.depth - 1);
	let replacement = nodes;
	if (!container.canReplace(index, index + 1, Fragment.from(replacement))) {
		if (before.size || after.size) return null;
		replacement = [$pos.parent.type.create($pos.parent.attrs), block];
		if (!container.canReplace(index, index + 1, Fragment.from(replacement))) return null;
	}
	const from = $pos.before($pos.depth);
	let cursor = from;
	for (const node of replacement) {
		if (node.type === code) {
			cursor += 1;
			break;
		}
		cursor += node.nodeSize;
	}
	return { from, to: from + $pos.parent.nodeSize, nodes: replacement, cursor };
}

/** Keys handled by the in-place source field. A backslash keeps the following `$` in the source. `$` finishes the formula. */
export function inlineMathKeyAction(value: string, start: number, end: number, key: string): InlineMathKeyAction | null {
	if (key === 'Enter' || key === 'Escape') return 'commit';
	if (key === '$') {
		if (start === end && start > 0 && value[start - 1] === '\\') return null;
		return 'commit';
	}
	if (key === 'Backspace' || key === 'Delete') {
		if (value.length === 0 || (start === 0 && end === value.length)) return 'delete';
		return null;
	}
	if (key === 'ArrowLeft' && start === 0 && end === 0) return 'exit-before';
	if (key === 'ArrowRight' && start === value.length && end === value.length) return 'exit-after';
	return null;
}
