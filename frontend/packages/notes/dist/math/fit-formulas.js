// 来自 RetainNote（MIT）：packages/math/browser/fit-formulas.ts @ 6f88550e
/**
 * Display formulas wider than their line: KaTeX cannot break one, so a long
 * one would scroll sideways. Instead, first its lines (`.katex-broken`, drawn
 * hidden after it: broken at its relations, line-breaks.mjs), then smaller,
 * down to 60 % of the text's size, no smaller (still readable); only past
 * that does it scroll.
 */
const SMALLEST = 0.6;
const fits = (display) => {
    // `.katex` is as wide as its content, at least the line (global.css).
    const formula = display.querySelector(':scope > .katex');
    return !formula || !display.clientWidth || formula.scrollWidth <= display.clientWidth + 1;
};
/** How much smaller it is to be to fit, no smaller than SMALLEST; null when it cannot be measured. */
function scaleOf(display) {
    const formula = display.querySelector(':scope > .katex');
    if (!formula || !display.clientWidth)
        return null;
    return Math.max(SMALLEST, Math.floor((display.clientWidth / formula.scrollWidth) * 100) / 100);
}
/**
 * Display formulas (`.katex-display`) fitted to the widths they have: as written, in lines, or smaller. Together, each
 * step done to all of them before any is measured: measuring after a change lays the page out, once for all of them so,
 * not once or twice a formula (in the Mac app, each time the whole page).
 */
export function fitFormulas(displays) {
    const all = displays.filter((display) => !display.classList.contains('katex-broken')).map((display) => {
        const next = display.nextElementSibling;
        return { display, lines: next instanceof HTMLElement && next.classList.contains('katex-broken') ? next : null };
    });
    for (const { display, lines } of all) {
        display.hidden = false;
        display.style.fontSize = '';
        if (lines)
            lines.hidden = true;
    }
    const wide = all.filter(({ display }) => !fits(display));
    const smaller = wide.flatMap(({ display, lines }) => (lines ? [] : [display]));
    const broken = wide.flatMap(({ display, lines }) => (lines ? [{ display, lines }] : []));
    for (const { display, lines } of broken) {
        display.hidden = true;
        lines.hidden = false;
        lines.style.fontSize = '';
    }
    smaller.push(...broken.flatMap(({ lines }) => (fits(lines) ? [] : [lines])));
    const scales = smaller.map(scaleOf);
    smaller.forEach((display, index) => {
        const scale = scales[index];
        if (scale !== null && scale !== undefined)
            display.style.fontSize = `${scale}em`;
    });
}
/** How long a width stays unchanged before the formulas are fitted to it, in ms. */
const SETTLE = 150;
/**
 * Keeps the display formulas under `root` fitted: those there, those that come, and when its width changes. Only those
 * on the screen or near it, as it scrolls: measuring one lays it out, and a book has thousands, off the screen and not
 * laid out (content-visibility). They are found by halving their list, in page order (not watched one by one: the
 * browser would work out where each of thousands is at every frame of a scroll). Returns what stops it.
 */
export function keepFormulasFitted(root) {
    if (typeof ResizeObserver === 'undefined')
        return () => { };
    let width = root.clientWidth;
    /** The formulas, in page order; null when they changed and are to be listed again. */
    let displays = null;
    let fitted = new WeakSet();
    let frame = 0;
    // Where a formula is: its holder's place (the formula itself is hidden while its lines show).
    const placeOf = (display) => (display.parentElement ?? display).getBoundingClientRect();
    const fitNear = () => {
        frame = 0;
        displays ??= [...root.querySelectorAll('.katex-display:not(.katex-broken)')];
        const all = displays;
        const margin = window.innerHeight;
        let low = 0;
        let high = all.length;
        while (low < high) {
            const middle = (low + high) >> 1;
            if (placeOf(all[middle]).bottom > -margin)
                high = middle;
            else
                low = middle + 1;
        }
        // Found first (measured only), then fitted together (changed, then measured once).
        const near = [];
        for (let index = low; index < all.length; index += 1) {
            const display = all[index];
            if (!display.isConnected) {
                displays = null;
                continue;
            }
            if (placeOf(display).top > window.innerHeight + margin)
                break;
            if (fitted.has(display))
                continue;
            fitted.add(display);
            near.push(display);
        }
        if (near.length)
            fitFormulas(near);
    };
    const soon = () => {
        frame ||= requestAnimationFrame(fitNear);
    };
    /** All to be fitted again (the width changed, the fonts came). */
    const again = () => {
        fitted = new WeakSet();
        soon();
    };
    // Fitted again once the width has settled: fitting each measures it, which lays out the page each time, so at every
    // step of a resize (a panel dragged, the window sized) it would take half a second.
    let settling = 0;
    const resized = new ResizeObserver(() => {
        if (root.clientWidth === width)
            return;
        width = root.clientWidth;
        clearTimeout(settling);
        settling = window.setTimeout(again, SETTLE);
    });
    resized.observe(root);
    // A formula drawn (or drawn again, as it is edited); not the size this sets, which changes no nodes.
    const added = new MutationObserver((changes) => {
        const drawn = changes.some((change) => [...change.addedNodes].some((node) => node instanceof Element && (node.matches('.katex-display, .katex') || node.querySelector('.katex-display'))));
        if (!drawn)
            return;
        displays = null;
        soon();
    });
    added.observe(root, { childList: true, subtree: true });
    // Scrolls of the page or of whatever holds `root` (scroll events do not bubble; they are caught on the way down); not
    // of what is beside it (the AI panel, kept at its foot at every frame as an answer streams in, measured the page each time).
    const scrolled = (event) => {
        const target = event.target;
        if (!(target instanceof Node) || target === document || target.contains(root) || root.contains(target))
            soon();
    };
    document.addEventListener('scroll', scrolled, { capture: true, passive: true });
    window.addEventListener('resize', soon);
    soon();
    // Its fonts come later than its boxes: measured again once they are in.
    void document.fonts?.ready.then(again);
    return () => {
        cancelAnimationFrame(frame);
        clearTimeout(settling);
        resized.disconnect();
        added.disconnect();
        document.removeEventListener('scroll', scrolled, { capture: true });
        window.removeEventListener('resize', soon);
    };
}
