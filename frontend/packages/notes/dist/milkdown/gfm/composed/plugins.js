import { autoInsertSpanPlugin, keepTableAlignPlugin, remarkGFMPlugin, remarkPreserveTable, tableEditingPlugin, } from '../plugin/index.js';
/// @internal
export const plugins = [
    keepTableAlignPlugin,
    autoInsertSpanPlugin,
    remarkGFMPlugin,
    remarkPreserveTable,
    tableEditingPlugin,
].flat();
