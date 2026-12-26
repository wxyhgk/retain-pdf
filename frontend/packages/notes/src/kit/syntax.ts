// 来自 RetainNote（MIT）：packages/editor-kit/syntax.ts @ 6f88550e
import type { Ctx } from '@milkdown/ctx';
import { linkSchema } from '../milkdown/commonmark/index.js';
import { remarkGFMPlugin } from '../milkdown/gfm/index.js';
import { $remark } from '@milkdown/utils';

import { gfmOptions } from '../markdown/markdown-gfm.js';
import remarkCjkEmphasis from '../markdown/remark-cjk-emphasis.js';
import remarkTableBreaks from '../markdown/remark-table-breaks.js';
import { inlineMarkPlugins } from './inline-marks.js';
import { mathBracketsRemark } from './math/math-brackets.js';

/**
 * How articles' Markdown is read (@blog/markdown/syntax.mjs `articleSyntax`, as the blog and the RetainNote's blocks read
 * it), for a Milkdown editor: every editor that takes Markdown (the article's, the AI panel's input) is given these, so
 * the same words read the same in all of them (`**公制（mm）**微观` bold, `H<sub>2</sub>O`, `\(…\)` a formula, a
 * line in a table's cell). Formulas themselves are the editor's own plugins (math/).
 *
 * - `syntaxPlugins`: given early;
 * - `tableBreaksRemark`: given last, after the others have read the cells' words;
 * - `setArticleSyntax(ctx)`: in the editor's config (GitHub's tables, task lists, footnotes, bare links as articles').
 */

const asRemark = (plugin: unknown) => plugin as ReturnType<Parameters<typeof $remark>[1]>;

/** `**粗体**` next to Chinese punctuation is bold, as the blog reads it. */
export const cjkEmphasisRemark = $remark('cjk-emphasis', () => asRemark(remarkCjkEmphasis));

/** A line in a table's cell, written `<br>` and read back so. */
export const tableBreaksRemark = $remark('table-breaks', () => asRemark(remarkTableBreaks));

/**
 * A link ends where it ends: what is typed right after it is plain words, as in Google Docs and Notion. A link pasted
 * into the AI's input took what was typed after it (`https://… 接着打字` one link, to the address alone).
 */
export const linkEnds = linkSchema.extendSchema((schema) => (ctx) => ({ ...schema(ctx), inclusive: false }));

export const syntaxPlugins = [mathBracketsRemark, cjkEmphasisRemark, inlineMarkPlugins, linkEnds].flat();

export function setArticleSyntax(ctx: Ctx): void {
	ctx.set(remarkGFMPlugin.options.key, gfmOptions);
}
