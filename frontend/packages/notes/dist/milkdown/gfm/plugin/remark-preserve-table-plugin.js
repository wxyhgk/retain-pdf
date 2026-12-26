import { $remark } from '@milkdown/utils';
import { gfmTableToMarkdown } from 'mdast-util-gfm-table';
import { visit } from 'unist-util-visit';
import { withMeta } from '../internal/index.js';
const WIDE = /[ᄀ-ᅟ⺀-〾ぁ-㏿㐀-䶿一-鿿ꥠ-꥿가-힣豈-﫿︰-﹏＀-｠￠-￦]|[\u{20000}-\u{3FFFD}]/u;
/// How wide text looks in a monospaced font: CJK characters take two columns.
export function displayWidth(text) {
    let width = 0;
    for (const char of text)
        width += WIDE.test(char) ? 2 : 1;
    return width;
}
/// The columns of a row's pipes, counting characters with `measure`.
function pipeColumns(line, measure) {
    const columns = [];
    for (let index = 0; index < line.length; index += 1) {
        if (line[index] === '\\')
            index += 1;
        else if (line[index] === '|')
            columns.push(measure(line.slice(0, index)));
    }
    return columns.join(',');
}
/// `length` or `width` when every row puts its pipes in the same columns.
function pipeAlignOf(lines) {
    const same = (measure) => new Set(lines.map((line) => pipeColumns(line, measure))).size === 1;
    if (same((text) => text.length))
        return 'length';
    if (same(displayWidth))
        return 'width';
    return 'none';
}
/// The alignment a delimiter row gives each column.
function alignOf(delimiter) {
    return delimiter
        .trim()
        .replace(/^\|/u, '')
        .replace(/\|$/u, '')
        .split('|')
        .map((cell) => {
        const text = cell.trim();
        const left = text.startsWith(':');
        const right = text.endsWith(':');
        return left && right ? 'center' : left ? 'left' : right ? 'right' : null;
    });
}
/// The comment before a table that gives its columns' widths in px.
const WIDTHS = /^<!--\s*colwidths:\s*(\d+(?:\s+\d+)*)\s*-->$/u;
/// The widths a block gives the table after it, if it is that comment (HTML
/// may be wrapped in a paragraph by then).
function widthsOf(node) {
    const block = node;
    const html = block?.type === 'paragraph' && block.children?.length === 1
        ? block.children[0]
        : block;
    if (html?.type !== 'html')
        return null;
    const found = WIDTHS.exec(String(html.value ?? '').trim());
    return found ? found[1].split(/\s+/u).map(Number) : null;
}
const writers = {
    length: gfmTableToMarkdown({}).handlers.table,
    width: gfmTableToMarkdown({ stringLength: displayWidth }).handlers
        .table,
    none: gfmTableToMarkdown({ tablePipeAlign: false }).handlers.table,
};
const table = (node, parent, state, info) => {
    const style = node.pipeAlign;
    const written = (writers[style ?? 'length'] ?? writers.length)(node, parent, state, info);
    const widths = node.widths?.length
        ? `<!-- colwidths: ${node.widths.map((width) => Math.round(width)).join(' ')} -->\n`
        : '';
    if (style !== 'none' || !node.delimiter)
        return widths + written;
    // Unpadded tables keep their delimiter row while the columns stay the same.
    const align = (node.align ?? []).map((value) => value ?? null);
    const kept = alignOf(node.delimiter);
    if (kept.join() !== align.join())
        return widths + written;
    const lines = written.split('\n');
    if (lines.length < 2)
        return widths + written;
    lines[1] = node.delimiter.trim();
    return widths + lines.join('\n');
};
function preserveTable() {
    const data = this.data();
    (data.toMarkdownExtensions ??= []).push({ handlers: { table } });
    return (tree, file) => {
        const source = String(file.value ?? '').split(/\r?\n/u);
        // A table's widths, from the comment right before it, taken into it.
        visit(tree, 'table', (node, index, parent) => {
            const siblings = parent?.children;
            if (index === undefined || !index || !siblings)
                return;
            const widths = widthsOf(siblings[index - 1]);
            if (!widths)
                return;
            node.widths = widths;
            siblings.splice(index - 1, 1);
            return index;
        });
        visit(tree, 'table', (node) => {
            const position = node.position;
            if (!position)
                return;
            const column = position.start.column - 1;
            const lines = source
                .slice(position.start.line - 1, position.end.line)
                .map((line) => line.slice(column).trimEnd());
            if (lines.length < 2)
                return;
            node.pipeAlign = pipeAlignOf(lines);
            node.delimiter = lines[1];
        });
    };
}
/// This plugin keeps how the author laid out a table: pipes padded into
/// columns (by characters or by CJK display width) or not, and the delimiter
/// row of an unpadded table. Without it every table is padded on save.
export const remarkPreserveTable = $remark('remarkPreserveTable', () => preserveTable);
withMeta(remarkPreserveTable.plugin, {
    displayName: 'Remark<remarkPreserveTable>',
    group: 'Remark',
});
withMeta(remarkPreserveTable.options, {
    displayName: 'RemarkConfig<remarkPreserveTable>',
    group: 'Remark',
});
