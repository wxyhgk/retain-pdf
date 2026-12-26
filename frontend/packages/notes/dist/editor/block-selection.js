/**
 * 整块选中（⌘A 按两下、⇧↑↓ 扩过去的）：画出来，键盘归 `blockRangeKey`（⌫ 删、↑↓ 走、Esc 或回车回去写字）。
 * RetainNote 里这部分和页边拖选写在一起（block-range-drag.ts），这里没有拖选，单独写。
 */
import { Plugin } from '@milkdown/prose/state';
import { Decoration, DecorationSet } from '@milkdown/prose/view';
import { $prose } from '@milkdown/utils';
import { blockRangeKey, BlockRangeSelection } from '../kit/blocks/block-range.js';
const LISTS = new Set(['bullet_list', 'ordered_list']);
export const blockSelection = $prose(() => new Plugin({
    props: {
        decorations: ({ doc, selection }) => {
            if (!(selection instanceof BlockRangeSelection))
                return null;
            const marks = [];
            doc.nodesBetween(selection.from, selection.to, (node, pos) => {
                if (!node.isBlock || pos < selection.from || pos + node.nodeSize > selection.to || LISTS.has(node.type.name))
                    return true;
                marks.push(Decoration.node(pos, pos + node.nodeSize, { class: 'note-block-selected' }));
                return false;
            });
            return DecorationSet.create(doc, marks);
        },
        attributes: (state) => (state.selection instanceof BlockRangeSelection ? { class: 'note-has-blocks' } : {}),
        handleKeyDown: (view, event) => blockRangeKey(view.state, event, (tr) => view.dispatch(tr)),
        handleTextInput: (view, _from, _to, text) => blockRangeKey(view.state, { key: text, text }, (tr) => view.dispatch(tr)),
    },
}));
