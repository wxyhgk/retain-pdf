// 来自 RetainNote 用的 Milkdown fork（MIT，Copyright (c) 2020-present Mirone）：packages/plugins/preset-gfm/src/plugin/column-resizing-plugin.ts @ e4ecfb6c
import { columnResizing } from '@milkdown/prose/tables';
import { $prose } from '@milkdown/utils';
import { withMeta } from '../internal/index.js';
/// This plugin is wrapping the `columnResizing` plugin from [prosemirror-tables](https://github.com/ProseMirror/prosemirror-tables).
export const columnResizingPlugin = $prose(() => columnResizing({}));
withMeta(columnResizingPlugin, {
    displayName: 'Prose<columnResizingPlugin>',
    group: 'Prose',
});
