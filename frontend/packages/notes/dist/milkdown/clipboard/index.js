import { editorViewOptionsCtx, parserCtx, schemaCtx, serializerCtx, } from '@milkdown/core';
import { getNodeFromSchema, isTextOnlySlice } from '@milkdown/prose';
import { DOMParser, DOMSerializer, Slice, } from '@milkdown/prose/model';
import { Plugin, PluginKey, TextSelection } from '@milkdown/prose/state';
import { $prose } from '@milkdown/utils';
import { isPureText } from './internal/is-pure-text.js';
import { withMeta } from './internal/with-meta.js';
/// VS Code modes whose text is written text, not code.
const VSCODE_TEXT_MODES = new Set(['markdown', 'mdx', 'plaintext']);
/// The language VS Code names for what it copied; null when it did not copy it,
/// or names none.
function vscodeMode(data) {
    if (!data)
        return null;
    try {
        const mode = JSON.parse(data)?.mode;
        return typeof mode === 'string' && mode ? mode : null;
    }
    catch {
        return null;
    }
}
const places = new WeakMap();
/// The editor's own placing of what is pasted (`PlacePasted`), for the
/// editor of `ctx`: set by one of its plugins.
export function setClipboardPlace(ctx, place) {
    if (place)
        places.set(ctx, place);
    else
        places.delete(ctx);
}
/// What a table's cells, selected as cells, are as plain text: a line a row,
/// tabs between cells, as a sheet takes them.
function cellsAsText(slice) {
    // Cells selected are their rows (a table's, when it is whole).
    const only = slice.content.childCount === 1 ? slice.content.firstChild : null;
    const rows = only?.type.spec.tableRole === 'table' ? only.content : slice.content;
    let all = slice.openStart > 0 && rows.childCount > 0;
    rows.forEach((row) => {
        if (row.type.spec.tableRole !== 'row')
            all = false;
    });
    if (!all)
        return null;
    const lines = [];
    rows.forEach((row) => {
        const cells = [];
        row.forEach((cell) => cells.push(cell.textBetween(0, cell.content.size, ' ').replace(/\s+/g, ' ').trim()));
        lines.push(cells.join('\t'));
    });
    return lines.join('\n');
}
function dispatchPasteSlice(view, slice, place = null) {
    if (place?.(view, slice))
        return true;
    const node = isTextOnlySlice(slice);
    if (node) {
        view.dispatch(view.state.tr.replaceSelectionWith(node, true));
        return true;
    }
    try {
        view.dispatch(view.state.tr.replaceSelection(slice));
        return true;
    }
    catch {
        return false;
    }
}
/// The prosemirror plugin for clipboard.
export const clipboard = $prose((ctx) => {
    const schema = ctx.get(schemaCtx);
    // Set editable props for https://github.com/Milkdown/milkdown/issues/190
    ctx.update(editorViewOptionsCtx, (prev) => ({
        ...prev,
        editable: prev.editable ?? (() => true),
        transformPastedHTML: (html, view) => {
            const prevTransform = prev.transformPastedHTML;
            if (prevTransform)
                html = prevTransform(html, view);
            // Google Docs wraps pasted content in <b style="font-weight:normal;" id="docs-internal-guid-...">
            // This wrapper causes ProseMirror's parser to fail when parsing multiple tables.
            // Strip it so block content is at the top level.
            if (html.includes('docs-internal-guid')) {
                html = html.replace(/<b[^>]*id="docs-internal-guid[^"]*"[^>]*>([\s\S]*)<\/b>/, '$1');
                // Also unwrap <div> elements that wrap tables.
                // Google Docs wraps each table in <div dir="ltr" ...><table>...</table></div>
                // These wrappers interfere with ProseMirror's parseSlice for multiple tables.
                html = html.replace(/<div[^>]*>(<table[\s\S]*?<\/table>)<\/div>/g, '$1');
            }
            return html;
        },
    }));
    const key = new PluginKey('MILKDOWN_CLIPBOARD');
    const plugin = new Plugin({
        key,
        props: {
            handlePaste: (view, event, preProcessedSlice) => {
                const parser = ctx.get(parserCtx);
                const editable = view.props.editable?.(view.state);
                const { clipboardData } = event;
                if (!editable || !clipboardData)
                    return false;
                const currentNode = view.state.selection.$from.node();
                if (currentNode.type.spec.code)
                    return false;
                const text = clipboardData.getData('text/plain');
                // Copied from VS Code: code becomes a code block in its language;
                // Markdown and plain text are written text, read as Markdown (not
                // through the HTML VS Code adds, which only colours it).
                const language = vscodeMode(clipboardData.getData('vscode-editor-data'));
                let html = clipboardData.getData('text/html');
                if (language && VSCODE_TEXT_MODES.has(language))
                    html = '';
                else if (language) {
                    if (text) {
                        const { tr } = view.state;
                        const codeBlock = getNodeFromSchema('code_block', schema);
                        const code = text.replace(/\r\n?/g, '\n');
                        // Made with its code in it, the caret at its end. (Inserted empty
                        // and then typed into at two places back, the code went into the
                        // line before it when pasted on an empty line.)
                        const block = codeBlock.create({ language }, schema.text(code));
                        const { from, to } = view.state.selection;
                        tr.replaceSelectionWith(block);
                        const near = [tr.mapping.map(from, -1), tr.mapping.map(to, 1)];
                        tr.doc.nodesBetween(Math.max(0, near[0] - 2), Math.min(tr.doc.content.size, near[1] + 2), (node, pos) => {
                            if (node !== block)
                                return true;
                            tr.setSelection(TextSelection.create(tr.doc, pos + 1 + node.content.size));
                            return false;
                        });
                        view.dispatch(tr.scrollIntoView());
                        return true;
                    }
                }
                if (html.length === 0 && text.length === 0)
                    return false;
                // When HTML is present, use the pre-processed Slice from ProseMirror.
                // ProseMirror's parseFromClipboard already ran transformPastedHTML
                // (e.g. Google Docs wrapper stripping) and transformPasted (paste rules
                // like table header fix), producing a better Slice than re-parsing here.
                const place = places.get(ctx) ?? null;
                if (html.length > 0 && preProcessedSlice) {
                    return dispatchPasteSlice(view, preProcessedSlice, place);
                }
                const domParser = DOMParser.fromSchema(schema);
                let dom;
                if (html.length === 0) {
                    const doc = parser(text);
                    if (!doc || typeof doc === 'string')
                        return false;
                    // Blocks, whole: the line pasted into is split round them, its
                    // ends not run into the first or the last of them (a heading made
                    // words of the line, the rest of the line in a formula). One
                    // paragraph joins the line.
                    const inline = doc.childCount === 1 && doc.firstChild?.type.name === 'paragraph';
                    if (!inline && doc.childCount > 0)
                        return dispatchPasteSlice(view, new Slice(doc.content, 0, 0), place);
                    dom = DOMSerializer.fromSchema(schema).serializeFragment(doc.content);
                }
                else {
                    const template = document.createElement('template');
                    template.innerHTML = html;
                    dom = template.content.cloneNode(true);
                    template.remove();
                }
                const slice = domParser.parseSlice(dom);
                return dispatchPasteSlice(view, slice, place);
            },
            clipboardTextSerializer: (slice) => {
                const serializer = ctx.get(serializerCtx);
                const cells = cellsAsText(slice);
                if (cells !== null)
                    return cells;
                // Words from inside a block are words; a block whole (a heading, a
                // fence, a link's line) is its Markdown, though it holds one line.
                const isText = slice.openStart > 0 &&
                    slice.openEnd > 0 &&
                    isPureText(slice.content.toJSON());
                if (isText)
                    return slice.content.textBetween(0, slice.content.size, '\n\n');
                const doc = schema.topNodeType.createAndFill(undefined, slice.content);
                if (!doc)
                    return '';
                const value = serializer(doc);
                return value;
            },
        },
    });
    return plugin;
});
withMeta(clipboard, { displayName: 'Prose<clipboard>' });
