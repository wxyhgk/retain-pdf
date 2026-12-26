/**
 * 提示块的读和写：GitHub 的 `> [!NOTE]` 五种（NOTE、TIP、IMPORTANT、WARNING、CAUTION），标记那一行可以带自己的标题。
 * 这是照 GitHub 公开的写法从头写的：RetainNote 的那份改写自 Ramet（AGPL-3.0），没有搬。
 *
 * 认不出的种类、标记行里带格式的，都还是普通引用，原文不动。编辑器（blocks/note-callout.ts）和显示共用。
 */
import { visit } from 'unist-util-visit';
import { remarkData } from './mdast.js';
export const CALLOUT_LABELS = { note: '说明', tip: '提示', important: '重要', warning: '警告', caution: '小心' };
export const CALLOUT_KINDS = Object.keys(CALLOUT_LABELS).join('|');
const MARKER = new RegExp(`^\\[!(${CALLOUT_KINDS})\\][ \\t]*([^\\n]*)(?:\\n|$)`, 'iu');
/** 提示块最上面那行小字：自己写的标题，没写就是种类的名字。 */
export const calloutLabel = (kind, title) => title || CALLOUT_LABELS[kind.toLowerCase()] || kind;
function readCallout(node) {
    const first = node.children?.[0];
    const text = first?.type === 'paragraph' ? first.children?.[0] : undefined;
    if (!first?.children || text?.type !== 'text')
        return;
    const marker = MARKER.exec(text.value ?? '');
    if (!marker)
        return;
    const rest = (text.value ?? '').slice(marker[0].length);
    const after = first.children.slice(1);
    // 标记行没到头就接着别的（加粗、公式）：标题里有格式，这里不认；`break` 是标记行末尾两个空格。
    if (!marker[0].endsWith('\n') && !rest && after.length && after[0].type !== 'break')
        return;
    if (after[0]?.type === 'break' && !rest)
        after.shift();
    const words = rest ? [{ type: 'text', value: rest }, ...after] : after;
    node.type = 'noteCallout';
    node.kind = marker[1];
    node.title = marker[2].trim();
    node.children = [...(words.length ? [{ type: 'paragraph', children: words }] : []), ...node.children.slice(1)];
}
function writeCallout(node, _parent, state, info) {
    const exit = state.enter('blockquote');
    const tracker = state.createTracker(info);
    tracker.move('> ');
    tracker.shift(2);
    const body = state.containerFlow(node, tracker.current());
    exit();
    const text = `[!${node.kind}]${node.title ? ` ${node.title}` : ''}${body ? `\n${body}` : ''}`;
    return state.indentLines(text, (line, _index, blank) => `>${blank ? '' : ' '}${line}`);
}
export function remarkNoteCallouts() {
    const data = remarkData(this);
    // 读的时候就换（不等别的插件先把换行拆开）。
    (data.fromMarkdownExtensions ??= []).push({ transforms: [(tree) => visit(tree, 'blockquote', readCallout)] });
    (data.toMarkdownExtensions ??= []).push({ handlers: { noteCallout: writeCallout } });
}
