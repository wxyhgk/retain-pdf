import { $remark } from '@milkdown/utils';
import { visit } from 'unist-util-visit';
import { withMeta } from '../internal/index.js';
/// This plugin is used to keep the marker (`_` and `*`) of emphasis and strong nodes.
export const remarkMarker = $remark('remarkMarker', () => () => (tree, file) => {
    const getMarker = (node) => {
        return file.value.charAt(node.position.start.offset);
    };
    visit(tree, (node) => ['strong', 'emphasis'].includes(node.type), (node) => {
        ;
        node.marker = getMarker(node);
    });
});
withMeta(remarkMarker.plugin, {
    displayName: 'Remark<remarkMarker>',
    group: 'Remark',
});
withMeta(remarkMarker.options, {
    displayName: 'RemarkConfig<remarkMarker>',
    group: 'Remark',
});
