// 来自 RetainNote（MIT）：packages/editor-kit/math/inline/paste.ts @ 6f88550e
import { Fragment, Slice } from '@milkdown/prose/model';
import { backslashesBefore } from '../backslashes.js';
import { createFormulaBlock } from '../formula-block.js';
import { literalDollarMarkName } from './state.js';
const DELIMITERS = [
    { open: '\\(', close: '\\)', display: false },
    { open: '\\[', close: '\\]', display: true },
    { open: '$$', close: '$$', display: true },
];
/** Where `close` ends a formula body that starts at `from`; a backslash and the character after it are formula text (`\\`, `\alpha`). */
function closingIndex(text, from, close) {
    for (let at = from; at < text.length; at += 1) {
        if (text.startsWith(close, at))
            return at;
        if (text[at] === '\\')
            at += 1;
    }
    return -1;
}
/**
 * Pair LaTeX's own `\(…\)` and `\[…\]`, and display `$$…$$`, inside one
 * pasted run, as AI answers write them. An odd run of backslashes before the
 * opener keeps it text. Returns null when nothing closes.
 */
function splitDelimitedMath(text) {
    const pieces = [];
    let cursor = 0;
    let index = 0;
    while (index < text.length) {
        const delimiter = DELIMITERS.find((item) => text.startsWith(item.open, index));
        if (!delimiter || backslashesBefore(text, index) % 2 === 1) {
            index += 1;
            continue;
        }
        const end = closingIndex(text, index + delimiter.open.length, delimiter.close);
        const value = end < 0 ? '' : text.slice(index + delimiter.open.length, end).trim();
        if (!value) {
            index += delimiter.open.length;
            continue;
        }
        if (index > cursor)
            pieces.push({ kind: 'text', text: text.slice(cursor, index) });
        pieces.push({ kind: 'math', value, display: delimiter.display });
        index = cursor = end + delimiter.close.length;
    }
    if (!pieces.length)
        return null;
    if (cursor < text.length)
        pieces.push({ kind: 'text', text: text.slice(cursor) });
    return pieces;
}
/**
 * Pair formulas inside one pasted run: `\(…\)`, `\[…\]` and `$$…$$` first,
 * then `$…$` in the text between them. Returns null when nothing closes.
 */
export function splitInlineMath(text) {
    const delimited = splitDelimitedMath(text);
    const pieces = [];
    let changed = Boolean(delimited);
    for (const piece of delimited ?? [{ kind: 'text', text }]) {
        const dollars = piece.kind === 'text' ? splitDollarMath(piece.text) : null;
        if (dollars)
            changed = true;
        pieces.push(...(dollars ?? [piece]));
    }
    return changed ? pieces : null;
}
/**
 * Pair `$...$` inside one pasted run.
 * A dollar before a digit stays text. An odd run of backslashes keeps the next dollar literal.
 * Returns null when nothing closes.
 */
