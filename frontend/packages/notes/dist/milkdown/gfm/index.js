// 来自 RetainNote 用的 Milkdown fork（MIT，Copyright (c) 2020-present Mirone）：packages/plugins/preset-gfm/src/index.ts @ e4ecfb6c
import { commands, inputRules, keymap, markInputRules, pasteRules, plugins, schema, } from './composed/index.js';
export * from './node/index.js';
export * from './mark/index.js';
export * from './plugin/index.js';
export * from './composed/index.js';
/// The GFM preset, includes all the plugins.
export const gfm = [
    schema,
    inputRules,
    pasteRules,
    markInputRules,
    keymap,
    commands,
    plugins,
].flat();
