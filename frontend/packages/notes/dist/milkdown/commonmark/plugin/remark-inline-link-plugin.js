// 来自 RetainNote 用的 Milkdown fork（MIT，Copyright (c) 2020-present Mirone）：packages/plugins/preset-commonmark/src/plugin/remark-inline-link-plugin.ts @ e4ecfb6c
import { $remark } from '@milkdown/utils';
import remarkInlineLinks from 'remark-inline-links';
import { withMeta } from '../internal/index.js';
/// This plugin wraps [remark-inline-links](https://github.com/remarkjs/remark-inline-links).
export const remarkInlineLinkPlugin = $remark('remarkInlineLink', () => remarkInlineLinks);
withMeta(remarkInlineLinkPlugin.plugin, {
    displayName: 'Remark<remarkInlineLinkPlugin>',
    group: 'Remark',
});
withMeta(remarkInlineLinkPlugin.options, {
    displayName: 'RemarkConfig<remarkInlineLinkPlugin>',
    group: 'Remark',
});
