/**
 * 出处 `[[段号#句号]]`（从回答存下来的笔记里有）：读成 `noteCite` 节点，写回原样；行内代码、公式里的不动。
 * 编辑器（blocks/note-cite.ts）和显示共用。
 */
import { SKIP, visit } from 'unist-util-visit';
import { remarkData } from './mdast.js';
const CITE = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
export const CITE_TITLE = '出处：点了跳到书页那一处';
/** 文字里的 `[[…]]` 换成 `noteCite` 节点。 */
function splitCites(tree) {
    visit(tree, 'text', (node, index, parent) => {
        const value = node.value ?? '';
        if (index === undefined || !parent?.children || !value.includes('[['))
            return undefined;
        const pieces = [];
        let last = 0;
        for (const match of value.matchAll(CITE)) {
            if (match.index > last)
                pieces.push({ type: 'text', value: value.slice(last, match.index) });
            pieces.push({ type: 'noteCite', ref: match[1] });
            last = match.index + match[0].length;
        }
        if (!pieces.length)
            return undefined;
        if (last < value.length)
            pieces.push({ type: 'text', value: value.slice(last) });
        parent.children.splice(index, 1, ...pieces);
        return [SKIP, index + pieces.length];
    });
}
export function remarkNoteCites() {
    (remarkData(this).toMarkdownExtensions ??= []).push({ handlers: { noteCite: (node) => `[[${node.ref}]]` } });
    return splitCites;
}
