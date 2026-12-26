// 来自 RetainNote（MIT）：packages/editor-kit/typing/smart-typing.ts @ 6f88550e
// Behaviour after ArcMD (https://github.com/Ciao1019/ArcMD), internal/editor/livecompile.go, autopair.go and
// autospace.go, MIT License.

import type { Mark } from '@milkdown/prose/model';
import { Plugin, PluginKey, Selection, TextSelection, type EditorState, type Transaction } from '@milkdown/prose/state';
import { AttrStep, ReplaceAroundStep } from '@milkdown/prose/transform';

import { deleteEmptyPair } from './auto-pairs.js';
import { caretLine, inProse, plain, VERBATIM, type CaretLine, type SmartTypingOptions } from './caret-line.js';
import { pipeTableEnter } from './pipe-table.js';
import { INLINE_NODE, inAddress, inOpenHtmlTag, OPTION_LETTER, planDash, planEllipsis, planInlineMarkdown, wantsAutoSpace } from './smart-input.js';

/**
 * Typing as ArcMD has it: Markdown's inline delimiters taken as soon as they close (`**粗**`), `--` a dash, `...` an
 * ellipsis, a third `-` on a line of its own a divider, a pipe row and ↩ a table; brackets and quotes paired (the pair
 * the caret is in drawn as a soft capsule with a ⇥ badge: Tab jumps out of it). ⌫ right after any of these, or after
 * an input rule's (`# `, `- `, `[] `), gives back what was typed and the caret where it was.
 *
 * Two plugins: `smartRules` is an input-rules plugin in ProseMirror's sense (its state the last conversion, so
 * ProseMirror's own `undoInputRule` and the RetainNote's history steps treat it as one), `autoPairs` (auto-pairs.ts) keeps the pairs.
 */

/**
 * What ⌫ takes back: as ProseMirror's input rules keep it (the change, and the text typed over [from, to)), where the
 * caret goes, and what other plugins appended to the change at once (a list's labels set, a table's view): taken back
 * first.
 */
type Undoable = { transform: Transaction; from: number; to: number; text: string; caret: number; dash?: boolean; extra?: Transaction[] };

export const smartRulesKey = new PluginKey<Undoable | null>('smart-rules');

/** Inline delimiters the editor's own input rules would take: typed here, so that ours decide. */
const DELIMITERS = new Set(['*', '~', '`']);

function undoable(tr: Transaction, from: number, to: number, text: string, caret: number, dash = false): Transaction {
	return tr.setMeta(smartRulesKey, { transform: tr, from, to, text, caret, dash } satisfies Undoable);
}

/** The marks the next character is typed with after a conversion: those it was, less the ones just made. */
function marksAfter(state: EditorState, from: number, made: readonly string[]): readonly Mark[] {
	return (state.storedMarks ?? state.doc.resolve(from).marks()).filter((mark) => !made.includes(mark.type.name));
}

/** `**粗**` and the rest closed by `char` typed at `from`, as a transaction; null when nothing closes. */
function inlineMarkdown(state: EditorState, from: number, line: CaretLine, char: string): Transaction | null {
	const plan = planInlineMarkdown(line.before, char);
	if (!plan) return null;
	const open = line.start + plan.open;
	const innerFrom = line.start + plan.from;
	const innerTo = line.start + plan.to;
	// The delimiters and the text between them: none of it code, a link or a formula's source.
	let clash = false;
	state.doc.nodesBetween(open, from, (node) => {
		if (node.isText && node.marks.some((mark) => mark.type.name === 'link' || mark.type.spec.code || VERBATIM.has(mark.type.name))) clash = true;
		return !clash;
	});
	if (clash) return null;
	const types = plan.marks.map((name) => state.schema.marks[name]);
	if (types.some((type) => !type)) return null;
	const length = innerTo - innerFrom;
	const tr = state.tr.delete(innerTo, from).delete(open, innerFrom);
	for (const type of types) tr.addMark(open, open + length, type!.create(type!.spec.attrs && 'marker' in type!.spec.attrs ? { marker: plan.delim[0] } : null));
	// The caret first: setting it lets go of the marks to type with.
	tr.setSelection(TextSelection.create(tr.doc, open + length));
	tr.setStoredMarks(marksAfter(state, from, plan.marks));
	return undoable(tr, from, from, char, from + 1);
}

