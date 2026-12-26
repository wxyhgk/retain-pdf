import { Plugin, PluginKey } from '@milkdown/prose/state';
import { Decoration, DecorationSet } from '@milkdown/prose/view';
import { $prose } from '@milkdown/utils';
import { numberEquations } from '../../math/equations.js';
import { editTouches } from '../changed-range.js';
import { isFormulaBlock } from './formula-block.js';
const equationKey = new PluginKey('equation-numbers');
const REFERENCES = /\\(?:eq)?ref\s*\{/u;
/** What the article's labels stand for now. */
export function equationLabels(state) {
    return equationKey.getState(state)?.labels ?? new Map();
}
/** A formula block's source with its number, from its decorations; the block's own text without them. */
export function numberedSource(node, decorations) {
    for (const decoration of decorations) {
        const source = decoration.spec.equation;
        if (source !== undefined)
            return source;
    }
    return node.textContent;
}
/** What the references a formula shows stand for, as one string to compare. */
export function referencesKey(decorations) {
    for (const decoration of decorations) {
        const references = decoration.spec.references;
        if (references !== undefined)
            return references;
    }
    return '';
}
/** What numbering looks at: formula blocks, and inline formulas that refer to one. */
function numbered(node) {
    if (node.type.name === 'code_block')
        return isFormulaBlock(node);
    return node.type.name === 'math_inline' && REFERENCES.test(String(node.attrs.value ?? ''));
}
function number(doc) {
    const blocks = [];
    const referring = [];
    doc.descendants((node, pos) => {
        if (node.type.name === 'code_block') {
            if (isFormulaBlock(node))
                blocks.push({ pos, node });
            return false;
        }
        if (node.type.name === 'math_inline' && REFERENCES.test(String(node.attrs.value ?? '')))
            referring.push({ pos, node });
        return true;
    });
    const { equations, labels } = numberEquations(blocks.map((block) => block.node.textContent));
    const references = [...labels].map(([key, label]) => `${key}=${label.tag}`).join('\n');
    const decorations = [
        ...blocks.map(({ pos, node }, index) => Decoration.node(pos, pos + node.nodeSize, {}, {
            equation: equations[index].source,
            references: REFERENCES.test(node.textContent) ? references : '',
        })),
        ...referring.map(({ pos, node }) => Decoration.node(pos, pos + node.nodeSize, {}, { references })),
    ];
    return { labels, decorations: DecorationSet.create(doc, decorations) };
}
export const equationNumbers = $prose(() => new Plugin({
    key: equationKey,
    state: {
        init: (_config, state) => number(state.doc),
        apply: (tr, value) => {
            if (!tr.docChanged)
                return value;
            // An edit away from the formulas (most: typing in a long article) moves their numbers along.
            if (!editTouches(tr.before, tr.doc, numbered))
                return { labels: value.labels, decorations: value.decorations.map(tr.mapping, tr.doc) };
            return number(tr.doc);
        },
    },
    props: {
        decorations: (state) => equationKey.getState(state)?.decorations,
    },
}));
