import { Plugin, Selection, TextSelection } from '@milkdown/prose/state';
import { $prose } from '@milkdown/utils';
import { isFormulaBlock } from '../math/formula-block.js';
/**
 * A block that opens when the caret comes into it (a formula's editor, a molecule's sheet), pasted or dropped: the
 * caret after it, not in it, as Notion leaves it. A paste ends with the caret at the end of what came in, which for
 * such a block is in its text, and it opened at once over what one was doing.
 * (Milkdown's clipboard plugin dispatches the paste without ProseMirror's `uiEvent`: the DOM event is what says it.)
 */
export function caretPastPasted(opensOnCaret) {
    let pasting = false;
    const began = () => {
        pasting = true;
        // Taken by nobody (nothing came in): forgotten.
        setTimeout(() => (pasting = false));
        return false;
    };
    return new Plugin({
        props: { handleDOMEvents: { paste: began, drop: began } },
        appendTransaction(transactions, _before, state) {
            const pasted = transactions.some((tr) => tr.docChanged && (pasting || ['paste', 'drop'].includes(String(tr.getMeta('uiEvent')))));
            if (!pasted)
                return null;
            pasting = false;
            const { selection } = state;
            if (!(selection instanceof TextSelection))
                return null;
            const { $from } = selection;
            if ($from.depth < 1 || !opensOnCaret($from.parent))
                return null;
            const tr = state.tr;
            const after = $from.after();
            // Last in the document (the AI's input, pasted into empty): a line after it for the caret, which had nowhere
            // to go but back in.
            const $after = state.doc.resolve(after);
            const paragraph = state.schema.nodes.paragraph;
            if (!$after.nodeAfter && paragraph && $after.parent.canReplaceWith($after.index(), $after.index(), paragraph)) {
                tr.insert(after, paragraph.create());
            }
            return tr.setSelection(Selection.near(tr.doc.resolve(after), 1));
        },
    });
}
/** The depth of the table, or the block of code, the position is in (the outermost); null for none. */
function inTableOrCode($pos) {
    for (let depth = 1; depth <= $pos.depth; depth++) {
        const node = $pos.node(depth);
        if (node.type.spec.tableRole === 'table')
            return depth;
        // A formula is caretPastPasted's (its editor kept shut); a block drawn as one unit (a molecule) is no code to write in.
        if (node.isTextblock && node.type.spec.code && !node.isAtom && !isFormulaBlock(node))
            return depth;
    }
    return null;
}
/**
 * A table or a block of code that ends what is pasted (columns, a sheet's or a page's table, Markdown ending in a
 * fence, code from VS Code): the caret in the line after it, one made if there is none, as Google Docs leaves it.
 * A paste ends with the caret at the end of what came in, which for these is their last cell or line: words typed on
 * went into the cell, and a second table pasted went over the first from there. Pasted where the caret already was in
 * a table or code (cells into the cells, smart-paste.ts; lines into code), the caret stays.
 */
export function caretPastPastedBlocks() {
    let pasting = false;
    return new Plugin({
        view(view) {
            const began = () => {
                pasting = true;
                // Taken by nobody (nothing came in): forgotten.
                setTimeout(() => (pasting = false));
            };
            // On the DOM event, capturing: the article's paste (smart-paste.ts) takes columns on it, ahead of the plugins'
            // handlers after its own; Milkdown's clipboard plugin dispatches without ProseMirror's `uiEvent`.
            view.dom.addEventListener('paste', began, true);
            return { destroy: () => view.dom.removeEventListener('paste', began, true) };
        },
        appendTransaction(transactions, before, state) {
            const pasted = transactions.some((tr) => tr.docChanged && (pasting || tr.getMeta('uiEvent') === 'paste'));
            if (!pasted)
                return null;
            pasting = false;
            const { selection } = state;
            if (!(selection instanceof TextSelection) || !selection.empty)
                return null;
            const depth = inTableOrCode(selection.$from);
            if (depth === null || inTableOrCode(before.selection.$from) !== null)
                return null;
            const after = selection.$from.after(depth);
            const $after = state.doc.resolve(after);
            const tr = state.tr;
            // A line of its own after it, as Google Docs and Notion leave one: an empty one there already taken, else one
            // made (in a paragraph with words after it, typing went in front of them).
            const next = $after.nodeAfter;
            if (!(next?.type.name === 'paragraph' && next.content.size === 0)) {
                const paragraph = state.schema.nodes.paragraph;
                if (!paragraph || !$after.parent.canReplaceWith($after.index(), $after.index(), paragraph))
                    return null;
                tr.insert(after, paragraph.create());
            }
            return tr.setSelection(TextSelection.create(tr.doc, after + 1)).scrollIntoView();
        },
    });
}
/** caretPastPastedBlocks for an editor: the article's and the AI's input. */
export const caretPastPastedBlocksPlugin = $prose(() => caretPastPastedBlocks());
