// 来自 RetainNote（MIT）：packages/editor-kit/math/inline/capsule.ts @ 6f88550e
/*
 * Behaviour after ArcMD (https://github.com/Ciao1019/ArcMD), internal/editor/inline.go, MIT License
 * (its formula look follows Textus, https://github.com/CatVinci-RetainNote/Textus, MIT License).
 */
import type { Mark } from '@milkdown/prose/model';
import { TextSelection, type EditorState } from '@milkdown/prose/state';
import { Decoration, DecorationSet, type EditorView, type MarkView, type ViewMutationRecord } from '@milkdown/prose/view';

import { equationLabels } from '../equation-numbers.js';
import { renderWhileTyping } from '../formula-typing.js';
import { mathCommandSpans } from './source.js';
import { idleMath, liveMathKey, type LiveRange } from './state.js';

/**
 * An inline formula being written, as ArcMD shows one: the formula stays drawn in its line, framed (the "capsule"),
 * and its source is written in a bar floating under it, with a ⇥ that says Tab leaves it. The line's height and
 * baseline do not move: the bar is out of the line's flow. The bar is the source text itself (the element of the
 * `math_pending` mark, positioned under the drawing), so the caret, selection, input methods and clicks in it are
 * the editor's own. The drawing shows where the caret is, the part it is in and the empty places
 * (`formula-marks.ts`). A mistake keeps the last good drawing and makes the bar's edge red, saying what is wrong
 * once the typing stops; an empty formula is a small box in the line and 输入公式 in the bar.
 */

/** Below the frame round the drawing. */
const GAP = 6;
/** The frame, outside the drawing's box. */
const FRAME = 2;
/** Kept from the editor's sides. */
const EDGE = 0;

export type CapsuleState = 'ok' | 'typing' | 'stale' | 'error' | 'empty';

/** The drawing of the formula being written, per editor: what is shown, the last good one (where its source starts). */
type Drawn = { from: number; state: CapsuleState; error: string; lastGood: string | null };

const drawnBy = new WeakMap<EditorView, Drawn>();
/** The drawing in the line and the bar now shown, per editor (found without searching a long article's DOM). */
const shownBy = new WeakMap<EditorView, HTMLElement>();
const barBy = new WeakMap<EditorView, HTMLElement>();

/** What KaTeX says is wrong, short enough for the bar: without its prefix and the copy of the source it ends with. */
export function shortError(message: string): string {
	return message.replace(/^KaTeX parse error:\s*/u, '').replace(/\s+at (?:position|end of input)\b[\s\S]*$/u, '').trim();
}

/** The open formula of `view`, if one is. */
function liveOf(view: EditorView): LiveRange | null {
	return (liveMathKey.getState(view.state) ?? idleMath).live;
}

/** Puts the caret in the open formula's source, at `pos` kept inside its dollars. */
function caretInSource(view: EditorView, pos: number): void {
	const live = liveOf(view);
	if (!live) return;
	const at = Math.max(live.from + 1, Math.min(pos, live.to - 1));
	view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, at)));
	view.focus();
}

/** The formula drawn in the line while its source is written (the source is `value`, the caret `caret` in it). */
function capsuleWidget(from: number, to: number, value: string, caret: number): Decoration {
	return Decoration.widget(
		to,
		(view) => {
			const root = document.createElement('span');
			root.className = 'note-math-capsule';
			root.contentEditable = 'false';
			root.setAttribute('aria-hidden', 'true');
			const kept = drawnBy.get(view);
			const lastGood = kept?.from === from ? kept.lastGood : null;
			let drawn: Drawn;
			if (!value.trim()) {
				drawn = { from, state: 'empty', error: '', lastGood: null };
			} else {
				const typed = renderWhileTyping({ source: value, typed: value, caret, display: false, labels: equationLabels(view.state), lastGood, marks: true });
				const good = typed.state === 'ok' || typed.state === 'typing';
				drawn = { from, state: typed.state, error: shortError(typed.error ?? ''), lastGood: good && typed.html ? typed.html : lastGood };
				if (typed.state !== 'error' && typed.html) root.innerHTML = typed.html;
			}
			// Nothing to draw (empty, or wrong from the start): a box holding its place.
			if (!root.firstChild) {
				const box = document.createElement('span');
				box.className = 'note-math-capsule-box';
				root.append(box);
			}
			root.classList.toggle('is-empty', drawn.state === 'empty');
			root.classList.toggle('is-error', drawn.state === 'stale' || drawn.state === 'error');
			drawnBy.set(view, drawn);
			shownBy.set(view, root);
			// A click on the drawing: the caret at the end of its source.
			root.addEventListener('mousedown', (event) => {
				if (event.button !== 0) return;
				event.preventDefault();
				const live = liveOf(view);
				if (live) caretInSource(view, live.to - 1);
			});
			return root;
		},
		{ side: 1, marks: [], ignoreSelection: true, stopEvent: () => true, key: `math-capsule:${from}:${value}:${caret}` },
	);
}