function splitDollarMath(text) {
    const openers = [];
    const pairs = [];
    for (let index = 0; index < text.length; index += 1) {
        if (text[index] !== '$')
            continue;
        if (backslashesBefore(text, index) % 2 === 1)
            continue;
        const next = text[index + 1] ?? '';
        if (next >= '0' && next <= '9')
            continue;
        const opener = openers.at(-1);
        if (opener != null) {
            const value = text.slice(opener + 1, index);
            if (value && value[0] !== ' ' && value[0] !== '\t' && !value.includes('\n')) {
                pairs.push({ from: opener, to: index });
                openers.pop();
                continue;
            }
        }
        if (next === ' ' || next === '\t' || next === '')
            continue;
        openers.push(index);
    }
    if (!pairs.length)
        return null;
    const pieces = [];
    let cursor = 0;
    for (const pair of pairs) {
        if (pair.from > cursor)
            pieces.push({ kind: 'text', text: text.slice(cursor, pair.from) });
        pieces.push({ kind: 'math', value: text.slice(pair.from + 1, pair.to) });
        cursor = pair.to + 1;
    }
    if (cursor < text.length)
        pieces.push({ kind: 'text', text: text.slice(cursor) });
    return pieces;
}
function expandInlineMathFragment(fragment, math) {
    let changed = false;
    const children = [];
    fragment.forEach((node) => {
        if (node.isText) {
            const marked = node.marks.some((mark) => mark.type.spec.code || mark.type.name === 'code' || mark.type.name === literalDollarMarkName);
            const pieces = node.text && !marked ? splitInlineMath(node.text) : null;
            if (!pieces) {
                children.push(node);
                return;
            }
            changed = true;
            for (const piece of pieces) {
                if (piece.kind === 'text')
                    children.push(node.type.schema.text(piece.text, node.marks));
                else
                    children.push(math.create({ value: piece.value }));
            }
            return;
        }
        if (node.type.spec.code || node.isAtom || !node.content.size) {
            children.push(node);
            return;
        }
        const inner = expandInlineMathFragment(node.content, math);
        if (!inner.changed) {
            children.push(node);
            return;
        }
        changed = true;
        children.push(node.copy(inner.fragment));
    });
    return { fragment: Fragment.from(children), changed };
}
/** A pasted paragraph that holds only a display formula, as the LaTeX block it stands for. */
function displayMathBlock(node, code) {
    if (node.type.name !== 'paragraph')
        return null;
    let text = '';
    let plain = true;
    node.forEach((child) => {
        if (child.isText && !child.marks.some((mark) => mark.type.spec.code || mark.type.name === 'code'))
            text += child.text;
        else if (child.type.name === 'hardbreak' || child.type.name === 'hard_break')
            text += '\n';
        else
            plain = false;
    });
    const pieces = plain ? splitDelimitedMath(text.trim()) : null;
    const piece = pieces?.length === 1 ? pieces[0] : null;
    if (piece?.kind !== 'math' || !piece.display)
        return null;
    return createFormulaBlock(code, piece.value);
}
/**
 * HTML paste keeps formulas as text. Close `$...$` pairs the same way a typed
 * `$` does, and `\(…\)`, `\[…\]`, `$$…$$` as well. A top-level paragraph that
 * holds only a display formula becomes a LaTeX block.
 */
export function expandInlineMathSlice(slice, math) {
    const code = math.schema.nodes.code_block;
    let openStart = slice.openStart;
    let openEnd = slice.openEnd;
    let lifted = false;
    const blocks = [];
    slice.content.forEach((node, _offset, index) => {
        const block = code ? displayMathBlock(node, code) : null;
        if (!block) {
            blocks.push(node);
            return;
        }
        lifted = true;
        blocks.push(block);
        // A block cannot merge into the paragraph around the caret, so that edge of the slice closes.
        if (index === 0 && openStart === 1)
            openStart = 0;
        if (index === slice.content.childCount - 1 && openEnd === 1)
            openEnd = 0;
    });
    const expanded = expandInlineMathFragment(Fragment.from(blocks), math);
    if (!lifted && !expanded.changed)
        return null;
    return new Slice(expanded.fragment, openStart, openEnd);
}
/** HTML pasted into prose: its formulas written as text made formulas (`expandInlineMathSlice`). Whether it was taken. */
export function pasteInlineMath(view, event, slice) {
    if (!slice || slice.content.size === 0)
        return false;
    const clipboard = event.clipboardData;
    if (!clipboard || clipboard.getData('vscode-editor-data') || !clipboard.getData('text/html'))
        return false;
    const html = clipboard.getData('text/html');
    if (html.includes('data-type="math_inline"') || html.includes("data-type='math_inline'"))
        return false;
    const { $from } = view.state.selection;
    if ($from.parent.type.spec.code)
        return false;
    if ($from.marks().some((mark) => mark.type.spec.code || mark.type.name === 'code'))
        return false;
    const math = view.state.schema.nodes.math_inline;
    if (!math)
        return false;
    const expanded = expandInlineMathSlice(slice, math);
    if (!expanded)
        return false;
    view.dispatch(view.state.tr.replaceSelection(expanded).scrollIntoView());
    return true;
}
