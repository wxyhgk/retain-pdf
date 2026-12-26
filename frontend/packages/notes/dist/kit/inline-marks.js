// 来自 RetainNote（MIT）：packages/editor-kit/inline-marks.ts @ 6f88550e
// 没搬：文字颜色（来自 Ramet，AGPL-3.0）和工具条上的按钮。
import { toggleMark } from '@milkdown/prose/commands';
import { keymap } from '@milkdown/prose/keymap';
import { $markSchema, $prose, $remark } from '@milkdown/utils';
import remarkInlineMarks from '../markdown/remark-inline-marks.js';
export const INLINE_MARKS = [
    { name: 'underline', tag: 'u', shortcut: 'Mod-u' },
    { name: 'highlight', tag: 'mark', shortcut: 'Mod-Shift-h' },
    { name: 'superscript', tag: 'sup', shortcut: 'Mod-Shift-.', excludes: 'superscript subscript', closed: true },
    { name: 'subscript', tag: 'sub', shortcut: 'Mod-Shift-,', excludes: 'superscript subscript', closed: true },
    { name: 'keyboard', tag: 'kbd', closed: true },
];
const schemas = INLINE_MARKS.map((mark) => $markSchema(mark.name, () => ({
    ...(mark.excludes ? { excludes: mark.excludes } : {}),
    ...(mark.closed ? { inclusive: false } : {}),
    parseDOM: [{ tag: mark.tag }],
    toDOM: () => [mark.tag, 0],
    parseMarkdown: {
        match: (node) => node.type === 'inlineMark' && node.tag === mark.tag,
        runner: (state, node, markType) => {
            state.openMark(markType);
            state.next(node.children);
            state.closeMark(markType);
        },
    },
    toMarkdown: {
        match: (found) => found.type.name === mark.name,
        runner: (state, found) => {
            state.withMark(found, 'inlineMark', undefined, { tag: mark.tag });
        },
    },
})));
const keys = $prose(() => keymap(Object.fromEntries(INLINE_MARKS.filter((mark) => mark.shortcut).map((mark) => [
    mark.shortcut,
    (state, dispatch) => {
        const type = state.schema.marks[mark.name];
        return type ? toggleMark(type)(state, dispatch) : false;
    },
]))));
/** The marks themselves, their reading and writing, and their keys. */
export const inlineMarkPlugins = [$remark('inline-marks', () => remarkInlineMarks), ...schemas, keys].flat();
