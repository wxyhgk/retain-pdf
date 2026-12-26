import { textblockTypeInputRule } from '@milkdown/prose/inputrules';
import { $inputRule, $nodeSchema, $remark } from '@milkdown/utils';
import remarkMath from 'remark-math';
import { visit } from 'unist-util-visit';
import { codeBlockSchema } from '../commonmark/index.js';
export const mathInlineId = 'math_inline';
/// The `fence` attr of a LaTeX code block written as `$$ … $$`, not as a fence.
const MATH_BLOCK_FENCE = '$$';
const remarkMathPlugin = $remark('remarkMath', () => remarkMath);
/// Turn math block into code block with language LaTeX, fenced with `$$`.
const remarkMathBlockPlugin = $remark('remarkMathBlock', () => () => (ast) => {
    visit(ast, 'math', (node, index, parent) => {
        const { value, meta } = node;
        const code = { type: 'code', lang: 'LaTeX', meta, fence: MATH_BLOCK_FENCE, value };
        parent.children.splice(index, 1, code);
    });
});
/// Schema for inline math node: `$a^2 + b^2 = c^2$`.
export const mathInlineSchema = $nodeSchema(mathInlineId, () => ({
    group: 'inline',
    inline: true,
    draggable: true,
    atom: true,
    attrs: { value: { default: '' } },
    parseDOM: [
        {
            tag: `span[data-type="${mathInlineId}"]`,
            getAttrs: (dom) => ({ value: dom.dataset.value ?? '' }),
        },
    ],
    toDOM: (node) => ['span', { 'data-type': mathInlineId, 'data-value': node.attrs.value }, `$${node.attrs.value}$`],
    parseMarkdown: {
        match: (node) => node.type === 'inlineMath',
        runner: (state, node, type) => {
            state.addNode(type, { value: node.value });
        },
    },
    toMarkdown: {
        match: (node) => node.type.name === mathInlineId,
        runner: (state, node) => {
            state.addNode('inlineMath', undefined, node.attrs.value);
        },
    },
}));
/// `$$ ` creates a block of math: a LaTeX code block written as `$$`.
const mathBlockInputRule = $inputRule((ctx) => textblockTypeInputRule(/^\$\$[\s\n]$/, codeBlockSchema.type(ctx), () => ({ language: 'LaTeX', fence: MATH_BLOCK_FENCE })));
const blockLatexSchema = codeBlockSchema.extendSchema((prev) => (ctx) => {
    const baseSchema = prev(ctx);
    return {
        ...baseSchema,
        toMarkdown: {
            match: baseSchema.toMarkdown.match,
            runner: (state, node) => {
                const language = node.attrs.language ?? '';
                // A ```latex fence stays one: only a block of math is written as `$$`.
                if (language.toLowerCase() === 'latex' && node.attrs.fence === MATH_BLOCK_FENCE) {
                    state.addNode('math', undefined, node.content.firstChild?.text || '', node.attrs.meta ? { meta: node.attrs.meta } : undefined);
                }
                else {
                    baseSchema.toMarkdown.runner(state, node);
                }
            },
        },
    };
});
export const latex = [remarkMathPlugin, remarkMathBlockPlugin, mathInlineSchema, mathBlockInputRule, blockLatexSchema].flat();
