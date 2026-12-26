/**
 * 笔记的 Markdown 读成树（给显示用），和编辑器认的是同一套写法：同样的 remark 插件、同样的顺序。
 */
import remarkInlineLinks from 'remark-inline-links';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import { unified, type PluggableList } from 'unified';

import remarkMathBrackets from '../math/remark-math-brackets.js';
import { gfmOptions } from './markdown-gfm.js';
import type { MdNode } from './mdast.js';
import { remarkNoteCallouts } from './note-callouts.js';
import { remarkNoteCites } from './note-cites.js';
import remarkCjkEmphasis from './remark-cjk-emphasis.js';
import remarkInlineMarks from './remark-inline-marks.js';
import remarkTableBreaks from './remark-table-breaks.js';

const plugins = [[remarkGfm, gfmOptions], remarkCjkEmphasis, remarkMath, remarkMathBrackets, remarkInlineMarks, remarkNoteCallouts, remarkNoteCites, remarkTableBreaks, remarkInlineLinks];

const parser = unified().use(remarkParse).use(plugins as PluggableList).freeze();

export function parseNote(markdown: string): MdNode {
	return parser.runSync(parser.parse(markdown)) as unknown as MdNode;
}
