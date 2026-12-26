// 来自 RetainNote（MIT）：packages/editor-kit/math/inline/edits.ts @ 6f88550e
import { TextSelection, type EditorState, type Transaction } from '@milkdown/prose/state';
import type { EditorView } from '@milkdown/prose/view';

import type { LatexEdit } from '../latex-assist.js';
import { undoBoundary } from '../../undo-boundary.js';
import { readMathSource, type FormulaSource } from './source.js';
import { liveMathKey, mathPendingMarkName, type LiveRange } from './state.js';
import { planExpandInlineMath } from './typing.js';

/** The steps the inline formula's keys, clicks and commands dispatch: a source drawn as a formula, a formula opened as its source. */

export function collapseMath(
	state: EditorState,
	plan: { from: number; to: number; value: string; cursor: number },
): Transaction | null {
	const math = state.schema.nodes.math_inline;
	if (!math) return null;
	const node = math.create({ value: plan.value });
	let tr = state.tr.replaceWith(plan.from, plan.to, node);
	const cursor = Math.max(0, Math.min(plan.cursor, tr.doc.content.size));
	const bias = plan.cursor <= plan.from ? -1 : 1;
	return tr
		.setSelection(TextSelection.near(tr.doc.resolve(cursor), bias))
		.setMeta(liveMathKey, null)
		.scrollIntoView();
}

export function applyExpand(view: EditorView, pos: number, caret: 'start' | 'end'): boolean {
	const plan = planExpandInlineMath(view.state.doc, pos, caret);
	if (!plan) return false;
	let tr = view.state.tr.replaceWith(plan.from, plan.to, view.state.schema.text(plan.text));
	const pending = view.state.schema.marks[mathPendingMarkName];
	if (pending && plan.text.length > 2) tr = tr.addMark(plan.from, plan.from + plan.text.length, pending.create());
	const cursor = Math.max(0, Math.min(plan.cursor, tr.doc.content.size));
	tr = tr
		.setSelection(TextSelection.create(tr.doc, cursor))
		.setMeta(liveMathKey, { from: plan.from, to: plan.from + plan.text.length })
		.scrollIntoView();
	view.dispatch(tr);
	view.focus();
	return true;
}

export function finishLiveMath(view: EditorView, live: LiveRange): boolean {
	const source = readMathSource(view.state.doc, live.from, live.to);
	if (!source) return false;
	const tr = collapseMath(view.state, { from: live.from, to: live.to, value: source.value, cursor: live.from + 1 });
	if (!tr) return false;
	view.dispatch(tr);
	return true;
}

/** The caret just past an open formula's closing `$`, its source left as text. */
export function leaveLiveMath(view: EditorView, live: LiveRange): boolean {
	let tr = view.state.tr;
	const pending = view.state.schema.marks[mathPendingMarkName];
	if (pending) tr = tr.removeMark(live.from, live.to, pending);
	view.dispatch(tr.setSelection(TextSelection.create(tr.doc, live.to)).setMeta(liveMathKey, null).scrollIntoView());
	return true;
}

/**
 * Types the closing `$`, then turns `$…$` into the formula as a step of its
 * own, so that undo first gives back the text as typed. `armNext`: the `$`
 * may also open the next formula.
 */
export function closeTypedFormula(view: EditorView, plan: { from: number; to: number; value: string }, armNext: boolean): boolean {
	view.dispatch(view.state.tr.insertText('$', plan.to));
	const committed = collapseMath(view.state, { from: plan.from, to: plan.to + 1, value: plan.value, cursor: plan.from + 1 });
	// Without a formula, the `$` stays as typed.
	if (!committed) return true;
	undoBoundary(view.state, committed);
	view.dispatch(armNext ? committed.setMeta(liveMathKey, { arm: committed.selection.from, live: null }) : committed);
	return true;
}

/** Types an edit of a formula's text into the document. */
export function applyFormulaEdit(view: EditorView, source: FormulaSource, edit: LatexEdit): void {
	const tr = view.state.tr.insertText(edit.insert, source.start + edit.from, source.start + edit.to);
	view.dispatch(tr.setSelection(TextSelection.create(tr.doc, source.start + edit.caret)).scrollIntoView());
}

/**
 * A new inline formula where the caret is, being written: `$$` with the caret between them, as typing them makes one
 * (the 行内公式 of the slash menu, ⌘⇧E). What was selected becomes its source. False where none can go (in code).
 */
export function insertInlineFormula(view: EditorView): boolean {
	const { state } = view;
	const { from, to, $from } = state.selection;
	if (!$from.parent.isTextblock || $from.parent.type.spec.code) return false;
	if ($from.marks().some((mark) => mark.type.spec.code)) return false;
	const selected = state.doc.textBetween(from, to, ' ').trim();
	const tr = state.tr.insertText('$$', from, to);
	view.dispatch(tr.setSelection(TextSelection.create(tr.doc, from + 1)).scrollIntoView());
	// Typed into the formula now open, as if typed.
	if (selected) view.dispatch(view.state.tr.insertText(selected));
	view.focus();
	return true;
}
