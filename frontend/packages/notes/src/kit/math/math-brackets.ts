// 来自 RetainNote（MIT）：packages/editor-kit/math/math-brackets.ts @ 6f88550e
import { $remark } from '@milkdown/utils';

import remarkMathBrackets from '../../math/remark-math-brackets.js';
import { FORMULA_BLOCK_ATTRS } from './formula-block.js';

type MdastNode = { type: string; value?: string; lang?: string; fence?: string; children?: MdastNode[] };

/**
 * Crepe turns `math` blocks into LaTeX code blocks written as `$$` in its own transform,
 * which has already run when this one lifts `\[…\]` out of a paragraph, so
 * the lifted blocks get the same treatment here.
 */
function asLatexCode(node: MdastNode): void {
	node.children?.forEach((child, index, siblings) => {
		if (child.type === 'math') siblings[index] = { type: 'code', lang: FORMULA_BLOCK_ATTRS.language, fence: FORMULA_BLOCK_ATTRS.fence, value: child.value ?? '' };
		else asLatexCode(child);
	});
}

type RemarkPlugin = ReturnType<Parameters<typeof $remark>[1]>;

function remarkMathBracketsForCrepe(this: unknown) {
	const split = remarkMathBrackets.call(this);
	return (tree: MdastNode) => {
		split(tree);
		asLatexCode(tree);
	};
}

/** `\(…\)` and `\[…\]` open as the same formula nodes as `$…$` and `$$…$$`. */
export const mathBracketsRemark = $remark('math-brackets', () => remarkMathBracketsForCrepe as unknown as RemarkPlugin);
