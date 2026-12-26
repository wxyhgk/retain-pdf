import { commands, inputRules, keymap, markInputRules, plugins, schema, } from './composed/index.js';
export * from './node/index.js';
export * from './mark/index.js';
export * from './plugin/index.js';
export * from './composed/index.js';
export * from './commands/index.js';
/// The commonmark preset, includes all the plugins.
export const commonmark = [
    schema,
    inputRules,
    markInputRules,
    commands,
    keymap,
    plugins,
].flat();
