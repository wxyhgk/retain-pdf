import { $nodeSchema } from '@milkdown/utils';
import { fenceAttrs, fenceFromDOM, fenceToDOM, fencedBlocksCtx, fencedNodeOf, readFence, writeFence, } from './fence.js';
/// A node for the fences of some languages, in place of the code block:
/// a molecule for ` ```smiles `, a diagram for ` ```mermaid `. It reads and
/// writes the fence as the code block does, keeping its language, meta and
/// fence characters, so the Markdown stays as it was written. A code block
/// whose language is changed to a matching one becomes this node, and back.
///
/// ```ts
/// const molecule = $fencedBlock('molecule', (language) => language === 'smiles', () => ({
///   atom: true,
/// }))
/// editor.use(molecule)
/// ```
///
/// Like a code block, its content is the fence's text. `spec` can give it a
/// DOM, make it an atom, and so on; by default it is drawn as
/// `<pre data-fenced-block="id" data-language="…"><code>`.
export function $fencedBlock(id, match, spec = () => ({})) {
    const schema = $nodeSchema(id, (ctx) => ({
        content: 'text*',
        group: 'block',
        marks: '',
        defining: true,
        code: true,
        parseDOM: [
            {
                tag: `pre[data-fenced-block="${id}"]`,
                preserveWhitespace: 'full',
                getAttrs: (dom) => fenceFromDOM(dom),
            },
        ],
        toDOM: (node) => [
            'pre',
            { 'data-fenced-block': id, ...fenceToDOM(node) },
            ['code', 0],
        ],
        ...spec(ctx),
        attrs: fenceAttrs,
        parseMarkdown: {
            match: (node) => node.type === 'code' &&
                fencedNodeOf(ctx, node.lang ?? '') === id,
            runner: readFence,
        },
        toMarkdown: {
            match: (node) => node.type.name === id,
            runner: writeFence,
        },
    }));
    const claim = (ctx) => () => {
        const entry = { id, match };
        ctx.update(fencedBlocksCtx.key, (claims) => [...claims, entry]);
        return () => {
            if (!ctx.isInjected(fencedBlocksCtx.key))
                return;
            ctx.update(fencedBlocksCtx.key, (claims) => claims.filter((claim) => claim !== entry));
        };
    };
    const plugins = [claim, ...schema];
    plugins.id = id;
    plugins.type = schema.type;
    plugins.schema = schema;
    return plugins;
}