/** A divider for a third `-` on a line that is only a dash: the paragraph becomes one (a new empty line after it at the end). */
function divider(state: EditorState, from: number): Transaction | null {
	const $from = state.doc.resolve(from);
	const paragraph = $from.parent;
	const hr = state.schema.nodes.hr;
	if (!hr || paragraph.type.name !== 'paragraph' || paragraph.textContent !== '—' || paragraph.childCount !== 1 || $from.parentOffset !== 1) return null;
	const holder = $from.node(-1);
	const index = $from.index(-1);
	if ((holder.type.name === 'list_item' && index === 0) || !holder.canReplaceWith(index, index + 1, hr)) return null;
	const start = $from.before();
	const rule = hr.create('marker' in (hr.spec.attrs ?? {}) ? { marker: '---' } : null);
	// The caret goes on to the block after it, or (at the end) a new empty line: none left empty between two blocks.
	const last = index === holder.childCount - 1;
	const tr = state.tr.replaceWith(start, $from.after(), last ? [rule, paragraph.type.create()] : [rule]);
	tr.setSelection(Selection.near(tr.doc.resolve(start + rule.nodeSize), 1));
	// ⌫ gives back `---`: the dash in place of the line's one character, the caret after it.
	return undoable(tr, start + 1, start + 2, '---', start + 4);
}

/** What `text` typed at [from, to) converts to, if anything: a transaction (made undoable), or null. */
export function smartInput(state: EditorState, from: number, to: number, text: string, options: SmartTypingOptions = {}): Transaction | null {
	if (text.length !== 1 && !(text.length === 2 && text.codePointAt(0)! > 0xffff)) return null;
	if (!inProse(state, from, to)) return null;
	const $from = state.doc.resolve(from);
	const line = caretLine($from);
	if (!line) return null;
	const last = smartRulesKey.getState(state);
	// A letter right after a dash just made: an option (`--gfn`), so `--` it stays.
	if (last?.dash && from === to && from === state.selection.from && OPTION_LETTER.test(text)) {
		const tr = takeBack(state, last);
		if (tr) return tr.insertText(text, tr.selection.from);
	}
	if (from !== to) return null;
	if (inOpenHtmlTag(line.before) && line.before.lastIndexOf('<!--') > line.before.lastIndexOf('-->')) return null;
	if (text === '-') {
		const ruled = divider(state, from);
		if (ruled) return ruled;
		const at = planDash(line.before);
		if (at < 0) return null;
		const start = line.start + at;
		const tr = state.tr.insertText('—', start, from);
		return undoable(tr, from, from, '-', from + 1, true);
	}
	if (text === '.') {
		const at = planEllipsis(line.before);
		if (at < 0) return null;
		const start = line.start + at;
		return undoable(state.tr.insertText('…', start, from), from, from, '.', from + 1);
	}
	if (DELIMITERS.has(text)) return inAddress(line.before) ? null : inlineMarkdown(state, from, line, text);
	if (options.autoSpace?.() && wantsAutoSpace(line.before[line.before.length - 1], text)) {
		return undoable(state.tr.insertText(` ${text}`, from), from, from, text, from + text.length);
	}
	return null;
}

/** The transaction taking back the conversion `last`: what was there before, with what was typed, the caret after it. */
function takeBack(state: EditorState, last: Undoable): Transaction | null {
	const tr = state.tr;
	for (const done of [...(last.extra ?? [])].reverse().concat(last.transform)) {
		for (let index = done.steps.length - 1; index >= 0; index -= 1) {
			const inverse = done.steps[index]!.invert(done.docs[index]!);
			if (tr.maybeStep(inverse).failed) return null;
		}
	}
	const marks = tr.doc.resolve(last.from).marks();
	if (last.text) tr.replaceWith(last.from, last.to, state.schema.text(last.text, marks));
	else tr.delete(last.from, last.to);
	return tr.setSelection(TextSelection.create(tr.doc, Math.min(last.caret, tr.doc.content.size))).setStoredMarks(marks);
}

/**
 * ⌫ right after a conversion: ours, or another input rule's (`# `, `- `, `[] `, a link; the editor's and the RetainNote's,
 * kept by `smartRules` too): what was typed, back as typed, the caret after it.
 */
export function undoSmartInput(state: EditorState, dispatch?: (tr: Transaction) => void): boolean {
	const last = smartRulesKey.getState(state);
	if (!last || !state.selection.empty) return false;
	const tr = takeBack(state, last);
	if (!tr) return false;
	dispatch?.(tr.scrollIntoView());
	return true;
}

/**
 * Whether `tr` only sets blocks' attributes (a list item's label set by its view as it is drawn, a table's widths):
 * not a change of the text, so what ⌫ would take back is still there.
 */
function attributesOnly(tr: Transaction): boolean {
	return tr.steps.every((step) => step instanceof AttrStep || (step instanceof ReplaceAroundStep && step.gapFrom === step.from + 1 && step.gapTo === step.to - 1 && step.slice.size === 2 && (step as unknown as { structure: boolean }).structure));
}

