/**
 * A formula being typed, drawn as MathLive shows one (cortexjs.io): where the caret is in the drawing, the part it is
 * in (the numerator, the exponent, what is under the root) shaded, and its empty places (`\frac{}{}`) as boxes. The
 * LaTeX is marked for the drawing only (KaTeX's `\htmlClass`, with these classes); the source is not changed.
 */
export declare const CARET_CLASS = "note-math-caret";
export declare const HERE_CLASS = "note-math-here";
export declare const SLOT_CLASS = "note-math-slot";
/**
 * `text` marked for its drawing, `caret` being where the typing is (in it); null when nothing is to be marked. What
 * cannot be marked safely is left as it is.
 */
export declare function markFormula(text: string, caret: number): string | null;
