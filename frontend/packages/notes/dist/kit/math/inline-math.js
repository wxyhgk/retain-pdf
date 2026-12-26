import { SchemaReady, prosePluginsCtx } from '@milkdown/core';
import { NodeSelection, Plugin } from '@milkdown/prose/state';
import { DecorationSet } from '@milkdown/prose/view';
import { latexCompletion } from './inline/completion.js';
import { applyExpand, collapseMath } from './inline/edits.js';
import { inlineMathKeyDown, inlineMathKeys, inlineMathTextInput } from './inline/keys.js';
import { pasteInlineMath } from './inline/paste.js';
import { capsuleBarView, capsuleDecorations, placeCapsule, sourceDecorations } from './inline/capsule.js';
import { literalDollarSchema, mathPendingSchema } from './inline/schema.js';
import { openMathAround } from './inline/source.js';
import { idleMath, isArmedMeta, isLiveRange, liveMathKey, mapLive, mathPendingMarkName } from './inline/state.js';
import { openEmptyMathPair, planMathSource } from './inline/typing.js';
import { inlineMathViewPlugin } from './inline/view.js';
/**
 * Inline formulas (`$…$`): while the caret is in one, it stays drawn in its line and its source is written in a bar
 * under it (the capsule, after ArcMD); drawn as a formula once the caret leaves. The parts are in `inline/`: the marks
 * and the plugin's state (`state.ts`, `schema.ts`), reading a formula out of the text (`source.ts`), what typing does
 * (`typing.ts`, `keys.ts`), paste (`paste.ts`), the steps dispatched (`edits.ts`), the capsule (`capsule.ts`), the
 * drawn formula (`view.ts`) and the LaTeX completions (`completion.ts`). This file wires them into the editor; the
 * names other files use are exported from here.
 */