/** Another input-rules plugin's conversion in `tr`, as ⌫ is to take it back (the caret after what was typed; ↩ not put back). */
function otherInputRule(tr: Transaction, plugins: readonly Plugin[]): Undoable | null {
	for (const plugin of plugins) {
		if (!(plugin.spec as { isInputRules?: boolean }).isInputRules || plugin.spec.key === smartRulesKey) continue;
		const made = tr.getMeta(plugin) as { transform?: Transaction; from: number; to: number; text: string } | undefined;
		if (!made?.transform) continue;
		const text = made.text === '\n' ? '' : made.text;
		return { transform: made.transform, from: made.from, to: made.to, text, caret: made.from + text.length };
	}
	return null;
}

/** Where Chinese typed through an input method began, and the character before it, to space it from Latin when it is done. */
let composing: { at: number; before: string } | null = null;

export function smartRulesPlugin(options: SmartTypingOptions): Plugin<Undoable | null> {
	const plugin: Plugin<Undoable | null> = new Plugin<Undoable | null>({
		key: smartRulesKey,
		isInputRules: true,
		state: {
			init: () => null,
			apply(tr, before, old, state) {
				const made = (tr.getMeta(smartRulesKey) as Undoable | undefined) ?? otherInputRule(tr, state.plugins);
				if (made) return made;
				// What other plugins append to a conversion at once (a list's labels) is taken back with it.
				// What other plugins append to a conversion at once (a list's labels), or set on its blocks as they are drawn,
				// is taken back with it.
				if (before && tr.docChanged && (tr.getMeta('appendedTransaction') || (!tr.selectionSet && attributesOnly(tr)))) return { ...before, extra: [...(before.extra ?? []), tr] };
				if (before && !tr.docChanged && tr.getMeta('appendedTransaction')) return before;
				// The caret set where it was (the browser's selection read back once a block's view is drawn) is no move.
				return tr.docChanged || (tr.selectionSet && !tr.selection.eq(old.selection)) ? null : before;
			},
		},
		props: {
			handleTextInput(view, from, to, text) {
				if (view.composing) return false;
				const tr = smartInput(view.state, from, to, text, options);
				if (tr) {
					view.dispatch(tr.scrollIntoView());
					return true;
				}
				// A delimiter that closes nothing of ours stays as typed: the editor's own rules (which would take `\*x*`,
				// `** x**`, or `**x**` out of `***x**`) are not asked.
				if (text.length === 1 && DELIMITERS.has(text) && from === to && view.state.doc.resolve(from).parent.isTextblock && !view.state.doc.resolve(from).parent.type.spec.code) {
					view.dispatch(view.state.tr.insertText(text, from, to).scrollIntoView());
					return true;
				}
				return false;
			},
			handleKeyDown(view, event) {
				if (!plain(event)) return false;
				if (event.key === 'Enter') {
					const tr = pipeTableEnter(view.state);
					if (!tr) return false;
					view.dispatch(undoable(tr, view.state.selection.from, view.state.selection.from, '', view.state.selection.from));
					return true;
				}
				return false;
			},
			handleDOMEvents: {
				compositionstart(view) {
					const { from } = view.state.selection;
					composing = { at: from, before: from > view.state.selection.$from.start() ? view.state.doc.textBetween(from - 1, from, undefined, INLINE_NODE) : '' };
					return false;
				},
				compositionend(view) {
					const started = composing;
					composing = null;
					if (!started || !options.autoSpace?.()) return false;
					// Once the input method's text is in (as the editor's input rules wait for it).
					setTimeout(() => {
						const { state } = view;
						const at = started.at;
						if (view.isDestroyed || at < 1 || at >= state.doc.content.size || !inProse(state, at, at)) return;
						const before = state.doc.textBetween(at - 1, at, undefined, INLINE_NODE);
						const first = state.doc.textBetween(at, at + 1, undefined, INLINE_NODE);
						if (before !== started.before || !wantsAutoSpace(before, first)) return;
						view.dispatch(state.tr.insertText(' ', at));
					});
					return false;
				},
			},
		},
	});
	return plugin;
}

/**
 * ⌫ right after a conversion (ours, or another input rule's), or in an empty pair. Asked before the editor's other
 * keys (put first among its plugins): those at a block's edge would otherwise take ⌫ after `# `, `- ` or a divider.
 */
export function smartBackspacePlugin(): Plugin {
	return new Plugin({
		props: {
			handleKeyDown(view, event) {
				if (!plain(event) || event.key !== 'Backspace') return false;
				const run = (command: (state: EditorState, dispatch?: (tr: Transaction) => void) => boolean) => command(view.state, (tr) => view.dispatch(tr));
				return run(undoSmartInput) || run(deleteEmptyPair);
			},
		},
	});
}
