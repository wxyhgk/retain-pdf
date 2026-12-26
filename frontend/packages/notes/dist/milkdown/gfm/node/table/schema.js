import { tableNodes } from '@milkdown/prose/tables';
import { $nodeSchema } from '@milkdown/utils';
import { withMeta } from '../../internal/index.js';
const originalSchema = tableNodes({
    tableGroup: 'block',
    cellContent: 'paragraph',
    cellAttributes: {
        // None ('') when the HTML says none: a table copied and pasted back, or
        // one from a page or a sheet, is not made left-aligned (`| :--- |`).
        alignment: {
            default: 'left',
            getFromDOM: (dom) => dom.style.textAlign || '',
            setDOMAttr: (value, attrs) => {
                if (value)
                    attrs.style = `text-align: ${value}`;
            },
        },
    },
});
/// Schema for table node.
export const tableSchema = $nodeSchema('table', () => ({
    ...originalSchema.table,
    content: 'table_header_row table_row+',
    disableDropCursor: true,
    // How the Markdown was written goes with a copy, to be written the same
    // when pasted (not padded, its delimiter row as it was).
    parseDOM: [
        {
            tag: 'table',
            getAttrs: (dom) => {
                const widths = dom.dataset.widths
                    ?.split(' ')
                    .map(Number)
                    .filter((width) => width > 0);
                return {
                    pipeAlign: dom.dataset.pipeAlign ?? '',
                    delimiter: dom.dataset.delimiter ?? '',
                    widths: widths?.length ? widths : null,
                };
            },
        },
    ],
    toDOM: (node) => [
        'table',
        {
            ...(node.attrs.pipeAlign
                ? { 'data-pipe-align': node.attrs.pipeAlign }
                : {}),
            ...(node.attrs.delimiter
                ? { 'data-delimiter': node.attrs.delimiter }
                : {}),
            ...(node.attrs.widths?.length
                ? { 'data-widths': node.attrs.widths.join(' ') }
                : {}),
        },
        ['tbody', 0],
    ],
    attrs: {
        ...originalSchema.table.attrs,
        /// How the author lined up the pipes: `length` (padded to the same
        /// column), `width` (padded for CJK display width) or `none`.
        pipeAlign: { default: '', validate: 'string' },
        /// The delimiter row as written (`| --- | :---: |`).
        delimiter: { default: '', validate: 'string' },
        /// Each column's width in px, when they were made so (dragged at their
        /// edges); null when the table shares out the width itself. Written as a
        /// comment before the table: `<!-- colwidths: 120 240 80 -->`.
        widths: { default: null },
    },
    parseMarkdown: {
        match: (node) => node.type === 'table',
        runner: (state, node, type) => {
            const align = node.align;
            const children = node.children.map((x, i) => ({
                ...x,
                align,
                isHeader: i === 0,
            }));
            state.openNode(type, {
                pipeAlign: node.pipeAlign ?? '',
                delimiter: node.delimiter ?? '',
                widths: node.widths ?? null,
            });
            state.next(children);
            state.closeNode();
        },
    },
    toMarkdown: {
        match: (node) => node.type.name === 'table',
        runner: (state, node) => {
            const firstLine = node.content.firstChild?.content;
            if (!firstLine)
                return;
            const align = [];
            firstLine.forEach((cell) => {
                align.push(cell.attrs.alignment);
            });
            const widths = node.attrs.widths;
            state.openNode('table', undefined, {
                align,
                ...(node.attrs.pipeAlign ? { pipeAlign: node.attrs.pipeAlign } : {}),
                ...(node.attrs.delimiter ? { delimiter: node.attrs.delimiter } : {}),
                // As many as there are columns now (one added since takes the last's).
                ...(widths?.length
                    ? {
                        widths: align.map((_, index) => widths[index] ?? widths[widths.length - 1]),
                    }
                    : {}),
            });
            state.next(node.content);
            state.closeNode();
        },
    },
}));
withMeta(tableSchema.node, {
    displayName: 'NodeSchema<table>',
    group: 'Table',
});
withMeta(tableSchema.ctx, {
    displayName: 'NodeSchemaCtx<table>',
    group: 'Table',
});
/// Schema for table header row node.
export const tableHeaderRowSchema = $nodeSchema('table_header_row', () => ({
    ...originalSchema.table_row,
    disableDropCursor: true,
    content: '(table_header)*',
    parseDOM: [
        { tag: 'tr[data-is-header]' },
        {
            tag: 'tr',
            getAttrs: (dom) => {
                if (dom instanceof HTMLElement) {
                    const hasHeader = dom.querySelector('th');
                    return hasHeader ? {} : false;
                }
                return false;
            },
        },
    ],
    toDOM() {
        return ['tr', { 'data-is-header': true }, 0];
    },
    parseMarkdown: {
        match: (node) => Boolean(node.type === 'tableRow' && node.isHeader),
        runner: (state, node, type) => {
            const align = node.align;
            const children = node.children.map((x, i) => ({
                ...x,
                align: align[i],
                isHeader: node.isHeader,
            }));
            state.openNode(type);
            state.next(children);
            state.closeNode();
        },
    },
    toMarkdown: {
        match: (node) => node.type.name === 'table_header_row',
        runner: (state, node) => {
            // if the row is empty, we don't need to create a table row
            // prevent remark from crashing
            if (node.content.size === 0) {
                return;
            }
            state.openNode('tableRow', undefined, { isHeader: true });
            state.next(node.content);
            state.closeNode();
        },
    },
}));
withMeta(tableHeaderRowSchema.node, {
    displayName: 'NodeSchema<tableHeaderRow>',
    group: 'Table',
});
withMeta(tableHeaderRowSchema.ctx, {
    displayName: 'NodeSchemaCtx<tableHeaderRow>',
    group: 'Table',
});
/// Schema for table row node.
export const tableRowSchema = $nodeSchema('table_row', () => ({
    ...originalSchema.table_row,
    disableDropCursor: true,
    content: '(table_cell)*',
    parseMarkdown: {
        match: (node) => node.type === 'tableRow',
        runner: (state, node, type) => {
            const align = node.align;
            const children = node.children.map((x, i) => ({
                ...x,
                align: align[i],
            }));
            state.openNode(type);
            state.next(children);
            state.closeNode();
        },
    },
    toMarkdown: {
        match: (node) => node.type.name === 'table_row',
        runner: (state, node) => {
            // if the row is empty, we don't need to create a table row
            // prevent remark from crashing
            if (node.content.size === 0) {
                return;
            }
            state.openNode('tableRow');
            state.next(node.content);
            state.closeNode();
        },
    },
}));
withMeta(tableRowSchema.node, {
    displayName: 'NodeSchema<tableRow>',
    group: 'Table',
});
withMeta(tableRowSchema.ctx, {
    displayName: 'NodeSchemaCtx<tableRow>',
    group: 'Table',
});
/// A cell holding only an empty paragraph is an empty cell: written as
/// nothing, not as the `<br />` an empty paragraph is elsewhere.
function isEmptyCell(node) {
    return node.childCount === 1 && node.firstChild.content.size === 0;
}
/// Schema for table cell node.
export const tableCellSchema = $nodeSchema('table_cell', () => ({
    ...originalSchema.table_cell,
    disableDropCursor: true,
    parseMarkdown: {
        match: (node) => node.type === 'tableCell' && !node.isHeader,
        runner: (state, node, type) => {
            const align = node.align;
            state
                .openNode(type, { alignment: align })
                .openNode(state.schema.nodes.paragraph)
                .next(node.children)
                .closeNode()
                .closeNode();
        },
    },
    toMarkdown: {
        match: (node) => node.type.name === 'table_cell',
        runner: (state, node) => {
            state.openNode('tableCell');
            if (!isEmptyCell(node))
                state.next(node.content);
            state.closeNode();
        },
    },
}));
withMeta(tableCellSchema.node, {
    displayName: 'NodeSchema<tableCell>',
    group: 'Table',
});
withMeta(tableCellSchema.ctx, {
    displayName: 'NodeSchemaCtx<tableCell>',
    group: 'Table',
});
/// Schema for table header node.
export const tableHeaderSchema = $nodeSchema('table_header', () => ({
    ...originalSchema.table_header,
    disableDropCursor: true,
    parseMarkdown: {
        match: (node) => node.type === 'tableCell' && !!node.isHeader,
        runner: (state, node, type) => {
            const align = node.align;
            state.openNode(type, { alignment: align });
            state.openNode(state.schema.nodes.paragraph);
            state.next(node.children);
            state.closeNode();
            state.closeNode();
        },
    },
    toMarkdown: {
        match: (node) => node.type.name === 'table_header',
        runner: (state, node) => {
            state.openNode('tableCell');
            if (!isEmptyCell(node))
                state.next(node.content);
            state.closeNode();
        },
    },
}));
withMeta(tableHeaderSchema.node, {
    displayName: 'NodeSchema<tableHeader>',
    group: 'Table',
});
withMeta(tableHeaderSchema.ctx, {
    displayName: 'NodeSchemaCtx<tableHeader>',
    group: 'Table',
});
