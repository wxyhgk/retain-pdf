// 来自 RetainNote（MIT）：packages/markdown/syntax.mjs @ 6f88550e
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import { unified, type PluggableList } from 'unified';

import remarkMathBrackets from '../math/remark-math-brackets.js';

import { gfmOptions } from './markdown-gfm.js';
import type { MdNode } from './mdast.js';
import remarkCjkEmphasis from './remark-cjk-emphasis.js';
import remarkTableBreaks from './remark-table-breaks.js';

/**
 * How an article's Markdown is read, wherever it is read: CommonMark with
 * GitHub's tables, task lists, footnotes, `~~strikethrough~~` and bare links,
 * and formulas (`$…$`, `$$…$$`, `\(…\)`, `\[…\]`). The blog builds with it
 * (pipeline.mjs, then its own plugins), the RetainNote cuts and compares blocks
 * with it, and what looks for links, files and sections reads with it, so a
 * bare `https://…/blog/x/` is a link to them all and a `[x](y)` in a formula
 * is none. `**粗体**` next to Chinese punctuation is bold too (`**公制（mm）**微观`), which CommonMark's rule for
 * where emphasis ends leaves as stars (remark-cjk-emphasis.mjs); a line break in a table's cell is `<br>`
 * (remark-table-breaks.mjs). (The editor is Milkdown's own parser, given the same options:
 * src/retainnote/editor/retainnote-editor.ts.)
 */
export const articleSyntax = [[remarkGfm, gfmOptions], remarkCjkEmphasis, remarkTableBreaks, remarkMath, remarkMathBrackets];

export const articleParser = unified().use(remarkParse).use(articleSyntax as PluggableList).freeze();

/** An article's Markdown as a tree (mdast), read as the blog reads it. */
export function parseArticle(source: string): MdNode {
	return articleParser.runSync(articleParser.parse(source)) as unknown as MdNode;
}
