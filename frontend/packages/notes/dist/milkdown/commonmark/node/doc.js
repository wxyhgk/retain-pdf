// 来自 RetainNote 用的 Milkdown fork（MIT，Copyright (c) 2020-present Mirone）：packages/plugins/preset-commonmark/src/node/doc.ts @ e4ecfb6c
import { $node } from '@milkdown/utils';
import { withMeta } from '../internal/index.js';
/// The top-level document node.
export const docSchema = $node('doc', () => ({
    content: 'block+',
    parseMarkdown: {
        match: ({ type }) => type === 'root',
        runner: (state, node, type) => {
            state.injectRoot(node, type);
        },
    },
    toMarkdown: {
        match: (node) => node.type.name === 'doc',
        runner: (state, node) => {
            state.openNode('root');
            state.next(node.content);
        },
    },
}));
withMeta(docSchema, {
    displayName: 'NodeSchema<doc>',
    group: 'Doc',
});
