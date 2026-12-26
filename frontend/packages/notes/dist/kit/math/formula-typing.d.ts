import type { EquationLabel } from '../../math/equations.js';
/**
 * A formula drawn while it is typed. What is not finished yet is not an
 * error: the command at the caret (`\`, `\si`), a `^` or `_` waiting for its
 * argument, and the braces, `\left`s and `\begin`s still open. The formula is
 * drawn without the first two and with the rest closed. A mistake elsewhere
 * keeps the last good drawing; the page shows it as an error only once the
 * typing stops (the CSS waits) or the formula is left.
 */
/** The formula as far as it is written, `caret` being where the typing is; null when nothing is unfinished. */
export declare function writtenSoFar(source: string, caret: number): string | null;
export type TypedFormula = {
    html: string;
    /** `typing`: drawn as far as it is written; `stale`: the last good drawing; `error`: nothing good to show. */
    state: 'ok' | 'typing' | 'stale' | 'error';
    /** For `stale` and `error`: what is wrong. */
    error?: string;
};
export type TypingOptions = {
    /** What is drawn: the typed text, ready for KaTeX (labels gone). */
    source: string;
    /** What is typed, and the caret in it. */
    typed: string;
    caret: number;
    display: boolean;
    labels?: Map<string, EquationLabel>;
    /** The last good drawing of this formula. */
    lastGood: string | null;
    /** The caret, the part it is in and the empty places marked in the drawing (formula-marks.ts); when `source` is what is typed. */
    marks?: boolean;
};
/** Draws a formula being typed, by the rules above. */
export declare function renderWhileTyping({ source, typed, caret, display, labels, lastGood, marks }: TypingOptions): TypedFormula;
