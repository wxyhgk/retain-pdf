import { TextSelection } from '@milkdown/prose/state';
import { backslashesBefore } from '../backslashes.js';
import { literalDollarMarkName } from './state.js';
/**
 * Reading a formula's source out of the text: which `$` count (not after an odd run of backslashes, not typed as
 * `\$`), what can be a formula's body, the `$…$` around the caret, and the formula being typed.
 */
export function escapingBackslash(parent, offset) {
    let count = 0;
    while (offset - count > 0 && parent.textBetween(offset - count - 1, offset - count) === '\\')
        count += 1;
    if (count % 2 === 0)
        return null;
    return offset - 1;
}
export function markAtOffset(parent, offset, markName) {
    let seen = 0;
    for (let index = 0; index < parent.childCount; index += 1) {
        const child = parent.child(index);
        const next = seen + child.nodeSize;
        if (offset < next) {
            return Boolean(child.isText && offset >= seen && child.marks.some((mark) => mark.type.name === markName));
        }
        seen = next;
    }
    return false;
}
/** Text in the run that ends at the caret. An inline atom starts a new run, so a pair cannot cross a formula. */
export function textBeforeCaret(parent, offset) {
    let text = '';
    let seen = 0;
    let fromOffset = 0;
    for (let index = 0; index < parent.childCount; index += 1) {
        const child = parent.child(index);
        if (seen >= offset)
            break;
        if (!child.isText) {
            text = '';
            seen += child.nodeSize;
            fromOffset = seen;
            continue;
        }
        if (seen + child.nodeSize > offset) {
            return { text: text + child.textBetween(0, offset - seen), fromOffset };
        }
        text += child.text ?? '';
        seen += child.nodeSize;
    }
    return { text, fromOffset };
}
/** Commands whose argument is text, where a formula may hold Chinese: `\text{总}`. */
const TEXT_ARGUMENT = /\\(?:text(?:rm|bf|it|sf|tt|up|md|normal)?|mbox|hbox|tag\*?)\s*\{/y;
/** The formula with the arguments of text commands left empty. */
function outsideTextArguments(value) {
    let rest = '';
    let index = 0;
    while (index < value.length) {
        TEXT_ARGUMENT.lastIndex = index;
        const command = TEXT_ARGUMENT.exec(value);
        if (!command) {
            rest += value[index];
            // A backslash and what follows it are one: `\\` does not escape the next command.
            if (value[index] === '\\' && index + 1 < value.length)
                rest += value[++index];
            index += 1;
            continue;
        }
        rest += command[0];
        let depth = 1;
        index = TEXT_ARGUMENT.lastIndex;
        while (index < value.length && depth > 0) {
            if (value[index] === '\\')
                index += 1;
            else if (value[index] === '{')
                depth += 1;
            else if (value[index] === '}')
                depth -= 1;
            index += 1;
        }
        if (depth === 0)
            rest += '}';
    }
    return rest;
}
/**
 * Whether typed text can be a formula's body: ASCII, but for the arguments
 * of text commands. Chinese elsewhere is prose between two dollars.
 */
export function formulaText(value) {
    return !/[^\x00-\x7F]/.test(outsideTextArguments(value));
}
/** Body of a formula. A space after the opening `$` stays text. Spaces before the closing `$` are removed. */
export function formulaValue(raw) {
    if (!raw || raw[0] === ' ' || raw[0] === '\t' || raw.includes('\n'))
        return null;
    const value = raw.replace(/[ \t]+$/, '');
    if (!value || !formulaText(value))
        return null;
    return value;
}
/** The `$value$` covered by [from, to), when it is a real inline formula. */
export function readMathSource(doc, from, to) {
    if (from < 0 || to - from < 3 || to > doc.content.size)
        return null;
    const $from = doc.resolve(from);
    const $to = doc.resolve(to);
    if (!$from.sameParent($to) || !$from.parent.isTextblock || $from.parent.type.spec.code)
        return null;
    if ($from.marks().some((mark) => mark.type.spec.code || mark.type.name === 'code'))
        return null;
    const opener = $from.parentOffset;
    const closer = $to.parentOffset - 1;
    if (closer < opener || $from.parent.textBetween(opener, opener + 1) !== '$' || $from.parent.textBetween(closer, closer + 1) !== '$')
        return null;
    if (markAtOffset($from.parent, opener, literalDollarMarkName) || markAtOffset($from.parent, closer, literalDollarMarkName))
        return null;
    if (escapingBackslash($from.parent, opener) != null || escapingBackslash($from.parent, closer) != null)
        return null;
    const value = formulaValue($from.parent.textBetween(opener + 1, closer));
    if (!value)
        return null;
    const next = closer + 1 < $from.parent.content.size ? $from.parent.textBetween(closer + 1, closer + 2) : '';
    if (next >= '0' && next <= '9')
        return null;
    return { value };
}
/** Text of the inline run that contains `offset`. An atom ends the run. */
function textRunAround(parent, offset) {
    let text = '';
    let seen = 0;
    let fromOffset = 0;
    let passed = false;
    for (let index = 0; index < parent.childCount; index += 1) {
        const child = parent.child(index);
        if (!child.isText) {
            if (passed || seen >= offset)
                break;
            text = '';
            seen += child.nodeSize;
            fromOffset = seen;
            continue;
        }
        text += child.text ?? '';
        seen += child.nodeSize;
        if (seen >= offset)
            passed = true;
    }
    return { text, fromOffset };
}
export function dollarIndex(parent, runFrom, text, index) {
    if (text[index] !== '$')
        return false;
    if (backslashesBefore(text, index) % 2 === 1)
        return false;
    return !markAtOffset(parent, runFrom + index, literalDollarMarkName);
}
/**
 * The `$value$` already surrounding a caret, including a pair loaded as text.
 * This does not mark the pair live, so leaving it does not render or save it.
 */
export function openMathAround(doc, pos) {
    if (pos < 0 || pos > doc.content.size)
        return null;
    const $pos = doc.resolve(pos);
    if (!$pos.parent.isTextblock || $pos.parent.type.spec.code)
        return null;
    if ($pos.marks().some((mark) => mark.type.spec.code || mark.type.name === 'code'))
        return null;
    const run = textRunAround($pos.parent, $pos.parentOffset);
    const local = $pos.parentOffset - run.fromOffset;
    if (local <= 0 || local > run.text.length)
        return null;
    let opener = -1;
    for (let index = local - 1; index >= 0; index -= 1) {
        if (!dollarIndex($pos.parent, run.fromOffset, run.text, index))
            continue;
        opener = index;
        break;
    }
    if (opener < 0)
        return null;
    let closer = -1;
    for (let index = local; index < run.text.length; index += 1) {
        if (!dollarIndex($pos.parent, run.fromOffset, run.text, index))
            continue;
        closer = index;
        break;
    }
    if (closer < 0)
        return null;
    const from = $pos.start() + run.fromOffset + opener;
    const to = $pos.start() + run.fromOffset + closer + 1;
    const source = readMathSource(doc, from, to);
    if (!source)
        return null;
    return { from, to, value: source.value };
}
/** `\sin` inside a visible formula source. Offsets are into `text`, which includes the dollars. */
export function mathCommandSpans(text) {
    const spans = [];
    for (const match of text.matchAll(/\\[a-zA-Z]+/g)) {
        const index = match.index ?? 0;
        spans.push({ from: index, to: index + match[0].length });
    }
    return spans;
}
/**
 * The formula the caret is typing in: an open formula's source, or the
 * text after a `$` that does not close yet (`$\fr|`). Null in prose.
 */
export function formulaSourceAt(state, live) {
    const selection = state.selection;
    if (!(selection instanceof TextSelection) || !selection.empty)
        return null;
    const pos = selection.from;
    if (live && pos > live.from && pos < live.to) {
        const start = live.from + 1;
        return { start, text: state.doc.textBetween(start, live.to - 1), caret: pos - start };
    }
    const $pos = selection.$from;
    if (!$pos.parent.isTextblock || $pos.parent.type.spec.code)
        return null;
    if ($pos.marks().some((mark) => mark.type.spec.code || mark.type.name === 'code'))
        return null;
    const run = textRunAround($pos.parent, $pos.parentOffset);
    const local = $pos.parentOffset - run.fromOffset;
    if (local < 0 || local > run.text.length)
        return null;
    const dollars = [];
    for (let index = 0; index < run.text.length; index += 1) {
        if (dollarIndex($pos.parent, run.fromOffset, run.text, index))
            dollars.push(index);
    }
    const before = dollars.filter((index) => index < local);
    // An even count of dollars before it: that last one opens.
    const opener = before.at(-1);
    if (opener === undefined || before.length % 2 === 0)
        return null;
    const typed = run.text.slice(opener + 1, local);
    if (/^[ \t]/.test(typed) || !formulaText(typed))
        return null;
    const close = dollars.find((index) => index >= local) ?? run.text.length;
    const start = $pos.start() + run.fromOffset + opener + 1;
    return { start, text: run.text.slice(opener + 1, close), caret: local - opener - 1 };
}
