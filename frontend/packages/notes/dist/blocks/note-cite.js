import { Plugin } from '@milkdown/prose/state';
import { Decoration, DecorationSet } from '@milkdown/prose/view';
import { $nodeSchema, $prose, $remark } from '@milkdown/utils';
import { remarkNoteCites } from '../markdown/note-cites.js';
const citeSchema = $nodeSchema('note_cite', () => ({
    group: 'inline',
    inline: true,
    atom: true,
    selectable: true,
    attrs: { ref: { default: '', validate: 'string' } },
    leafText: (node) => `[[${node.attrs.ref}]]`,
    parseDOM: [{ tag: 'sup.note-cite[data-ref]', priority: 60, getAttrs: (dom) => ({ ref: dom.dataset.ref ?? '' }) }],
    toDOM: (node) => ['sup', { class: 'note-cite', 'data-ref': node.attrs.ref, title: '出处' }],
    parseMarkdown: {
        match: (node) => node.type === 'noteCite',
        runner: (state, node, type) => {
            state.addNode(type, { ref: node.ref });
        },
    },
    toMarkdown: {
        match: (node) => node.type.name === 'note_cite',
        runner: (state, node) => {
            state.addNode('noteCite', undefined, undefined, { ref: node.attrs.ref });
        },
    },
}));
/** 编号：同一个出处一个号，按先后。编辑器里用装饰写在 `data-n` 上（样式画出来），不进文档。 */
function numbers(doc) {
    const seen = new Map();
    const marks = [];
    doc.descendants((node, pos) => {
        if (node.type.name !== 'note_cite')
            return;
        const ref = String(node.attrs.ref);
        if (!seen.has(ref))
            seen.set(ref, seen.size + 1);
        marks.push(Decoration.node(pos, pos + node.nodeSize, { 'data-n': String(seen.get(ref)) }));
    });
    return marks.length ? DecorationSet.create(doc, marks) : DecorationSet.empty;
}
const citeNumbers = $prose(() => {
    const plugin = new Plugin({
        state: { init: (_config, state) => numbers(state.doc), apply: (tr, value) => (tr.docChanged ? numbers(tr.doc) : value) },
        props: { decorations: (state) => plugin.getState(state) },
    });
    return plugin;
});
export const citePlugins = [
    $remark('note-cites', () => remarkNoteCites),
    citeSchema,
    citeNumbers,
].flat();
