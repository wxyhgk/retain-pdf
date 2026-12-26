import { $ctx } from '@milkdown/utils';
import { withMeta } from '../internal/index.js';
/// The nodes that take fences from the code block, in the order they were added.
export const fencedBlocksCtx = $ctx([], 'fencedBlocks');
withMeta(fencedBlocksCtx, {
    displayName: 'Ctx<fencedBlocks>',
    group: 'CodeBlock',
});
/// The node a fence with `language` belongs to: a claiming node's id, or `code_block`.
export function fencedNodeOf(ctx, language) {
    if (!ctx.isInjected(fencedBlocksCtx.key))
        return 'code_block';
    const claim = ctx
        .get(fencedBlocksCtx.key)
        .find((claim) => claim.match(language));
    return claim?.id ?? 'code_block';
}
/// The attrs of a fenced node: what the fence says and how it was written.
export const fenceAttrs = {
    language: {
        default: '',
        validate: 'string',
    },
    /// What follows the language on the fence line (`title="a.py"`).
    meta: {
        default: '',
        validate: 'string',
    },
    /// How the author fenced it: `` ` ``, `~`, or `indent`; empty for the default.
    fence: {
        default: '',
        validate: 'string',
    },
};
/// A fenced node's attrs as `data-` attributes, so copy and paste keep them.
export function fenceToDOM(node) {
    const dom = {};
    if (node.attrs.language)
        dom['data-language'] = node.attrs.language;
    if (node.attrs.meta)
        dom['data-meta'] = node.attrs.meta;
    if (node.attrs.fence)
        dom['data-fence'] = node.attrs.fence;
    return dom;
}
/// The language a web page marks its code with: `class="language-python"`
/// (or `lang-python`) on the `<pre>` or the `<code>` in it.
function languageFromClass(dom) {
    for (const element of [dom, dom.querySelector(':scope > code')]) {
        for (const name of element?.classList ?? []) {
            const match = /^(?:language|lang)-(.+)$/.exec(name);
            if (match)
                return match[1];
        }
    }
    return '';
}
/// A fenced node's attrs read back from what `fenceToDOM` wrote, or, for
/// code pasted from a web page, its language from its class.
export function fenceFromDOM(dom) {
    return {
        language: dom.dataset.language ?? languageFromClass(dom),
        meta: dom.dataset.meta ?? '',
        fence: dom.dataset.fence ?? '',
    };
}
/// Opens a fenced node from an mdast `code` node.
export function readFence(state, node, type) {
    const value = node.value;
    state.openNode(type, {
        language: node.lang ?? '',
        meta: node.meta ?? '',
        fence: node.fence ?? '',
    });
    if (value)
        state.addText(value);
    state.closeNode();
}
/// Writes a fenced node back as an mdast `code` node.
export function writeFence(state, node) {
    state.addNode('code', undefined, node.content.firstChild?.text || '', {
        lang: node.attrs.language,
        ...(node.attrs.meta ? { meta: node.attrs.meta } : {}),
        ...(node.attrs.fence ? { fence: node.attrs.fence } : {}),
    });
}
