// 来自 RetainNote（MIT）：packages/editor-kit/typing/smart-typing.ts @ 6f88550e
// Behaviour after ArcMD (https://github.com/Ciao1019/ArcMD), internal/editor/livecompile.go, autopair.go and
// autospace.go, MIT License.
import { formulaSourceAt } from '../math/inline/source.js';
import { idleMath, liveMathKey, mathPendingMarkName } from '../math/inline/state.js';
import { INLINE_NODE } from './smart-input.js';
/** Marks inside which nothing typed is converted or paired: code, keys, a formula's source being typed. */
export const VERBATIM = new Set(['inlineCode', 'keyboard', mathPendingMarkName]);
const verbatim = (marks) => marks.some((mark) => mark.type.spec.code || VERBATIM.has(mark.type.name));
function leafText(node) {
    return node.type.name === 'hardbreak' ? '\n' : INLINE_NODE;
}
/** The text of the line at `$pos`: where it starts in the document, what is before the caret and after it. */
export function caretLine($pos) {
    const parent = $pos.parent;
    if (!parent.isTextblock)
        return null;
    const head = parent.textBetween(0, $pos.parentOffset, undefined, leafText);
    const tail = parent.textBetween($pos.parentOffset, parent.content.size, undefined, leafText);
    if (head.length !== $pos.parentOffset)
        return null;
    const lineFrom = head.lastIndexOf('\n') + 1;
    const lineEnd = tail.indexOf('\n');
    return { start: $pos.start() + lineFrom, before: head.slice(lineFrom), after: lineEnd < 0 ? tail : tail.slice(0, lineEnd) };
}
/** Whether what is typed at [from, to) is prose: a text block that is no code, out of code marks and formulas. */
export function inProse(state, from, to) {
    const $from = state.doc.resolve(from);
    if (!$from.parent.isTextblock || $from.parent.type.spec.code || !$from.sameParent(state.doc.resolve(to)))
        return false;
    if (verbatim(state.storedMarks ?? $from.marks()))
        return false;
    return !formulaSourceAt(state, (liveMathKey.getState(state) ?? idleMath).live);
}
export const plain = (event) => !event.shiftKey && !event.altKey && !event.metaKey && !event.ctrlKey && !event.isComposing;
