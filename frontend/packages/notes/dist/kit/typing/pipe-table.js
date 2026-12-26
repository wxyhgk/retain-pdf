// 来自 RetainNote（MIT）：packages/editor-kit/typing/pipe-table.ts @ 6f88550e
// Behaviour after ArcMD (https://github.com/Ciao1019/ArcMD), internal/document/mathinput.go, MIT License.
import { TextSelection } from '@milkdown/prose/state';
/**
 * A pipe row typed as a line, `| 交互路径 | 单帧构建 (P50) |`, and ↩ at its end: a table with that row as its header
 * and one empty row under it, the caret in that row's first cell. The cells keep their marks; `\|` is a pipe in a cell;
 * a row of `---` only (the separator typed first) makes an empty header.
 */
/**
 * The cells of a pipe row, as [from, to) offsets into `line` with the spaces round each trimmed off; null when it is
 * not one. It starts with `|` (spaces before it aside); a closing `|` may be left off when there are two pipes at
 * least; it has two cells at least. An escaped pipe (`\|`) does not divide.
 */
export function splitPipeCells(line) {
    const lead = line.length - line.trimStart().length;
    if (line[lead] !== '|' || /[\r\n\u2028]/u.test(line))
        return null;
    const pipes = [];
    for (let at = lead; at < line.length; at += 1) {
        if (line[at] === '\\' && at + 1 < line.length) {
            at += 1;
            continue;
        }
        if (line[at] === '|')
            pipes.push(at);
    }
    if (pipes.length < 2)
        return null;
    const closed = pipes[pipes.length - 1] === line.trimEnd().length - 1;
    const count = closed ? pipes.length - 1 : pipes.length;
    const cells = [];
    for (let index = 0; index < count; index += 1) {
        const start = pipes[index] + 1;
        const end = index + 1 < pipes.length ? pipes[index + 1] : line.length;
        const piece = line.slice(start, end);
        const left = piece.length - piece.trimStart().length;
        const right = piece.trimEnd().length;
        cells.push([start + left, start + Math.max(left, right)]);
    }
    return cells.length >= 2 ? cells : null;
}
/** A cell of a separator row: `---`, `:--`, `--:`, `:-:` (two dashes at least). */
export function isPipeRuleCell(text) {
    const bare = text.trim().replace(/^:/u, '').replace(/:$/u, '');
    return bare.length >= 2 && /^-+$/u.test(bare);
}
/** A cell's content: that stretch of the line, its marks kept, `\|` a pipe. */
function cellContent(state, start, from, to) {
    const slice = state.doc.slice(start + from, start + to).content;
    const pieces = [];
    slice.forEach((node) => {
        if (node.isText && node.text?.includes('\\|'))
            pieces.push(state.schema.text(node.text.replaceAll('\\|', '|'), node.marks));
        else
            pieces.push(node);
    });
    return pieces;
}
/**
 * ↩ at the end of a paragraph that is a pipe row: the transaction making it a table (the caret in the first cell of
 * its empty row), or null. Where a table may not go (in a list item's first line, a heading), nothing.
 */
export function pipeTableEnter(state) {
    const { selection, schema } = state;
    if (!(selection instanceof TextSelection) || !selection.empty)
        return null;
    const { $from } = selection;
    const paragraph = $from.parent;
    if (paragraph.type.name !== 'paragraph' || $from.parentOffset !== paragraph.content.size)
        return null;
    if (state.storedMarks?.some((mark) => mark.type.spec.code) || $from.marks().some((mark) => mark.type.spec.code))
        return null;
    const nodes = schema.nodes;
    const [table, headerRow, header, row, cell] = [nodes.table, nodes.table_header_row, nodes.table_header, nodes.table_row, nodes.table_cell];
    if (!table || !headerRow || !header || !row || !cell || !nodes.paragraph)
        return null;
    // Each inline node one character (`\uFFFC`), as its size in the document, so offsets are positions.
    const line = paragraph.textBetween(0, paragraph.content.size, undefined, (node) => (node.type.name === 'hardbreak' ? '\n' : '\uFFFC'));
    if (line.length !== paragraph.content.size)
        return null;
    const cells = splitPipeCells(line);
    if (!cells)
        return null;
    const holder = $from.node(-1);
    const index = $from.index(-1);
    if (holder.type.name === 'list_item' && index === 0)
        return null;
    if (!holder.canReplaceWith(index, index + 1, table))
        return null;
    const start = $from.start();
    const empty = cells.every(([from, to]) => isPipeRuleCell(line.slice(from, to)));
    // No alignment, as a separator row of plain `---` (not `:---`).
    const plainAlign = (type) => ('alignment' in (type.spec.attrs ?? {}) ? { alignment: null } : null);
    const headers = cells.map(([from, to]) => header.create(plainAlign(header), nodes.paragraph.create(null, empty ? null : cellContent(state, start, from, to))));
    const body = cells.map(() => cell.create(plainAlign(cell), nodes.paragraph.create()));
    const made = table.createChecked(null, [headerRow.create(null, headers), row.create(null, body)]);
    const before = $from.before();
    const tr = state.tr.replaceWith(before, $from.after(), made);
    // Into the table, past the header row, into the first cell's paragraph.
    const firstBody = before + 1 + made.firstChild.nodeSize + 1 + 1 + 1;
    return tr.setSelection(TextSelection.create(tr.doc, firstBody)).setStoredMarks([]).scrollIntoView();
}
