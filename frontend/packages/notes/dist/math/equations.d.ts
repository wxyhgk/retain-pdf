/**
 * Equation numbers, labels and references, for KaTeX. A formula has the
 * number its source gives it, `\tag{3}`, and no other: none is added, so the
 * numbers the author sees are the ones written in the Markdown, where an AI
 * reading or changing the article finds them too. In a numbered environment
 * (`align`, `gather`, `equation`, …) each row has its own `\tag`, and KaTeX
 * is given it starred so that it adds none either. `\label{key}` names the
 * number of its row; `\eqref{key}` and `\ref{key}` anywhere in the article
 * show it, linked to the formula. A label on a row without a number names
 * nothing (`untagged`).
 *
 * Pure text in, text out, so the blog's renderer and the RetainNote's editor
 * number the same article the same way.
 */
/** A label's number (`(3)`, or as `\\tag*` writes it) and the `id` it links to. */
export type EquationLabel = {
    tag: string;
    anchor: string;
};
type Named = {
    key: string;
    index: number;
};
/** The `id` of the element a label links to. */
export declare function equationAnchor(key: string): string;
/**
 * The display formulas of one article, in order, with their numbers. Returns
 * each one ready for KaTeX (labels gone, environments starred), the anchors
 * each one holds, what every label stands for, the labels given again later
 * (`duplicates`, with the formula each is in), which the first one keeps, and
 * those on a row with no `\tag` (`untagged`).
 */
export declare function numberEquations(sources: readonly string[]): {
    equations: Array<{
        source: string;
        anchors: string[];
    }>;
    labels: Map<string, EquationLabel>;
    duplicates: Named[];
    untagged: Named[];
};
/**
 * A formula ready for KaTeX outside the numbering: labels gone, numbered
 * environments starred so KaTeX does not number them itself, and
 * references shown as links to what they name, `(??)` when nothing does.
 */
export declare function prepareFormula(source: string, labels?: Map<string, EquationLabel>): string;
/** `\eqref{key}` as a link showing `(1)`, `\ref{key}` as one showing `1`. */
export declare function resolveReferences(source: string, labels: Map<string, EquationLabel>): string;
export {};
