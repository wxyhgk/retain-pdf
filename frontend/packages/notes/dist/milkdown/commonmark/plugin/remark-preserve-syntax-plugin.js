import { $remark } from '@milkdown/utils';
import { defaultHandlers } from 'mdast-util-to-markdown';
import { visit } from 'unist-util-visit';
import { withMeta } from '../internal/index.js';
/// Runs `handle` with some stringify options changed, then puts them back.
function withOptions(state, options, handle) {
    const saved = {};
    const current = state.options;
    for (const [key, value] of Object.entries(options)) {
        if (value === undefined)
            continue;
        saved[key] = current[key];
        current[key] = value;
    }
    try {
        return handle();
    }
    finally {
        Object.assign(current, saved);
    }
}
/// How a thematic break was written (`---`, `* * *`) as stringify options.
function ruleOptions(marker) {
    const rule = marker.replace(/\s/g, '');
    const char = rule.charAt(0);
    if (!['*', '-', '_'].includes(char) || rule.length < 3)
        return {};
    return {
        rule: char,
        ruleRepetition: rule.length,
        ruleSpaces: /\s/.test(marker),
    };
}
/// The text of a link that is only its address, as GFM finds it in running text.
function literalText(node) {
    const children = node.children;
    if (children?.length !== 1 || children[0].type !== 'text')
        return null;
    const text = children[0].value ?? '';
    const url = node.url ?? '';
    if (url === text || url === `http://${text}` || url === `mailto:${text}`)
        return text;
    return null;
}
const handlers = {
    list: (node, parent, state, info) => withOptions(state, node.ordered
        ? {
            bulletOrdered: (node.delimiter || undefined),
            incrementListMarker: node.increment !== false,
        }
        : { bullet: (node.bullet || undefined) }, () => defaultHandlers.list(node, parent, state, info)),
    break: (node, parent, state, info) => {
        // Studio: a line in a table's cell is `<br>` (a cell is one line of Markdown), as GitHub and Typora write it; the
        // editor keeps a cell's words in a paragraph, so it is the cell being written, not the break's parent, that tells.
        if (parent?.type === 'tableCell' || state.stack.includes('tableCell'))
            return '<br>';
        const value = defaultHandlers.break(node, parent, state, info);
        return value === '\\\n' && node.style === 'spaces' ? '  \n' : value;
    },
    heading: (node, parent, state, info) => withOptions(state, { setext: node.setext }, () => defaultHandlers.heading(node, parent, state, info)),
    code: (node, parent, state, info) => {
        const options = node.fence === 'indent'
            ? { fences: false }
            : node.fence === '~' || node.fence === '`'
                ? { fence: node.fence }
                : {};
        return withOptions(state, options, () => defaultHandlers.code(node, parent, state, info));
    },
    thematicBreak: (node, parent, state) => withOptions(state, ruleOptions(node.marker ?? ''), () => defaultHandlers.thematicBreak(node, parent, state)),
    link: (node, parent, state, info) => {
        const text = node.literal ? literalText(node) : null;
        // A bare address stays bare only where GFM would find it again.
        if (text &&
            /^$|[\s*_~(]$/u.test(info.before) &&
            /^$|^[\s.,:;!?"')*_~<]/u.test(info.after))
            return text;
        return defaultHandlers.link(node, parent, state, info);
    },
};
function preserveSyntax() {
    const data = this.data();
    (data.toMarkdownExtensions ??= []).push({ handlers });
    return (tree, file) => {
        const source = String(file.value ?? '');
        const at = (node) => node.position?.start.offset;
        const raw = (node) => {
            const start = node.position?.start.offset;
            const end = node.position?.end.offset;
            return start == null || end == null ? '' : source.slice(start, end);
        };
        visit(tree, (node) => {
            const start = at(node);
            if (start == null)
                return;
            switch (node.type) {
                case 'list': {
                    const items = (node.children ?? []).map((item) => {
                        const offset = at(item) ?? 0;
                        return source.slice(offset, offset + 12);
                    });
                    if (!node.ordered) {
                        const bullet = items[0]?.charAt(0);
                        if (bullet && '-*+'.includes(bullet))
                            node.bullet = bullet;
                        break;
                    }
                    const numbers = items.map((item) => /^(\d{1,9})([.)])/u.exec(item));
                    if (numbers[0])
                        node.delimiter = numbers[0][2];
                    if (numbers.length > 1 &&
                        numbers.every((match) => match && match[1] === numbers[0][1]))
                        node.increment = false;
                    break;
                }
                case 'break':
                    node.style = source.charAt(start) === '\\' ? 'backslash' : 'spaces';
                    break;
                case 'heading':
                    node.setext = !/^\s*#/u.test(raw(node));
                    break;
                case 'code': {
                    const fence = /^\s*(`{3,}|~{3,})/u.exec(raw(node));
                    node.fence = fence ? fence[1].charAt(0) : 'indent';
                    break;
                }
                case 'thematicBreak':
                    node.marker = raw(node).trim();
                    break;
                case 'link': {
                    const first = source.charAt(start);
                    node.literal = first !== '[' && first !== '<';
                    break;
                }
            }
        });
    };
}
/// This plugin keeps how the author wrote things the editor does not show:
/// list bullets (`-`, `*`, `+`) and delimiters (`1.`, `1)`), numbering that
/// does not count up (`1. 1.`), hard breaks as two spaces, setext headings,
/// `~~~` and indented code, thematic break markers and bare addresses.
/// Parsing notes the written form on the node; writing uses it again.
export const remarkPreserveSyntax = $remark('remarkPreserveSyntax', () => preserveSyntax);
withMeta(remarkPreserveSyntax.plugin, {
    displayName: 'Remark<remarkPreserveSyntax>',
    group: 'Remark',
});
withMeta(remarkPreserveSyntax.options, {
    displayName: 'RemarkConfig<remarkPreserveSyntax>',
    group: 'Remark',
});
