import { parserCtx } from '@milkdown/core';
import { Plugin, TextSelection } from '@milkdown/prose/state';
import { TableMap } from '@milkdown/prose/tables';
import { $prose } from '@milkdown/utils';
import { formulasAsText } from './math/formula-paste.js';
import { wordListsAsLists } from './word-paste.js';
import { caretPastPastedBlocksPlugin } from './blocks/caret-past-pasted.js';
import { pasteFitPlugins } from './clipboard/plugins.js';
import { MARKDOWN, blocksInPlace, markdownAsHtml, pasteMarkdown, pastedTable, tableMarkdown } from './text-paste.js';
/**
 * Pasting an address, as Notion takes it: over selected text, the text becomes a link to it; on its own, it comes in
 * as a link (its own text).
 * And columns copied as plain text (from a terminal, or a sheet that gave no
 * HTML): lines of cells between tabs, as many on each line, come in as a
 * table, the first line its header.
 * As SiYuan takes them: formulas copied from a page (drawn by KaTeX or
 * MathJax, or MathML, as on Wikipedia) come in as formulas, from the source
 * the page keeps beside them; and Markdown that a chat app put on the
 * clipboard as bare HTML (its marks as text) comes in as Markdown.
 * Cells pasted into a table (from a table, a sheet, columns of text), as SiYuan takes them: from the cell the
 * caret is in, each cell's text in place of what it held, as far as the table goes (it is not made larger, not split,
 * as the clipboard's own handling did, a table in the middle of it).
 * Anything else pastes as it did.
 */
