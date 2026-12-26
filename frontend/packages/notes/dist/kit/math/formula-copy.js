import { schemaCtx } from '@milkdown/core';
import { Plugin, PluginKey } from '@milkdown/prose/state';
import { $prose } from '@milkdown/utils';
import { clipboardSerializer } from '../clipboard/serializer.js';
/** The editor's copies with their formulas as MathML (Word makes equations of them). */
export const formulaCopyPlugins = [
    $prose((ctx) => new Plugin({ key: new PluginKey('formula-copy'), props: { clipboardSerializer: clipboardSerializer(ctx.get(schemaCtx)) } })),
];