/** The open formula's decorations: its source marked as source in the bar (the dollars quiet), and its drawing in the line. */
export function capsuleDecorations(state: EditorState, from: number, to: number): DecorationSet {
	if (from < 0 || to > state.doc.content.size || to - from < 2) return DecorationSet.empty;
	let text = '';
	try {
		text = state.doc.textBetween(from, to);
	} catch {
		return DecorationSet.empty;
	}
	const marks: Decoration[] = [
		Decoration.inline(from, to, { class: 'note-math-source' }),
		Decoration.inline(from, from + 1, { class: 'note-math-delim is-open' }),
		Decoration.inline(to - 1, to, { class: 'note-math-delim is-close' }),
	];
	for (const span of mathCommandSpans(text)) {
		const start = from + span.from;
		const end = from + span.to;
		if (start < end && end <= to) marks.push(Decoration.inline(start, end, { class: 'note-math-cmd' }));
	}
	const caret = state.selection.empty ? state.selection.from - from - 1 : -1;
	marks.push(capsuleWidget(from, to, text.slice(1, -1), caret));
	try {
		return DecorationSet.create(state.doc, marks);
	} catch {
		return DecorationSet.empty;
	}
}

/** A `$…$` the caret is in that is not open as a formula (one given back as text by undo): its source marked, no drawing. */
export function sourceDecorations(state: EditorState, from: number, to: number): DecorationSet {
	if (from < 0 || to > state.doc.content.size || from >= to) return DecorationSet.empty;
	let text = '';
	try {
		text = state.doc.textBetween(from, to);
	} catch {
		return DecorationSet.empty;
	}
	const marks: Decoration[] = [Decoration.inline(from, to, { class: 'note-math-source' })];
	for (const span of mathCommandSpans(text)) {
		const start = from + span.from;
		const end = from + span.to;
		if (start < end && end <= to) marks.push(Decoration.inline(start, end, { class: 'note-math-cmd' }));
	}
	try {
		return DecorationSet.create(state.doc, marks);
	} catch {
		return DecorationSet.empty;
	}
}

/**
 * The bar: the element of the `math_pending` mark (the source of the formula being written), with the parts that
 * are not text (the hint of an empty one, what is wrong) beside its text.
 */
export function capsuleBarView(_mark: Mark, view: EditorView): MarkView {
	const dom = document.createElement('span');
	dom.className = 'note-math-bar';
	dom.setAttribute('data-math-pending', 'true');
	const source = document.createElement('span');
	source.className = 'note-math-bar-source';
	const part = (className: string, text = '') => {
		const element = document.createElement('span');
		element.className = className;
		element.contentEditable = 'false';
		element.setAttribute('aria-hidden', 'true');
		element.textContent = text;
		return element;
	};
	const hint = part('note-math-bar-hint', '输入公式');
	const error = part('note-math-bar-error');
	dom.append(source, hint, error);
	// A press in the bar but not on its text (its padding), or on its dollars: the caret into the source.
	const onMouseDown = (event: MouseEvent) => {
		if (event.button !== 0 || event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) return;
		const live = liveOf(view);
		if (!live) return;
		const at = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos;
		const inText = source.contains(event.target as Node) && at !== undefined && at > live.from && at < live.to;
		if (inText) return;
		event.preventDefault();
		event.stopPropagation();
		const middle = source.getBoundingClientRect();
		caretInSource(view, at !== undefined && at > live.from && at < live.to ? at : event.clientX < middle.left + middle.width / 2 ? live.from + 1 : live.to - 1);
	};
	dom.addEventListener('mousedown', onMouseDown);
	barBy.set(view, dom);
	return {
		dom,
		contentDOM: source,
		// Its own parts and where it is placed are not the document's.
		ignoreMutation: (mutation: ViewMutationRecord) => mutation.type !== 'selection' && !source.contains(mutation.target),
		destroy: () => dom.removeEventListener('mousedown', onMouseDown),
	};
}

/**
 * Puts the bar of the formula being written under its drawing (6px below the frame, left with it, kept inside the
 * editor), and says on it what the drawing found: empty, a mistake. Called after each update of the editor.
 */
export function placeCapsule(view: EditorView): void {
	const bar = liveOf(view) ? barBy.get(view) : null;
	if (!bar?.isConnected) {
		if (view.dom.style.paddingBottom) view.dom.style.paddingBottom = '';
		return;
	}
	const drawn = drawnBy.get(view);
	const wrong = drawn?.state === 'stale' || drawn?.state === 'error';
	bar.classList.toggle('is-empty', drawn?.state === 'empty');
	bar.classList.toggle('is-error', wrong);
	const error = bar.querySelector<HTMLElement>('.note-math-bar-error');
	if (error && error.textContent !== (wrong ? drawn!.error : '')) error.textContent = wrong ? drawn!.error : '';
	const shown = shownBy.get(view);
	const parent = bar.offsetParent instanceof HTMLElement ? bar.offsetParent : null;
	if (!shown?.isConnected || !parent) return;
	const box = parent.getBoundingClientRect();
	const frame = shown.getBoundingClientRect();
	const editor = view.dom.getBoundingClientRect();
	const width = bar.offsetWidth;
	const left = Math.max(editor.left + EDGE, Math.min(frame.left - FRAME, editor.right - EDGE - width));
	const top = frame.bottom + FRAME + GAP;
	bar.style.left = `${Math.round(left - box.left - parent.clientLeft + parent.scrollLeft)}px`;
	bar.style.top = `${Math.round(top - box.top - parent.clientTop + parent.scrollTop)}px`;
	// On the last lines the bar would hang out of the editor, cut off where that scrolls: room is made for it.
	const last = view.dom.lastElementChild?.getBoundingClientRect().bottom ?? editor.bottom;
	const over = Math.ceil(top + bar.offsetHeight + GAP - last);
	view.dom.style.paddingBottom = over > 0 ? `${over}px` : '';
}
