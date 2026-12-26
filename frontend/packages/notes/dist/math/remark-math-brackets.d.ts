import { type MdNode } from '../markdown/mdast.js';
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
export default function remarkMathBrackets(this: unknown): (tree: MdNode) => void;
/** Lift display formulas that sit on their own lines out of their paragraph. */
export declare function splitDisplayMath(tree: MdNode): void;
