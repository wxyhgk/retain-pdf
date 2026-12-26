import { TextSelection } from '@milkdown/prose/state';
import { keymap } from '@milkdown/prose/keymap';
import { undoBoundary } from '../../undo-boundary.js';
import { $prose } from '@milkdown/utils';
import { displayFenceDollar, planDisplayParagraph, planFormulaFromParagraph, rememberPromotion } from '../display-fence.js';
import { typeBrace } from '../latex-assist.js';
import { applyExpand, applyFormulaEdit, closeTypedFormula, collapseMath, finishLiveMath, insertInlineFormula, leaveLiveMath } from './edits.js';
import { formulaSourceAt, readMathSource } from './source.js';
import { idleMath, literalDollarMarkName, liveMathKey, mathPendingMarkName } from './state.js';
import { planArmedFormula, planDollarBlock, planDollarEscape, planDollarMath, planDollarPair, planLiteralDollarChar } from './typing.js';
/** What typing and keys do to inline formulas (the plans are in `typing.ts`). */
/** Text typed into the editor: `$` closing or opening a formula, braces paired in one, text typed into an open source. Whether it was taken. */
export function inlineMathTextInput(view, from, to, text) {
    if (view.composing)
        return false;
    const edit = liveMathKey.getState(view.state) ?? idleMath;
    const live = edit.live;
    if ((text === '{' || text === '}') && from === to) {
        const source = formulaSourceAt(view.state, live);
        const brace = source ? typeBrace(source.text, source.caret, source.caret, text) : null;
        if (source && brace) {
            applyFormulaEdit(view, source, brace);
            return true;
        }
    }
    if (live && text !== '$' && text !== '\n' && from === to && from > live.from && from < live.to) {
        view.dispatch(view.state.tr.insertText(text, from).scrollIntoView());
        return true;
    }
    const literalChar = planLiteralDollarChar(view.state.doc, from, to, text);
    if (literalChar) {
        view.dispatch(view.state.tr.insertText(literalChar.text, literalChar.from, literalChar.to).scrollIntoView());
        return true;
    }
    if (text !== '$')
        return false;
    if (live && from === to && from > live.from && from === live.to - 1) {
        const source = readMathSource(view.state.doc, live.from, live.to);
        if (source) {
            const committed = collapseMath(view.state, {
                from: live.from,
                to: live.to,
                value: source.value,
                cursor: live.from + 1,
            });
            if (committed) {
                // A step of its own: undo gives back the source as typed.
                undoBoundary(view.state, committed);
                view.dispatch(committed.setMeta(liveMathKey, { arm: committed.selection.from, live: null }));
                return true;
            }
        }
        // Typed over the closing `$` of a pair that is not a formula (empty: `$$`): past it, as text.
        return leaveLiveMath(view, live);
    }
    if (!live && from === to && compileDisplayFence(view, from))
        return true;
    const armed = !live && edit.arm != null && from === to ? planArmedFormula(view.state.doc, edit.arm, from) : null;
    if (armed)
        return closeTypedFormula(view, armed, true);
    const dropArm = !live && edit.arm != null && from === to;
    const plan = planDollarMath(view.state.doc, from, to);
    if (!plan)
        return false;
    const pair = !live && plan.kind === 'literal' && plan.from === from ? planDollarPair(view.state.doc, from, to) : null;
    if (pair) {
        const tr = view.state.tr.insertText('$$', pair.at);
        view.dispatch(tr
            .setSelection(TextSelection.create(tr.doc, pair.at + 1))
            .setMeta(liveMathKey, { from: pair.at, to: pair.at + 2, paired: true })
            .scrollIntoView());
        return true;
    }
    if (plan.kind === 'literal') {
        const literal = view.state.schema.marks[literalDollarMarkName];
        if (literal && plan.from < from) {
            const base = (view.state.storedMarks ?? view.state.selection.$from.marks()).filter((mark) => mark.type.name !== literalDollarMarkName && mark.type.name !== mathPendingMarkName);
            const dollar = view.state.schema.text('$', [...base, literal.create()]);
            let tr = view.state.tr.replaceWith(plan.from, plan.to, dollar).setStoredMarks(base);
            if (dropArm)
                tr = tr.setMeta(liveMathKey, { arm: null, live: null });
            view.dispatch(tr.scrollIntoView());
            return true;
        }
        let tr = view.state.tr.insertText('$', plan.from, plan.to);
        if (dropArm)
            tr = tr.setMeta(liveMathKey, { arm: null, live: null });
        view.dispatch(tr.scrollIntoView());
        return true;
    }
    return closeTypedFormula(view, plan, false);
}
/**
 * A `$` typed at the end of a line `$$ … `: as text (no pair), and the one that closes `$$ … $$` makes the line that
 * formula, opened to go on writing it (Backspace or Esc right after gives the line back). Whether it was taken.
 */
