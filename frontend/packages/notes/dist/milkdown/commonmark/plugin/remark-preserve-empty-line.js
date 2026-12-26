import { $remark } from '@milkdown/utils';
import { visitParents } from 'unist-util-visit-parents';
import { withMeta } from '../internal/index.js';
function visitEmptyLine(ast) {
    return visitParents(ast, (node) => node.type === 'html' &&
        ['<br />', '<br>', '<br >', '<br/>'].includes(node.value?.trim()), (node, parents) => {
        if (!parents.length)
            return;
        const parent = parents[parents.length - 1];
        if (!parent)
            return;
        const index = parent.children.indexOf(node);
        if (index === -1)
            return;
        parent.children.splice(index, 1);
    }, true);
}
/// @internal
/// This plugin is used to preserve the empty line.
/// Markdown will fold the empty line into the previous line by default.
/// This plugin will preserve the empty line by converting `<br />` to `line-break`.
/// This plugin should be used with `linebreakSchema` to work.
export const remarkPreserveEmptyLinePlugin = $remark('remark-preserve-empty-line', () => () => visitEmptyLine);
withMeta(remarkPreserveEmptyLinePlugin.plugin, {
    displayName: 'Remark<remarkPreserveEmptyLine>',
    group: 'Remark',
});
withMeta(remarkPreserveEmptyLinePlugin.options, {
    displayName: 'RemarkConfig<remarkPreserveEmptyLine>',
    group: 'Remark',
});
