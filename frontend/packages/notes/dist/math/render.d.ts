import 'katex/contrib/mhchem';
import { type EquationLabel } from './equations.js';
export type MathRenderResult = {
    html: string;
    error?: string;
};
/**
 * Render trusted application output from untrusted LaTeX source.
 *
 * Parse failures are represented in the returned HTML and `error`; callers do
 * not need a try/catch. `mhchem` is registered on the same KaTeX instance.
 * `\label`s are dropped and `\eqref`s shown from `labels` (`equations.mjs`). Without its MathML:
 * the caret went into it.
 */
export declare function renderMathHtml(latex: string, displayMode: boolean, labels?: Map<string, EquationLabel>, { marks, maxSize }?: {
    marks?: boolean;
    maxSize?: number;
}): MathRenderResult;
