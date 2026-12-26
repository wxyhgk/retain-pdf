// 来自 RetainNote 用的 Milkdown fork（MIT，Copyright (c) 2020-present Mirone）：packages/plugins/preset-commonmark/src/node/text.ts @ e4ecfb6c
import { $node } from '@milkdown/utils';
import { withMeta } from '../internal/index.js';
/// The bottom-level node.
export const textSchema = $node('text', () => ({
    group: 'inline',
    parseMarkdown: {
        match: ({ type }) => type === 'text',
        runner: (state, node) => {
            state.addText(node.value);
        },
    },
    toMarkdown: {
        match: (node) => node.type.name === 'text',
        runner: (state, node) => {
            state.addNode('text', undefined, node.text);
        },
    },
}));
withMeta(textSchema, {
    displayName: 'NodeSchema<text>',
    group: 'Text',
});
