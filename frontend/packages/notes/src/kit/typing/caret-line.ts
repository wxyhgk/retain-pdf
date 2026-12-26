// 来自 RetainNote（MIT）：packages/editor-kit/typing/smart-typing.ts @ 6f88550e
// Behaviour after ArcMD (https://github.com/Ciao1019/ArcMD), internal/editor/livecompile.go, autopair.go and
// autospace.go, MIT License.

import type { Mark, Node as ProseNode, ResolvedPos } from '@milkdown/prose/model';
import type { EditorState } from '@milkdown/prose/state';

import { formulaSourceAt } from '../math/inline/source.js';
import { idleMath, liveMathKey, mathPendingMarkName } from '../math/inline/state.js';
import { INLINE_NODE } from './smart-input.js';

/** What the conversions (smart-typing.ts) and the pairs (auto-pairs.ts) both ask: the line at the caret, whether it is prose. */

export type SmartTypingOptions = {
	/** Brackets and quotes paired as typed (设置 › 编辑). */
	pairs?(): boolean;
	/** A space put between Chinese and Latin as typed (设置 › 编辑; off unless asked). */
	autoSpace?(): boolean;
};

/** Marks inside which nothing typed is converted or paired: code, keys, a formula's source being typed. */
export const VERBATIM = new Set(['inlineCode', 'keyboard', mathPendingMarkName]);

const verbatim = (marks: readonly Mark[]) => marks.some((mark) => mark.type.spec.code || VERBATIM.has(mark.type.name));

/** The line the caret is on, up to it (inline nodes one character each, so offsets are positions); and after it. */
export type CaretLine = { start: number; before: string; after: string };

function leafText(node: ProseNode): string {
	return node.type.name === 'hardbreak' ? '\n' : INLINE_NODE;
}

/** The text of the line at `$pos`: where it starts in the document, what is before the caret and after it. */
export function caretLine($pos: ResolvedPos): CaretLine | null {
	const parent = $pos.parent;
	if (!parent.isTextblock) return null;
	const head = parent.textBetween(0, $pos.parentOffset, undefined, leafText);
	const tail = parent.textBetween($pos.parentOffset, parent.content.size, undefined, leafText);
	if (head.length !== $pos.parentOffset) return null;
	const lineFrom = head.lastIndexOf('\n') + 1;
	const lineEnd = tail.indexOf('\n');
	return { start: $pos.start() + lineFrom, before: head.slice(lineFrom), after: lineEnd < 0 ? tail : tail.slice(0, lineEnd) };
}

/** Whether what is typed at [from, to) is prose: a text block that is no code, out of code marks and formulas. */
export function inProse(state: EditorState, from: number, to: number): boolean {
	const $from = state.doc.resolve(from);
	if (!$from.parent.isTextblock || $from.parent.type.spec.code || !$from.sameParent(state.doc.resolve(to))) return false;
	if (verbatim(state.storedMarks ?? $from.marks())) return false;
	return !formulaSourceAt(state, (liveMathKey.getState(state) ?? idleMath).live);
}

export const plain = (event: KeyboardEvent) => !event.shiftKey && !event.altKey && !event.metaKey && !event.ctrlKey && !event.isComposing;
