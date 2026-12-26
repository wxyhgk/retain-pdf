import { DOMSerializer, type Schema } from '@milkdown/prose/model';
/**
 * What is copied from the editor, as HTML (the HTML other programs paste; the plain text stays the Markdown):
 * - each formula as MathML, so pasted into Word (and Pages, LibreOffice, Google Docs) it is an equation that can be
 *   edited there, not a picture or its TeX (SiYuan's 复制为 MathML). An inline formula keeps the editor's own element
 *   round it (`data-type="math_inline"`, its TeX in `data-value`); a formula block is a `<div data-formula-block>`
 *   holding the `<math display="block">`, its code block's attributes on it (formula-paste.ts reads it back);
 */
export declare const FORMULA_BLOCK_ATTRIBUTE = "data-formula-block";
/** The serializer for what is copied: the schema's, but for formulas. `mathml` is `formulaMathml` but in tests. */
export declare function clipboardSerializer(schema: Schema, mathml?: (latex: string, display: boolean) => string | null): DOMSerializer;
