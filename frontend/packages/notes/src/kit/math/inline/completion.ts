// 来自 RetainNote（MIT）：packages/editor-kit/math/inline/completion.ts @ 6f88550e
import type { Node as ProseMirrorNode } from '@milkdown/prose/model';
import { TextSelection, type EditorState } from '@milkdown/prose/state';
import type { EditorView } from '@milkdown/prose/view';

import { applyCompletion, completionQuery, deleteBracePair, nextSlot, type LatexCommand } from '../latex-assist.js';
import { LatexCompletionMenu } from '../latex-completion-menu.js';
import { applyFormulaEdit, finishLiveMath, leaveLiveMath } from './edits.js';
import { formulaSourceAt } from './source.js';
import { idleMath, liveMathKey } from './state.js';

/** The LaTeX help of one editor's inline formulas: the commands offered for the one being typed, and its keys. */
export type LatexCompletion = {
	/** Offers the commands for what is typed where the caret is, or hides them. */
	offer(view: EditorView): void;
	/** Keys that help type LaTeX in a formula (the menu's, Tab to the next place, Backspace in `{}`). Whether this one was taken. */
	key(view: EditorView, event: KeyboardEvent): boolean;
	/** The editor lost focus: no commands offered. */
	blur(view: EditorView): void;
	/** The menu made for the editor's view. */
	mount(view: EditorView): void;
	destroy(): void;
};

/** The inline formulas' completions of one editor (`LatexCompletionMenu`, `latex-assist.ts`). */
export function latexCompletion(): LatexCompletion {
	/** The commands offered for the one being typed. */
	let completion: LatexCompletionMenu | null = null;
	/** The document when a completion was taken or dismissed: not offered again until it changes. */
	let settled: ProseMirrorNode | null = null;

	const liveRange = (state: EditorState) => (liveMathKey.getState(state) ?? idleMath).live;

	function offerCompletion(view: EditorView): void {
		if (!completion) return;
		const source = view.hasFocus() && !view.composing && view.state.doc !== settled ? formulaSourceAt(view.state, liveRange(view.state)) : null;
		const query = source ? completionQuery(source.text, source.caret) : null;
		if (query) completion.show(query.prefix, () => view.coordsAtPos(view.state.selection.from));
		else completion.hide();
		// Only when it changes: a class written on the editor, even as it was, is a change ProseMirror looks into after
		// each edit (reading the selection lays out the whole article: seconds, in a long one).
		if (view.dom.classList.contains('is-completing-latex') !== completion.open) view.dom.classList.toggle('is-completing-latex', completion.open);
	}

	function complete(view: EditorView, command: LatexCommand): void {
		const source = formulaSourceAt(view.state, liveRange(view.state));
		const query = source ? completionQuery(source.text, source.caret) : null;
		if (!source || !query) return;
		applyFormulaEdit(view, source, applyCompletion(source.text, query, command));
		settled = view.state.doc;
		offerCompletion(view);
	}

	/** Keys that help type LaTeX in a formula. Whether this one was taken. */
	function latexKey(view: EditorView, event: KeyboardEvent): boolean {
		if (completion?.open) {
			if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
				completion.move(event.key === 'ArrowDown' ? 1 : -1);
				return true;
			}
			if (event.key === 'Escape') {
				settled = view.state.doc;
				offerCompletion(view);
				return true;
			}
			const chosen = event.key === 'Enter' || event.key === 'Tab' ? completion.chosen() : null;
			if (chosen) {
				complete(view, chosen);
				return true;
			}
		}
		if (event.key !== 'Tab' && event.key !== 'Backspace') return false;
		const source = formulaSourceAt(view.state, liveRange(view.state));
		if (!source) return false;
		if (event.key === 'Backspace') {
			const edit = deleteBracePair(source.text, source.caret, source.caret);
			if (!edit) return false;
			applyFormulaEdit(view, source, edit);
			return true;
		}
		const slot = nextSlot(source.text, source.caret);
		const live = liveRange(view.state);
		// No place left to go to in a formula being written: out of it, after it (ArcMD's capsule).
		if (slot === null && live && view.state.selection.from > live.from && view.state.selection.from < live.to) {
			return finishLiveMath(view, live) || leaveLiveMath(view, live);
		}
		view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, source.start + (slot ?? source.text.length))));
		return true;
	}

	return {
		offer: offerCompletion,
		key: latexKey,
		blur(view) {
			completion?.hide();
			view.dom.classList.remove('is-completing-latex');
		},
		mount(editorView) {
			completion = new LatexCompletionMenu((command) => complete(editorView, command));
		},
		destroy() {
			completion?.destroy();
			completion = null;
		},
	};
}
