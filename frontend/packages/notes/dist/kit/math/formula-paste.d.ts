/**
 * A page's formulas as `$…$` and `$$…$$` text, which the paste then makes
 * formulas of (as typed ones are): KaTeX's and MathML's TeX annotation,
 * MathJax's source script, the `alttext` Wikipedia gives its MathML. What
 * draws them goes.
 */
export declare function formulasAsText(html: string): string;
