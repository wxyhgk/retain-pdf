import { $remark } from '@milkdown/utils';
import remarkGFM from 'remark-gfm';
import { withMeta } from '../internal/index.js';
/// This plugin is wrapping the [remark-gfm](https://github.com/remarkjs/remark-gfm).
export const remarkGFMPlugin = $remark('remarkGFM', () => remarkGFM);
withMeta(remarkGFMPlugin.plugin, {
    displayName: 'Remark<remarkGFMPlugin>',
    group: 'Remark',
});
withMeta(remarkGFMPlugin.options, {
    displayName: 'RemarkConfig<remarkGFMPlugin>',
    group: 'Remark',
});
