// 来自 RetainNote 用的 Milkdown fork（MIT，Copyright (c) 2020-present Mirone）：packages/plugins/preset-gfm/src/plugin/table-editing-plugin.ts @ e4ecfb6c
import { tableEditing } from '@milkdown/prose/tables';
import { $prose } from '@milkdown/utils';
import { withMeta } from '../internal/index.js';
/// This plugin is wrapping the `tableEditing` plugin from [prosemirror-tables](https://github.com/ProseMirror/prosemirror-tables).
export const tableEditingPlugin = $prose(() => tableEditing({ allowTableNodeSelection: true }));
withMeta(tableEditingPlugin, {
    displayName: 'Prose<tableEditingPlugin>',
    group: 'Prose',
});
