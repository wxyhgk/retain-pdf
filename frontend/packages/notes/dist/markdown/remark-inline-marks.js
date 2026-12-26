// 来自 RetainNote（MIT）：packages/markdown/plugins/remark-inline-marks.mjs @ 6f88550e
// 没搬：文字颜色（note-colors）和 `==高亮==`，那两段写着来自 Ramet（AGPL-3.0）。
import { remarkData } from './mdast.js';
/**
 * Highlight, underline, superscript, subscript and keys, written as the HTML that GitHub,
 * Typora and the blog all show (`<mark>`, `<u>`, `<sup>`, `<sub>`, `<kbd>`).
 *
 * Read, a tag and its closing tag among the words of one paragraph (`H<sub>2</sub>O`) become
 * one `inlineMark` node around what is between them, so the editor can show and edit it as
 * marked words; written, the node is the two tags around its words again. A tag left open, or
 * closed in another paragraph, or with attributes, stays HTML as it was.
 */
export const INLINE_MARK_TAGS = ['mark', 'u', 'sup', 'sub', 'kbd'];
const BARE = new RegExp(`^<(${INLINE_MARK_TAGS.join('|')})>$`, 'iu');
const close = (tag) => new RegExp(`^</${tag}\\s*>$`, 'iu');
const anyOpening = (tag) => new RegExp(`^<${tag}(?:\\s[^>]*)?>$`, 'iu');
/** The mark an opening tag stands for (`<sub>`), or null. */
function readOpening(html) {
    return BARE.exec(String(html ?? '').trim())?.[1].toLowerCase() ?? null;
}
/** The inline marks in one list of words, and in the words inside them. */
function marked(children) {
    const out = [];
    for (let index = 0; index < children.length; index++) {
        const child = children[index];
        const tag = child.type === 'html' ? readOpening(child.value) : null;
        if (!tag) {
            out.push(child);
            continue;
        }
        const opening = anyOpening(tag);
        const closing = close(tag);
        let depth = 0;
        let end = -1;
        for (let next = index + 1; next < children.length; next++) {
            const node = children[next];
            if (node.type !== 'html')
                continue;
            const value = (node.value ?? '').trim();
            if (opening.test(value))
                depth++;
            else if (closing.test(value)) {
                if (depth === 0) {
                    end = next;
                    break;
                }
                depth--;
            }
        }
        if (end < 0) {
            out.push(child);
            continue;
        }
        out.push({ type: 'inlineMark', tag, children: marked(children.slice(index + 1, end)) });
        index = end;
    }
    return out;
}
function readMarks(node) {
    if (!Array.isArray(node.children))
        return;
    if (node.children.some((child) => child.type === 'html'))
        node.children = marked(node.children);
    for (const child of node.children)
        readMarks(child);
}
function writeMark(node, _parent, state, info) {
    const tracker = state.createTracker(info);
    const exit = state.enter('phrasing');
    let value = tracker.move(`<${node.tag}>`);
    value += tracker.move(state.containerPhrasing(node, { ...tracker.current(), before: value, after: '<' }));
    value += tracker.move(`</${node.tag}>`);
    exit();
    return value;
}
export default function remarkInlineMarks() {
    const data = remarkData(this);
    // A transform of the reading, not a plugin after it: the editor's own clean-ups run first otherwise and take HTML apart.
    (data.fromMarkdownExtensions ??= []).push({ transforms: [readMarks] });
    (data.toMarkdownExtensions ??= []).push({ handlers: { inlineMark: writeMark } });
}