function compileDisplayFence(view, pos) {
    const $pos = view.state.doc.resolve(pos);
    if (!$pos.parent.isTextblock || $pos.parent.type.spec.code || $pos.parentOffset !== $pos.parent.content.size)
        return false;
    if ($pos.parent.childCount !== 1 || !$pos.parent.firstChild?.isText)
        return false;
    const before = $pos.parent.textContent;
    const fence = displayFenceDollar(before);
    if (!fence)
        return false;
    if (fence.kind === 'literal') {
        view.dispatch(view.state.tr.insertText('$', pos).scrollIntoView());
        return true;
    }
    const plan = planFormulaFromParagraph(view.state.doc, pos, fence.formula);
    if (!plan)
        return false;
    let tr = view.state.tr.replaceWith(plan.from, plan.to, plan.nodes);
    tr = tr.setSelection(TextSelection.create(tr.doc, plan.cursor)).setMeta(liveMathKey, null).scrollIntoView();
    view.dispatch(tr);
    const size = plan.nodes.reduce((sum, node) => sum + node.nodeSize, 0);
    rememberPromotion(view, plan.from, plan.from + size, `${before}$`, $pos.parent.attrs);
    return true;
}
/** Makes `$$` (or `$|$` being written) and Enter a formula block, as `plan` has it; Backspace or Esc right after gives the line back. */
function dollarBlock(view, plan) {
    const paragraph = view.state.doc.resolve(plan.from + 1).parent;
    let tr = view.state.tr.replaceWith(plan.from, plan.to, plan.nodes);
    const cursor = Math.max(0, Math.min(plan.cursor, tr.doc.content.size));
    tr = tr.setSelection(TextSelection.near(tr.doc.resolve(cursor), 1)).setMeta(liveMathKey, null).scrollIntoView();
    view.dispatch(tr);
    const size = plan.nodes.reduce((sum, node) => sum + node.nodeSize, 0);
    rememberPromotion(view, plan.from, plan.from + size, '$$', paragraph.attrs);
    return true;
}
/**
 * A key without modifiers: the LaTeX help's first (`latexKey`), then Esc and Enter finishing a formula or making a
 * formula block, and arrows or deleting into a formula opening its source. Whether it was taken.
 */
export function inlineMathKeyDown(view, event, latexKey) {
    if (event.shiftKey || event.altKey || event.metaKey || event.ctrlKey || event.isComposing)
        return false;
    const selection = view.state.selection;
    if (!(selection instanceof TextSelection) || !selection.empty)
        return false;
    if (latexKey(view, event))
        return true;
    const live = (liveMathKey.getState(view.state) ?? idleMath).live;
    const inside = Boolean(live && selection.from > live.from && selection.from < live.to);
    if (event.key === 'Escape') {
        if (inside && live?.paired && !readMathSource(view.state.doc, live.from, live.to)) {
            // The closing `$` came with the opening one and nothing that is a formula is in it yet (`$`, `$5 元`):
            // taken away, the `$` stays as typed. With a formula in it, Esc finishes it, as before.
            let tr = view.state.tr.delete(live.to - 1, live.to);
            const pending = view.state.schema.marks[mathPendingMarkName];
            if (pending)
                tr = tr.removeMark(live.from, live.to - 1, pending);
            // Not a delimiter any more (as `\$` typed): the next `$` opens a formula.
            const literal = view.state.schema.marks[literalDollarMarkName];
            if (literal)
                tr = tr.addMark(live.from, live.from + 1, literal.create());
            view.dispatch(tr.setMeta(liveMathKey, null).scrollIntoView());
            return true;
        }
        if (inside && live && finishLiveMath(view, live))
            return true;
        if (inside && live)
            return leaveLiveMath(view, live);
        const escapePlan = planDollarEscape(view.state.doc, selection.from);
        if (!escapePlan)
            return false;
        const at = escapePlan.at;
        let tr = view.state.tr.insertText('$', at);
        tr = tr
            .setSelection(TextSelection.create(tr.doc, at))
            .setMeta(liveMathKey, { from: at - 1, to: at + 1 })
            .scrollIntoView();
        view.dispatch(tr);
        return true;
    }
    if (event.key === 'Enter') {
        if (inside && live) {
            if (finishLiveMath(view, live))
                return true;
            const blockFromInside = planDollarBlock(view.state.doc, live.to);
            if (blockFromInside)
                return dollarBlock(view, blockFromInside);
            return leaveLiveMath(view, live);
        }
        const blockPlan = planDollarBlock(view.state.doc, selection.from);
        if (blockPlan)
            return dollarBlock(view, blockPlan);
        const display = planDisplayParagraph(view.state.doc, selection.from);
        if (!display)
            return false;
        const tr = view.state.tr.replaceWith(display.from, display.to, display.nodes);
        view.dispatch(tr.setSelection(TextSelection.create(tr.doc, display.cursor)).setMeta(liveMathKey, null).scrollIntoView());
        return true;
    }
    if (event.key === 'Backspace' && inside && live && live.to - live.from === 2) {
        // An empty pair `$|$`: both dollars go.
        const pending = view.state.schema.marks[mathPendingMarkName];
        let tr = view.state.tr.delete(live.from, live.to);
        if (pending)
            tr = tr.removeStoredMark(pending);
        view.dispatch(tr.setMeta(liveMathKey, null).scrollIntoView());
        return true;
    }
    // Moving or deleting into a formula opens its source, rather than passing or deleting it whole.
    if ((event.key === 'ArrowRight' || event.key === 'Delete') && selection.$from.nodeAfter?.type.name === 'math_inline') {
        return applyExpand(view, selection.from, 'start');
    }
    const before = selection.$from.nodeBefore;
    if ((event.key === 'ArrowLeft' || event.key === 'Backspace') && before?.type.name === 'math_inline') {
        return applyExpand(view, selection.from - before.nodeSize, 'end');
    }
    return false;
}
/** ⌘⇧E (Ctrl elsewhere): an inline formula where the caret is. Listed in 设置 › 快捷键 from here. */
export const INLINE_FORMULA_KEY = 'Mod-Shift-e';
export const inlineMathKeys = $prose(() => keymap({ [INLINE_FORMULA_KEY]: (_state, _dispatch, view) => (view ? insertInlineFormula(view) : false) }));
