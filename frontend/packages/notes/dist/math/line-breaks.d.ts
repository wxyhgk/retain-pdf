/**
 * A long display formula broken into lines the way the books typeset one
 * (`aligned`; KaTeX breaks no display formula itself). The page shows this
 * instead of the formula as written when that is wider than its line
 * (fit-formulas.ts); the source is not changed.
 *
 * - A chain of relations (`=`, `≈`, `<`…): a line each, the relations under one another.
 * - Else a long sum: at its `+` and `−`, about 80 characters of source a line, each
 *   line after the first set in a little (after the relation, when there is one).
 *
 * Only what is at the formula's own level counts: not inside braces (a fraction,
 * `\text{}`, `\ce{}`) or between `\left` and `\right`. A formula already in lines
 * (`\\`, an environment), or with nothing to break at, is left as it is (null).
 */
/** The formula broken into lines, ready for KaTeX; null when it is left as it is. */
export declare function breakIntoLines(source: string): string | null;
