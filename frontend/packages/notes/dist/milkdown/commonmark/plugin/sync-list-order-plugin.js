import { Plugin, PluginKey } from '@milkdown/prose/state';
import { $prose } from '@milkdown/utils';
import { withMeta } from '../internal/index.js';
import { bulletListSchema } from '../node/index.js';
import { listItemSchema } from '../node/list-item.js';
import { orderedListSchema } from '../node/ordered-list.js';
/// This plugin is used to keep the label of list item up to date in ordered list.
export const syncListOrderPlugin = $prose((ctx) => {
    const syncOrderLabel = (transactions, _oldState, newState) => {
        // Skip if composing or not editable
        if (!newState.selection ||
            transactions.some((tr) => tr.getMeta('addToHistory') === false || !tr.isGeneric))
            return null;
        const orderedListType = orderedListSchema.type(ctx);
        const bulletListType = bulletListSchema.type(ctx);
        const listItemType = listItemSchema.type(ctx);
        const handleNodeItem = (attrs, index, order = 1) => {
            let changed = false;
            const expectedLabel = `${index + order}.`;
            if (attrs.label !== expectedLabel) {
                attrs.label = expectedLabel;
                changed = true;
            }
            return changed;
        };
        let tr = newState.tr;
        let needDispatch = false;
        newState.doc.descendants((node, pos, parent, index) => {
            if (node.type === bulletListType) {
                const base = node.maybeChild(0);
                if (base?.type === listItemType &&
                    base.attrs.listType === 'ordered') {
                    needDispatch = true;
                    tr.setNodeMarkup(pos, orderedListType, { spread: true });
                    node.descendants((child, pos, _parent, index) => {
                        if (child.type === listItemType) {
                            const attrs = { ...child.attrs };
                            const changed = handleNodeItem(attrs, index);
                            if (changed)
                                tr = tr.setNodeMarkup(pos, undefined, attrs);
                        }
                        return false;
                    });
                }
            }
            else if (node.type === listItemType &&
                parent?.type === orderedListType) {
                const attrs = { ...node.attrs };
                let changed = false;
                if (attrs.listType !== 'ordered') {
                    attrs.listType = 'ordered';
                    changed = true;
                }
                const base = parent?.maybeChild(0);
                if (base)
                    changed = handleNodeItem(attrs, index, parent?.attrs.order ?? 1);
                if (changed) {
                    tr = tr.setNodeMarkup(pos, undefined, attrs);
                    needDispatch = true;
                }
            }
        });
        return needDispatch ? tr.setMeta('addToHistory', false) : null;
    };
    return new Plugin({
        key: new PluginKey('MILKDOWN_KEEP_LIST_ORDER'),
        appendTransaction: syncOrderLabel,
    });
});
withMeta(syncListOrderPlugin, {
    displayName: 'Prose<syncListOrderPlugin>',
    group: 'Prose',
});