export { insertInlineFormula } from './inline/edits.js';
export { INLINE_FORMULA_KEY } from './inline/keys.js';
export { expandInlineMathSlice, splitInlineMath } from './inline/paste.js';
export { formulaSourceAt, mathCommandSpans, openMathAround, readMathSource } from './inline/source.js';
export { literalDollarMarkName, mathPendingMarkName } from './inline/state.js';
export { inlineMathKeyAction, dollarState, openEmptyMathPair, planArmedFormula, planDollarBlock, planDollarEscape, planDollarMath, planDollarPair, planExpandInlineMath, planLiteralDollarChar, planMathSource, planPromoteInlineMath, } from './inline/typing.js';
/** Where `transactions` changed the document, in the last one's document. */
function changedRanges(transactions) {
    let ranges = [];
    for (const transaction of transactions) {
        ranges = ranges.map((range) => ({ from: transaction.mapping.map(range.from, -1), to: transaction.mapping.map(range.to, 1) }));
        transaction.mapping.maps.forEach((map, index) => {
            const rest = transaction.mapping.slice(index + 1);
            map.forEach((_oldStart, _oldEnd, from, to) => ranges.push({ from: rest.map(from, -1), to: rest.map(to, 1) }));
        });
    }
    return ranges;
}
/** The runs of text marked `pending` in the textblocks that `ranges` touch. */
function pendingRuns(doc, ranges, pending) {
    const runs = [];
    const seen = new Set();
    for (const range of ranges) {
        const from = Math.max(0, Math.min(range.from, doc.content.size));
        const to = Math.max(from, Math.min(range.to, doc.content.size));
        doc.nodesBetween(from, to, (node, pos) => {
            if (!node.isTextblock)
                return true;
            if (seen.has(pos))
                return false;
            seen.add(pos);
            let run = null;
            node.forEach((child, offset) => {
                const at = pos + 1 + offset;
                if (child.isText && pending.isInSet(child.marks)) {
                    if (run && run.to === at)
                        run.to = at + child.nodeSize;
                    else
                        runs.push((run = { from: at, to: at + child.nodeSize }));
                }
                else
                    run = null;
            });
            return false;
        });
    }
    return runs;
}
/** Whether [from, to) is a `$…$` in one textblock that is not code: what can be open as a formula. */
function sourceRange(doc, from, to) {
    if (from < 0 || to > doc.content.size || to - from < 2)
        return false;
    const $from = doc.resolve(from);
    return $from.sameParent(doc.resolve(to)) && $from.parent.isTextblock && !$from.parent.type.spec.code;
}
function rangeFullyMarked(doc, from, to, markName) {
    let marked = true;
    let seen = false;
    doc.nodesBetween(from, to, (node) => {
        if (!marked)
            return false;
        if (!node.isText)
            return undefined;
        seen = true;
        if (!node.marks.some((mark) => mark.type.name === markName))
            marked = false;
        return false;
    });
    return seen && marked;
}
const inlineMathEditPlugin = (ctx) => async () => {
    await ctx.wait(SchemaReady);
    /** This editor's LaTeX completions. */
    const latex = latexCompletion();
    const plugin = new Plugin({
        key: liveMathKey,
        state: {
            init: () => idleMath,
            apply(tr, value) {
                const meta = tr.getMeta(liveMathKey);
                if (meta === null)
                    return idleMath;
                if (isLiveRange(meta))
                    return { live: meta.paired ? { from: meta.from, to: meta.to, paired: true } : { from: meta.from, to: meta.to }, arm: null };
                if (isArmedMeta(meta))
                    return { live: null, arm: meta.arm };
                let live = value.live;
                let arm = value.arm;
                if (tr.docChanged) {
                    if (live)
                        live = mapLive(tr, live);
                    if (arm != null)
                        arm = tr.mapping.map(arm, -1);
                }
                return { live, arm };
            },
        },
        appendTransaction(transactions, _oldState, newState) {
            if (transactions.some((transaction) => transaction.getMeta('composition')))
                return null;
            const edit = liveMathKey.getState(newState) ?? idleMath;
            const live = edit.live;
            const selection = newState.selection;
            if (!live) {
                // A formula's source given back by undo (or pasted from one being written) is marked as the source of
                // one: the one the caret is in is open again, the others are text.
                const pending = newState.schema.marks[mathPendingMarkName];
                const marked = pending && transactions.some((transaction) => transaction.docChanged) ? pendingRuns(newState.doc, changedRanges(transactions), pending) : [];
                if (pending && marked.length) {
                    const holder = selection.empty ? marked.find((run) => selection.from > run.from && selection.from < run.to) : undefined;
                    let tr = newState.tr;
                    for (const run of marked)
                        if (run !== holder)
                            tr = tr.removeMark(run.from, run.to, pending);
                    return holder ? tr.setMeta(liveMathKey, { from: holder.from, to: holder.to }) : tr;
                }
                if (edit.arm != null) {
                    const arm = edit.arm;
                    const left = !selection.empty ||
                        selection.from < arm ||
                        !newState.doc.resolve(arm).sameParent(newState.doc.resolve(selection.from));
                    if (left)
                        return newState.tr.setMeta(liveMathKey, { arm: null, live: null });
                }
                if (!selection.empty)
                    return null;
                const empty = openEmptyMathPair(newState.doc, selection.from);
                return empty ? newState.tr.setMeta(liveMathKey, empty) : null;
            }
            const plan = planMathSource(newState.doc, live, { from: selection.from, to: selection.to });
            if (plan.action === 'noop')
                return null;
            if (plan.action === 'clear') {
                let tr = newState.tr.setMeta(liveMathKey, null);
                const pending = newState.schema.marks[mathPendingMarkName];
                if (pending && live.from >= 0 && live.to <= newState.doc.content.size && live.from < live.to) {
                    tr = tr.removeMark(live.from, live.to, pending);
                }
                return tr;
            }
            if (plan.action === 'collapse')
                return collapseMath(newState, plan);
            // The source marked, empty or not yet a formula too: the mark's element is the capsule's bar (capsule.ts).
            const pending = newState.schema.marks[mathPendingMarkName];
            if (!pending || !sourceRange(newState.doc, live.from, live.to) || rangeFullyMarked(newState.doc, live.from, live.to, mathPendingMarkName))
                return null;
            const marked = newState.tr.addMark(live.from, live.to, pending.create());
            return marked.docChanged ? marked : null;
        },
        props: {
            decorations(state) {
                const edit = liveMathKey.getState(state) ?? idleMath;
                const live = edit.live;
                if (live && sourceRange(state.doc, live.from, live.to))
                    return capsuleDecorations(state, live.from, live.to);
                if (!state.selection.empty)
                    return DecorationSet.empty;
                const around = openMathAround(state.doc, state.selection.from);
                if (!around)
                    return DecorationSet.empty;
                return sourceDecorations(state, around.from, around.to);
            },
            handleTextInput(view, from, to, text) {
                return inlineMathTextInput(view, from, to, text);
            },
            handlePaste(view, event, slice) {
                return pasteInlineMath(view, event, slice);
            },
            handleKeyDown(view, event) {
                return inlineMathKeyDown(view, event, latex.key);
            },
            markViews: { [mathPendingMarkName]: (mark, view) => capsuleBarView(mark, view) },
            handleDOMEvents: {
                blur: (view) => {
                    latex.blur(view);
                    return false;
                },
            },
        },
        view(editorView) {
            latex.mount(editorView);
            const replace = () => placeCapsule(editorView);
            window.addEventListener('resize', replace);
            return {
                destroy() {
                    window.removeEventListener('resize', replace);
                    latex.destroy();
                },
                update(view) {
                    // The bar under its formula first: the commands offered go under the caret in it.
                    placeCapsule(view);
                    latex.offer(view);
                    const selection = view.state.selection;
                    if (!(selection instanceof NodeSelection) || selection.node.type.name !== 'math_inline')
                        return;
                    const pos = selection.from;
                    queueMicrotask(() => {
                        if (view.isDestroyed)
                            return;
                        const current = view.state.selection;
                        if (!(current instanceof NodeSelection) || current.from !== pos || current.node.type.name !== 'math_inline')
                            return;
                        applyExpand(view, pos, 'end');
                    });
                },
            };
        },
    });
    ctx.update(prosePluginsCtx, (plugins) => [plugin, ...plugins]);
    return () => {
        ctx.update(prosePluginsCtx, (plugins) => plugins.filter((item) => item !== plugin));
    };
};
export const inlineMathPlugins = [...literalDollarSchema, ...mathPendingSchema, inlineMathEditPlugin, inlineMathViewPlugin, inlineMathKeys];
