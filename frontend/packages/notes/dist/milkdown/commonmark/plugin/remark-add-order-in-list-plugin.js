// 来自 RetainNote 用的 Milkdown fork（MIT，Copyright (c) 2020-present Mirone）：packages/plugins/preset-commonmark/src/plugin/remark-add-order-in-list-plugin.ts @ e4ecfb6c
import { $remark } from '@milkdown/utils';
import { visit } from 'unist-util-visit';
import { withMeta } from '../internal/index.js';
/// This plugin is used to add order in list for remark AST.
export const remarkAddOrderInListPlugin = $remark('remarkAddOrderInList', () => () => (tree) => {
    visit(tree, 'list', (node) => {
        if (node.ordered) {
            const start = node.start ?? 1;
            node.children.forEach((child, index) => {
                ;
                child.label = index + start;
            });
        }
    });
});
withMeta(remarkAddOrderInListPlugin.plugin, {
    displayName: 'Remark<remarkAddOrderInListPlugin>',
    group: 'Remark',
});
withMeta(remarkAddOrderInListPlugin.options, {
    displayName: 'RemarkConfig<remarkAddOrderInListPlugin>',
    group: 'Remark',
});
