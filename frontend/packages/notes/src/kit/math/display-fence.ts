// 来自 RetainNote（MIT）：packages/editor-kit/math/display-fence.ts @ 6f88550e
/*
 * Behaviour after ArcMD (https://github.com/Ciao1019/ArcMD), internal/document/mathinput.go and
 * internal/editor/livecompile.go, MIT License.
 */
import { Fragment, type Node as ProseMirrorNode } from '@milkdown/prose/model';
import { TextSelection } from '@milkdown/prose/state';
import type { EditorView } from '@milkdown/prose/view';

import { backslashesBefore } from './backslashes.js';
import { createFormulaBlock } from './formula-block.js';

/**
 * `$$` written in a paragraph becoming a formula block, and the keys that leave a formula block being written: a
 * line `$$ x $$` (typed, or Enter at its end), `$$` and Enter (`typing.ts`), double Enter, Tab, `$$` typed at the end.
 * Right after a paragraph became a formula, Backspace or Esc gives the paragraph back as it was written; that is kept
 * here, per editor, and is over as soon as the document changes.
 */

/** Spaces a `$$` line may start with (CommonMark's three). */
function leadOf(raw: string): number {
	return raw.length - raw.replace(/^ +/u, '').length;
}

/** The formula of a one-line paragraph fenced by `$$ … $$` (at most three spaces before), or null. */
export function singleLineDisplayMath(raw: string): string | null {
	if (/[\r\n\u2028]/u.test(raw)) return null;
	const lead = leadOf(raw);
	if (lead > 3 || raw[lead] === '\t') return null;
	const trimmed = raw.slice(lead).replace(/[ \t]+$/u, '');
	if (trimmed.length <= 4 || !trimmed.startsWith('$$') || !trimmed.endsWith('$$')) return null;
	const body = trimmed.slice(2, -2);
	if (body.includes('$$') || body.endsWith('\\')) return null;
	const formula = body.trim();
	return formula || null;
}

/**
 * A `$` typed at the end of a paragraph whose text is `before`: it closes `$$ … $$` (the line becomes that formula),
 * it is part of a `$$` line not closed yet (typed as it is, no pair, no inline formula), or it is neither (null).
 */
export function displayFenceDollar(before: string): { kind: 'compile'; formula: string } | { kind: 'literal' } | null {
	if (/[\r\n\u2028]/u.test(before)) return null;
	const lead = leadOf(before);
	if (lead > 3) return null;
	const rest = before.slice(lead);
	if (!rest.startsWith('$$')) return null;
	const formula = singleLineDisplayMath(`${before}$`);
	if (formula !== null) return { kind: 'compile', formula };
	if (rest.slice(2).includes('$$')) return null;
	return { kind: 'literal' };
}

/** Enter at the end of a formula's source whose last line is empty: the source without that line; null otherwise. */
export function doubleEnterExit(value: string, start: number, end: number): string | null {
	if (start !== end || end !== value.length) return null;
	const newline = value.lastIndexOf('\n');
	if (newline < 0 || value.slice(newline + 1).trim()) return null;
	return value.slice(0, newline);
}

/** `$` typed at the end of a source that ends in `$` (not `\$`): the closing `$$`, so the source without it; null otherwise. */
export function fenceExit(value: string, start: number, end: number): string | null {
	if (start !== end || end !== value.length || !value.endsWith('$')) return null;
	if (backslashesBefore(value, value.length - 1) % 2 === 1) return null;
	return value.slice(0, -1).replace(/\s+$/u, '');
}

/**
 * The paragraph at `pos` replaced by a formula block holding `formula`, when a block can go where it is (in a list
 * item, after a paragraph of its own); `cursor` is in the block, at the end of its source.
 */
