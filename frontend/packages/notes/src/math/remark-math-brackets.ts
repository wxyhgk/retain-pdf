// 来自 RetainNote（MIT）：packages/math/plugins/remark-math-brackets.mjs @ 6f88550e
import { visitParents } from 'unist-util-visit-parents';

import { remarkData, type MdNode } from '../markdown/mdast.js';
import { DATA, DISPLAY, INLINE, mathBracketSyntax } from './math-bracket-syntax.js';

/**
 * LaTeX's own delimiters, `\(…\)` inline and `\[…\]` display, as AI answers
 * write them. Markdown would read `\(` as an escaped bracket and then turn
 * `_` and `*` inside into emphasis, so the formula is recognised while
 * parsing, as one span, and becomes the same `inlineMath` / `math` node that
 * remark-math makes for `$…$` and `$$…$$`. Everything after parsing (KaTeX,
 * the RetainNote's formula nodes) sees no difference.
 *
 * A `\[…\]` that sits on its own lines becomes a block formula, splitting
 * the paragraph around it, since answers rarely leave blank lines there.
 * One inside running text stays in the line, drawn in display style.
 *
 * Use with remark-math: `unified().use(remarkParse).use(remarkMath).use(remarkMathBrackets)`.
 */
export default function remarkMathBrackets(this: unknown): (tree: MdNode) => void {
	const data = remarkData(this);
	(data.micromarkExtensions ??= []).push(mathBracketSyntax());
	(data.fromMarkdownExtensions ??= []).push(mathBracketFromMarkdown());
	return splitDisplayMath;
}

/** mdast-util-from-markdown 的读取器，只写用到的。 */
type Reader = {
	enter(node: MdNode, token: unknown): void;
	exit(token: unknown): void;
	buffer(): void;
	resume(): string;
	stack: MdNode[];
	config: { enter: { data: (this: Reader, token: unknown) => void }; exit: { data: (this: Reader, token: unknown) => void } };
};

/** mdast-util-from-markdown extension: the same nodes remark-math builds. */
function mathBracketFromMarkdown(): unknown {
	return {
		enter: {
			[INLINE]: function enterInline(this: Reader, token: unknown) {
				enterMath.call(this, token, 'math-inline');
			},
			[DISPLAY]: function enterDisplay(this: Reader, token: unknown) {
				enterMath.call(this, token, 'math-display');
			},
		},
		exit: {
			[INLINE]: exitMath,
			[DISPLAY]: exitMath,
			[DATA]: function exitData(this: Reader, token: unknown) {
				this.config.enter.data.call(this, token);
				this.config.exit.data.call(this, token);
			},
		},
	};

	function enterMath(this: Reader, token: unknown, style: string) {
		this.enter(
			{
				type: 'inlineMath',
				value: '',
				data: { hName: 'code', hProperties: { className: ['language-math', style] }, hChildren: [] },
			},
			token,
		);
		this.buffer();
	}

	function exitMath(this: Reader, token: unknown) {
		const value = this.resume().trim();
		const node = this.stack[this.stack.length - 1]!;
		this.exit(token);
		node.value = value;
		node.data!.hChildren.push({ type: 'text', value });
	}
}

function isDisplay(node: MdNode): boolean {
	return node.type === 'inlineMath' && Boolean(node.data?.hProperties?.className?.includes('math-display'));
}

function blockMath(node: MdNode): MdNode {
	return {
		type: 'math',
		meta: null,
		value: node.value,
		position: node.position,
		data: {
			hName: 'pre',
			hChildren: [
				{
					type: 'element',
					tagName: 'code',
					properties: { className: ['language-math', 'math-display'] },
					children: [{ type: 'text', value: node.value }],
				},
			],
		},
	};
}

/** The paragraph's text around a display formula, without the line breaks that only separated them. */
function paragraphOf(children: MdNode[]): MdNode | null {
	const first = children[0];
	const last = children[children.length - 1];
	if (first?.type === 'text') first.value = (first.value ?? '').replace(/^\s+/, '');
	if (last?.type === 'text') last.value = (last.value ?? '').replace(/\s+$/, '');
	const kept = children.filter((child) => child.type !== 'text' || child.value !== '');
	if (kept.length === 0) return null;
	const start = kept[0]!.position?.start;
	const end = kept[kept.length - 1]!.position?.end;
	return { type: 'paragraph', children: kept, ...(start && end ? { position: { start, end } } : {}) };
}

/** Nothing but a line break (or the paragraph's edge) on either side. */
function onOwnLines(children: MdNode[], index: number): boolean {
	const before = children[index - 1];
	const after = children[index + 1];
	const clearBefore = !before || before.type === 'break' || (before.type === 'text' && /\n[ \t]*$/.test(before.value ?? ''));
	const clearAfter = !after || after.type === 'break' || (after.type === 'text' && /^[ \t]*\n/.test(after.value ?? ''));
	return clearBefore && clearAfter;
}

/** Lift display formulas that sit on their own lines out of their paragraph. */
export function splitDisplayMath(tree: MdNode): void {
	const splits: Array<{ paragraph: MdNode; parent: MdNode }> = [];
	visitParents(tree, 'paragraph', (paragraph: MdNode, ancestors: MdNode[]) => {
		if (paragraph.children?.some(isDisplay)) splits.push({ paragraph, parent: ancestors[ancestors.length - 1]! });
	});
	for (const { paragraph, parent } of splits) {
		const blocks: MdNode[] = [];
		let run: MdNode[] = [];
		const children = paragraph.children ?? [];
		children.forEach((child, index) => {
			if (!isDisplay(child) || !onOwnLines(children, index)) {
				run.push(child);
				return;
			}
			const text = paragraphOf(run);
			if (text) blocks.push(text);
			blocks.push(blockMath(child));
			run = [];
		});
		const rest = paragraphOf(run);
		if (rest) blocks.push(rest);
		const index = parent.children?.indexOf(paragraph) ?? -1;
		if (index >= 0) parent.children!.splice(index, 1, ...blocks);
	}
}
