/**
 * Display formulas wider than their line: KaTeX cannot break one, so a long
 * one would scroll sideways. Instead, first its lines (`.katex-broken`, drawn
 * hidden after it: broken at its relations, line-breaks.mjs), then smaller,
 * down to 60 % of the text's size, no smaller (still readable); only past
 * that does it scroll.
 */
/**
 * Display formulas (`.katex-display`) fitted to the widths they have: as written, in lines, or smaller. Together, each
 * step done to all of them before any is measured: measuring after a change lays the page out, once for all of them so,
 * not once or twice a formula (in the Mac app, each time the whole page).
 */
export declare function fitFormulas(displays: HTMLElement[]): void;
/**
 * Keeps the display formulas under `root` fitted: those there, those that come, and when its width changes. Only those
 * on the screen or near it, as it scrolls: measuring one lays it out, and a book has thousands, off the screen and not
 * laid out (content-visibility). They are found by halving their list, in page order (not watched one by one: the
 * browser would work out where each of thousands is at every frame of a scroll). Returns what stops it.
 */
export declare function keepFormulasFitted(root: HTMLElement): () => void;
