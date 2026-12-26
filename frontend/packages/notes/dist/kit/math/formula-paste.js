// 来自 RetainNote（MIT）：packages/editor-kit/math/formula-paste.ts @ 6f88550e
import { FORMULA_BLOCK_ATTRIBUTE } from '../clipboard/serializer.js';
/**
 * A page's formulas as `$…$` and `$$…$$` text, which the paste then makes
 * formulas of (as typed ones are): KaTeX's and MathML's TeX annotation,
 * MathJax's source script, the `alttext` Wikipedia gives its MathML. What
 * draws them goes.
 */
export function formulasAsText(html) {
    if (!/katex|math\/tex|<math|mwe-math/iu.test(html))
        return html;
    const page = new DOMParser().parseFromString(html, 'text/html');
    const write = (holder, tex, display) => holder.replaceWith(page.createTextNode(display ? `$$${tex}$$` : `$${tex}$`));
    const annotation = (root) => root.querySelector('annotation[encoding="application/x-tex"]')?.textContent?.trim();
    // Copied from the editor (formula-copy.ts): a formula block as its code block again, its TeX from the MathML's
    // alttext; an inline formula's own element is read as it is (its TeX in data-value), its MathML let go.
    for (const holder of [...page.querySelectorAll(`[${FORMULA_BLOCK_ATTRIBUTE}]`)]) {
        const pre = page.createElement('pre');
        for (const { name, value } of [...holder.attributes])
            if (name !== FORMULA_BLOCK_ATTRIBUTE)
                pre.setAttribute(name, value);
        const code = page.createElement('code');
        code.textContent = holder.querySelector('math')?.getAttribute('alttext') ?? holder.textContent ?? '';
        pre.append(code);
        holder.replaceWith(pre);
    }
    for (const own of [...page.querySelectorAll('span[data-type="math_inline"]')])
        own.replaceChildren();
    for (const holder of [...page.querySelectorAll('.katex-display, .katex')]) {
        if (!holder.isConnected)
            continue;
        const tex = annotation(holder);
        if (tex)
            write(holder, tex, holder.classList.contains('katex-display'));
    }
    for (const script of [...page.querySelectorAll('script[type^="math/tex"]')]) {
        const display = /mode=display/u.test(script.getAttribute('type') ?? '');
        // What MathJax drew for it, just before it.
        const drawn = script.previousElementSibling;
        if (drawn && /MathJax/u.test(drawn.className))
            drawn.remove();
        write(script, (script.textContent ?? '').trim(), display);
    }
    for (const math of [...page.querySelectorAll('math')]) {
        if (!math.isConnected)
            continue;
        let tex = annotation(math) ?? math.getAttribute('alttext')?.trim();
        if (!tex)
            continue;
        tex = /^\{\\displaystyle\s*([\s\S]*)\}$/u.exec(tex)?.[1]?.trim() ?? tex;
        const holder = math.closest('.mwe-math-element, mjx-container') ?? math;
        const display = math.getAttribute('display') === 'block' || Boolean(holder.querySelector('.mwe-math-mathml-display')) || holder.getAttribute('display') === 'true';
        write(holder, tex, display);
    }
    return page.body.innerHTML;
}