export function planFormulaFromParagraph(
	doc: ProseMirrorNode,
	pos: number,
	formula: string,
): { from: number; to: number; nodes: ProseMirrorNode[]; cursor: number } | null {
	if (pos < 0 || pos > doc.content.size) return null;
	const $pos = doc.resolve(pos);
	if ($pos.depth < 1 || !$pos.parent.isTextblock || $pos.parent.type.spec.code || $pos.parent.type.name !== 'paragraph') return null;
	const code = doc.type.schema.nodes.code_block;
	if (!code) return null;
	const block = createFormulaBlock(code, formula);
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
			cursor += 1 + formula.length;
			break;
		}
		cursor += node.nodeSize;
	}
	return { from, to: from + $pos.parent.nodeSize, nodes, cursor };
}

/**
 * Enter at the end of a paragraph `$$ x $$`: that formula as a block, and a new paragraph under it for the caret.
 */
export function planDisplayParagraph(
	doc: ProseMirrorNode,
	pos: number,
): { from: number; to: number; nodes: ProseMirrorNode[]; cursor: number } | null {
	if (pos < 0 || pos > doc.content.size) return null;
	const $pos = doc.resolve(pos);
	if (!$pos.parent.isTextblock || $pos.parentOffset !== $pos.parent.content.size) return null;
	let text = true;
	$pos.parent.forEach((child) => {
		if (!child.isText || child.marks.some((mark) => mark.type.spec.code || mark.type.name === 'link')) text = false;
	});
	if (!text) return null;
	const formula = singleLineDisplayMath($pos.parent.textContent);
	if (formula === null) return null;
	const plan = planFormulaFromParagraph(doc, pos, formula);
	if (!plan) return null;
	const paragraph = $pos.parent.type.create($pos.parent.attrs);
	const container = $pos.node($pos.depth - 1);
	const index = $pos.index($pos.depth - 1);
	const nodes = [...plan.nodes, paragraph];
	if (!container.canReplace(index, index + 1, Fragment.from(nodes))) return null;
	const cursor = plan.from + plan.nodes.reduce((size, node) => size + node.nodeSize, 0) + 1;
	return { from: plan.from, to: plan.to, nodes, cursor };
}

/** A paragraph that has just become a formula block: what it was, and where the block (and what came with it) now is. */
type Promotion = { doc: ProseMirrorNode; from: number; to: number; paragraph: ProseMirrorNode };

const promotions = new WeakMap<EditorView, Promotion>();

/** Keeps that the nodes now at [from, to) were, a moment ago, the paragraph `literal` (Backspace or Esc gives it back). */
export function rememberPromotion(view: EditorView, from: number, to: number, literal: string, attrs?: Record<string, unknown>): void {
	const paragraph = view.state.schema.nodes.paragraph;
	if (!paragraph) return;
	promotions.set(view, { doc: view.state.doc, from, to, paragraph: paragraph.create(attrs ?? null, literal ? view.state.schema.text(literal) : null) });
}

/** Whether the formula block at `pos` has just been made from a paragraph, nothing changed since. */
export function freshPromotion(view: EditorView, pos: number): boolean {
	const promotion = promotions.get(view);
	if (!promotion) return false;
	if (promotion.doc !== view.state.doc) {
		promotions.delete(view);
		return false;
	}
	return pos >= promotion.from && pos < promotion.to;
}

export function forgetPromotion(view: EditorView): void {
	promotions.delete(view);
}

/** The paragraph back as it was written, the caret at its end. False when there is none to give back. */
export function rollBackPromotion(view: EditorView): boolean {
	const promotion = promotions.get(view);
	promotions.delete(view);
	if (!promotion || promotion.doc !== view.state.doc) return false;
	const tr = view.state.tr.replaceWith(promotion.from, promotion.to, promotion.paragraph);
	const end = promotion.from + 1 + promotion.paragraph.content.size;
	tr.setSelection(TextSelection.create(tr.doc, Math.min(end, tr.doc.content.size)));
	view.dispatch(tr.scrollIntoView());
	view.focus();
	return true;
}
