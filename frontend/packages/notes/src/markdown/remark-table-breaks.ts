// 来自 RetainNote（MIT）：packages/markdown/plugins/remark-table-breaks.mjs @ 6f88550e
import { defaultHandlers } from 'mdast-util-to-markdown';
import { visit } from 'unist-util-visit';

import { remarkData, type MdNode, type WriteInfo, type WriteState } from './mdast.js';

/**
 * Lines in a table's cell: a cell is one line of Markdown, so a line break in it is written `<br>` (as GitHub,
 * Typora and Notion's export write it), read back as a line break (mdast `break`), not as HTML the editor drops
 * (`第一行<br>第二行` came back `第一行第二行`, and was saved so).
 */
const BR = /^<br\s*\/?>$/iu;

/** A cell's `<br>`s as line breaks. */
function readBreaks(tree: MdNode): void {
	visit(tree, 'tableCell', (cell: MdNode) => {
		cell.children = (cell.children ?? []).map((child) => (child.type === 'html' && BR.test((child.value ?? '').trim()) ? { type: 'break', position: child.position } : child));
	});
}

export default function remarkTableBreaks(this: unknown): void {
	const data = remarkData(this);
	// As the Markdown is read, before any plugin's transform: the editor's (Milkdown's remark-preserve-empty-line) takes
	// every `<br>` away, as an empty paragraph's mark, a cell's too.
	(data.fromMarkdownExtensions ??= []).push({ transforms: [readBreaks] });
	(data.toMarkdownExtensions ??= []).push({
		handlers: {
			// In a cell (its words, or the paragraph the editor keeps them in): `<br>`. Elsewhere as it was written: a line
			// ended by two spaces (the editor marks it `style: 'spaces'`) kept so, not made `\` (this handler is the one in
			// force, after the editor's own, which kept it).
			break: (node: MdNode, parent: MdNode | undefined, state: WriteState, info: WriteInfo): string => {
				if (parent?.type === 'tableCell' || state.stack.includes('tableCell')) return '<br>';
				const value = (defaultHandlers.break as (...args: unknown[]) => string)(node, parent, state, info);
				return value === '\\\n' && node.style === 'spaces' ? '  \n' : value;
			},
		},
	});
}
