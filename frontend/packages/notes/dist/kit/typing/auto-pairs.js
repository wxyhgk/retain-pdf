// 来自 RetainNote（MIT）：packages/editor-kit/typing/smart-typing.ts @ 6f88550e
// Behaviour after ArcMD (https://github.com/Ciao1019/ArcMD), internal/editor/livecompile.go, autopair.go and
// autospace.go, MIT License. Here nothing is drawn round the pair (RetainNote draws a capsule and a ⇥).
import { Plugin, PluginKey, TextSelection } from '@milkdown/prose/state';
import { closesPair, planPair, planWrap } from './smart-input.js';
import { caretLine, inProse, plain } from './caret-line.js';
export const autoPairKey = new PluginKey('auto-pairs');
/** Whether the change of `tr` is undoing, redoing or a paste: pairs are let go of. */
function elsewhere(tr) {
    const ui = tr.getMeta('uiEvent');
    return Boolean(tr.getMeta('history$') || tr.getMeta('paste') || ui === 'paste' || ui === 'drop' || ui === 'cut');
}
/**
 * `pair` after `tr`: kept while each change is between its opener and closer (typing in it) or clear of both (a long
 * article's next part put in far away), and both are still there; a change touching either lets it go.
 */
export function mapPair(tr, pair) {
    let { open, close } = pair;
    for (const step of tr.steps) {
        const map = step.getMap();
        let kept = true;
        map.forEach((oldStart, oldEnd) => {
            const inside = oldStart >= open + 1 && oldEnd <= close;
            const clear = oldEnd <= open || oldStart >= close + 1;
            if (!inside && !clear)
                kept = false;
        });
        if (!kept)
            return null;
        open = map.map(open, 1);
        close = map.map(close, 1);
    }
    const { doc } = tr;
    if (close <= open || close + 1 > doc.content.size)
        return null;
    if (doc.textBetween(open, open + 1) !== pair.openText || doc.textBetween(close, close + 1) !== pair.closeText)
        return null;
    return { ...pair, open, close };
}
/** The pair the caret is in (the innermost) among `pairs`, when nothing is selected. */
function pairAround(pairs, selection) {
    if (!selection.empty)
        return null;
    for (let index = pairs.length - 1; index >= 0; index -= 1) {
        const pair = pairs[index];
        if (selection.from > pair.open && selection.from <= pair.close)
            return pair;
    }
    return null;
}
/** The pair the caret is in (the innermost), when nothing is selected. */
export function activePair(state) {
    return pairAround(autoPairKey.getState(state)?.pairs ?? [], state.selection);
}
/** Typing an opener: the pair, the caret between; over selected text, the text wrapped and still selected. Null to type it as it is. */
export function pairInput(state, from, to, text) {
    if (text.length !== 1 || !inProse(state, from, to))
        return null;
    const $from = state.doc.resolve(from);
    const line = caretLine($from);
    if (!line)
        return null;
    const marks = state.storedMarks ?? $from.marks();
    if (from !== to) {
        const wrap = planWrap(line.before, text);
        if (!wrap)
            return null;
        const tr = state.tr.insert(to, state.schema.text(wrap.close, marks)).insert(from, state.schema.text(wrap.open, marks));
        tr.setSelection(TextSelection.create(tr.doc, from + 1, to + 1));
        return tr.setMeta(autoPairKey, { add: { open: from, close: to + 1, openText: wrap.open, closeText: wrap.close } });
    }
    const plan = planPair(line.before, line.after, text);
    if (!plan)
        return null;
    const tr = state.tr.insertText(plan.open + plan.close, from, to);
    tr.setSelection(TextSelection.create(tr.doc, from + 1));
    return tr.setMeta(autoPairKey, { add: { open: from, close: from + 1, openText: plan.open, closeText: plan.close } });
}
export function autoPairsPlugin(options) {
    return new Plugin({
        key: autoPairKey,
        state: {
            init: () => ({ pairs: [] }),
            apply(tr, before, _old, state) {
                const meta = (tr.getMeta(autoPairKey) ?? {});
                let pairs = before.pairs;
                if (tr.docChanged)
                    pairs = elsewhere(tr) ? [] : pairs.flatMap((pair) => mapPair(tr, pair) ?? []);
                if (meta.drop)
                    pairs = pairs.filter((pair) => pair.open !== meta.drop.open || pair.close !== meta.drop.close);
                if (meta.add)
                    pairs = [...pairs, meta.add];
                // The caret gone out of a pair: it is let go of.
                const { selection } = state;
                pairs = pairs.filter((pair) => selection.from > pair.open && selection.to <= pair.close);
                return { pairs };
            },
        },
        appendTransaction(transactions, old, state) {
            // An empty pair whose opener went (`[[` asking for a page, `[@` for a work to cite, ⌫): its closer goes too.
            if (transactions.some((tr) => elsewhere(tr) || tr.getMeta('composition')) || !transactions.some((tr) => tr.docChanged))
                return null;
            const pairs = autoPairKey.getState(old)?.pairs ?? [];
            let tr = null;
            for (const pair of pairs) {
                if (pair.close !== pair.open + 1)
                    continue;
                let at = pair.close;
                let gone = false;
                for (const each of transactions) {
                    if (at == null)
                        break;
                    const opener = each.mapping.mapResult(pair.open, 1);
                    if (opener.deletedAfter)
                        gone = true;
                    const closer = each.mapping.mapResult(at, 1);
                    at = closer.deletedAfter ? null : closer.pos;
                }
                if (!gone || at == null)
                    continue;
                if (state.doc.textBetween(at, Math.min(at + 1, state.doc.content.size)) !== pair.closeText)
                    continue;
                if (at > 0 && state.doc.textBetween(at - 1, at) === pair.openText)
                    continue;
                tr = (tr ?? state.tr).delete(at, at + 1);
            }
            return tr;
        },
        props: {
            handleTextInput(view, from, to, text) {
                if (view.composing || options.pairs?.() === false)
                    return false;
                const { state } = view;
                const pair = from === to ? activePair(state) : null;
                if (pair && from === pair.close && closesPair(pair.closeText, text)) {
                    // A straight quote over its curly closer: the caret goes past it.
                    if (text !== pair.closeText) {
                        view.dispatch(state.tr.setSelection(TextSelection.create(state.doc, pair.close + 1)).setMeta(autoPairKey, { drop: pair }));
                        return true;
                    }
                    // The closer typed: the one put in goes, and the one typed comes in its place as typed (so that `)` still
                    // ends a link `[文字](地址)`, `】` a to-do `【】`).
                    view.dispatch(state.tr.delete(pair.close, pair.close + 1).setMeta(autoPairKey, { drop: pair }).setMeta('addToHistory', false));
                    return false;
                }
                const tr = pairInput(state, from, to, text);
                if (!tr)
                    return false;
                view.dispatch(tr.scrollIntoView());
                return true;
            },
            handleKeyDown(view, event) {
                if (!plain(event) || event.key !== 'Tab')
                    return false;
                const pair = activePair(view.state);
                if (!pair)
                    return false;
                const { state } = view;
                view.dispatch(state.tr.setSelection(TextSelection.create(state.doc, pair.close + 1)).setMeta(autoPairKey, { drop: pair }).scrollIntoView());
                return true;
            },
        },
    });
}
/** ⌫ in an empty pair: both go. */
export function deleteEmptyPair(state, dispatch) {
    const pair = activePair(state);
    if (!pair || pair.close !== pair.open + 1 || state.selection.from !== pair.close)
        return false;
    dispatch?.(state.tr.delete(pair.open, pair.close + 1).setMeta(autoPairKey, { drop: pair }).scrollIntoView());
    return true;
}
