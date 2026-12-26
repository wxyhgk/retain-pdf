// 来自 RetainNote（MIT）：packages/editor-kit/math/inline/schema.ts @ 6f88550e
import { $markSchema } from '@milkdown/utils';
import { formulaValue } from './source.js';
import { literalDollarMarkName, mathPendingMarkName } from './state.js';
/** The two marks on text: a `$` typed as `\$` (not a delimiter), and a formula's source while the caret is in it. */
const ignoredMarkdownMark = {
    parseMarkdown: {
        match: () => false,
        runner: () => undefined,
    },
};
export const literalDollarSchema = $markSchema(literalDollarMarkName, () => ({
    inclusive: false,
    parseDOM: [{ tag: 'span[data-literal-dollar]' }],
    toDOM: () => ['span', { 'data-literal-dollar': 'true' }],
    parseMarkdown: ignoredMarkdownMark.parseMarkdown,
    toMarkdown: {
        match: (mark) => mark.type.name === literalDollarMarkName,
        runner: () => false,
    },
}));
export const mathPendingSchema = $markSchema(mathPendingMarkName, () => ({
    priority: 1,
    parseDOM: [{ tag: 'span[data-math-pending]' }],
    toDOM: () => ['span', { 'data-math-pending': 'true' }],
    parseMarkdown: ignoredMarkdownMark.parseMarkdown,
    toMarkdown: {
        match: (mark) => mark.type.name === mathPendingMarkName,
        runner: (state, _mark, node) => {
            const text = node.text ?? '';
            if (text.length < 3 || !text.startsWith('$') || !text.endsWith('$'))
                return false;
            const value = formulaValue(text.slice(1, -1));
            if (!value)
                return false;
            state.addNode('inlineMath', undefined, value);
            return true;
        },
    },
}));