/** The one address the clipboard holds, if that is all it holds. */
function pastedAddress(text) {
    const trimmed = text.trim();
    if (!trimmed || /\s/u.test(trimmed))
        return null;
    if (/^https?:\/\/[^\s/]+\.[^\s]+$/iu.test(trimmed) || /^https?:\/\/localhost(?::\d+)?\//iu.test(trimmed))
        return trimmed;
    return null;
}
/** The cells of the clipboard: an HTML table's, or columns of text (one line of them too); null for none. */
export function clipboardCells(html, text) {
    if (/<table[\s>]/iu.test(html)) {
        const page = new DOMParser().parseFromString(html, 'text/html');
        const rows = [...page.querySelectorAll('tr')].map((row) => [...row.querySelectorAll('th, td')].map((cell) => (cell.textContent ?? '').replace(/\s+/gu, ' ').trim()));
        return rows.some((row) => row.length) ? rows : null;
    }
    const lines = text.replace(/\r\n?/gu, '\n').replace(/\n+$/u, '').split('\n');
    return lines.some((line) => line.includes('\t')) ? lines.map((line) => line.split('\t')) : null;
}
/** `rows` put into the cells of the table the caret is in, from its cell on; false when it is in none. */
function pasteIntoCells(view, rows) {
    const { $from } = view.state.selection;
    let cellDepth = -1;
    let tableDepth = -1;
    for (let depth = $from.depth; depth > 0; depth--) {
        const role = $from.node(depth).type.spec.tableRole;
        if (cellDepth < 0 && (role === 'cell' || role === 'header_cell'))
            cellDepth = depth;
        if (role === 'table') {
            tableDepth = depth;
            break;
        }
    }
    if (cellDepth < 0 || tableDepth < 0)
        return false;
    const table = $from.node(tableDepth);
    const start = $from.start(tableDepth);
    const map = TableMap.get(table);
    const at = map.findCell($from.before(cellDepth) - start);
    const { schema } = view.state;
    const edits = [];
    rows.forEach((row, down) => {
        const y = at.top + down;
        if (y >= map.height)
            return;
        row.forEach((text, across) => {
            const x = at.left + across;
            if (x >= map.width)
                return;
            const pos = map.map[y * map.width + x];
            const cell = table.nodeAt(pos);
            edits.push({ from: start + pos + 1, to: start + pos + cell.nodeSize - 1, text, cell: start + pos });
        });
    });
    if (!edits.length)
        return false;
    // From the last back, so that what is put in does not move where the others go.
    let tr = view.state.tr;
    for (const edit of [...edits].sort((a, b) => b.from - a.from)) {
        const paragraph = schema.nodes.paragraph.create(null, edit.text ? schema.text(edit.text) : null);
        tr = tr.replaceWith(edit.from, edit.to, paragraph);
    }
    // The caret where it was: in the cell it pasted from, at the end of what went in.
    const first = tr.mapping.map(edits[0].cell);
    tr = tr.setSelection(TextSelection.near(tr.doc.resolve(first + 1 + tr.doc.nodeAt(first).content.size), -1));
    view.dispatch(tr.scrollIntoView());
    return true;
}
function pasteTable(ctx, view, rows) {
    const { $from } = view.state.selection;
    for (let depth = $from.depth; depth > 0; depth--)
        if ($from.node(depth).type.spec.tableRole)
            return false;
    const doc = ctx.get(parserCtx)(tableMarkdown(rows));
    if (!doc)
        return false;
    view.dispatch(blocksInPlace(view, doc.content).scrollIntoView());
    return true;
}
function paste(ctx, view, event) {
    const clipboard = event.clipboardData;
    const link = view.state.schema.marks.link;
    if (!clipboard || !link)
        return false;
    const { selection } = view.state;
    const { $from } = selection;
    const cells = clipboardCells(clipboard.getData('text/html'), clipboard.getData('text/plain'));
    if (cells && pasteIntoCells(view, cells)) {
        event.preventDefault();
        return true;
    }
    if ($from.parent.type.spec.code || !$from.parent.isTextblock || $from.marks().some((mark) => mark.type.spec.code))
        return false;
    const rows = clipboard.getData('text/html') ? null : pastedTable(clipboard.getData('text/plain'));
    if (rows && pasteTable(ctx, view, rows)) {
        event.preventDefault();
        return true;
    }
    // Markdown as plain text on an empty line (a table, a list): its blocks in the line's place, not after it.
    const onEmptyLine = selection.empty && $from.parent.type.name === 'paragraph' && $from.parent.content.size === 0;
    const plainMarkdown = !clipboard.getData('text/html') && onEmptyLine && MARKDOWN.test(clipboard.getData('text/plain'));
    if ((plainMarkdown || markdownAsHtml(clipboard.getData('text/html'), clipboard.getData('text/plain'))) && pasteMarkdown(ctx.get(parserCtx), view, clipboard.getData('text/plain'))) {
        event.preventDefault();
        return true;
    }
    // Blocks the editor copied (a video's, whose line is its address): not an address pasted.
    if (/data-pm-slice/u.test(clipboard.getData('text/html')))
        return false;
    const address = pastedAddress(clipboard.getData('text/plain'));
    if (!address)
        return false;
    const make = () => link.create({ href: address, title: null });
    let tr = view.state.tr;
    if (!selection.empty && selection instanceof TextSelection && $from.sameParent(selection.$to)) {
        tr = tr.addMark(selection.from, selection.to, make());
    }
    else if (selection.empty) {
        tr = tr.insert(selection.from, view.state.schema.text(address, [make()]));
        // Typing on after the link is not more of it.
        tr = tr.setSelection(TextSelection.create(tr.doc, selection.from + address.length)).removeStoredMark(link);
    }
    else {
        return false;
    }
    event.preventDefault();
    view.dispatch(tr.scrollIntoView());
    return true;
}
// On the DOM event, ahead of the clipboard's own handling, which would put the address in place of the text.
const pastePlugin = $prose((ctx) => new Plugin({
    props: {
        handleDOMEvents: { paste: (view, event) => paste(ctx, view, event) },
        transformPastedHTML: (html) => wordListsAsLists(formulasAsText(html)),
    },
}));
/**
 * A table or code ending what is pasted (here, by the clipboard's own handling): the caret on after it.
 * In a table's cell, in a heading, and at the ends of what is pasted: fitted to where it goes (clipboard/fit.ts).
 */
export const smartPastePlugins = [pastePlugin, caretPastPastedBlocksPlugin, pasteFitPlugins].flat();
