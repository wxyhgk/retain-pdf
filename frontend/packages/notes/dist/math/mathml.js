// 来自 RetainNote（MIT）：packages/math/mathml.ts @ 6f88550e
import katex from 'katex';
import 'katex/contrib/mhchem';
import { prepareFormula } from './equations.js';
import { katexOptions, lenientOptions } from './katex-options.js';
/** `text` as an attribute's value. */
function attribute(text) {
    return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}
/**
 * A formula as MathML alone, for what is copied to go into Word (Word, Pages, LibreOffice and Google Docs make an
 * equation they can edit of a `<math>` element in pasted HTML; KaTeX's drawing beside it would be pasted as letters too).
 * KaTeX's TeX annotation is taken out (some take it for more of the formula) and the TeX kept as `alttext` instead,
 * which the RetainNote reads back when it is pasted into it (smart-paste.ts). Null when KaTeX cannot read it at all.
 */
export function formulaMathml(latex, display) {
    const source = prepareFormula(latex);
    const options = { ...katexOptions, output: 'mathml', displayMode: display };
    let written;
    try {
        written = katex.renderToString(source, options);
    }
    catch {
        try {
            written = katex.renderToString(source, { ...options, ...lenientOptions });
        }
        catch {
            return null;
        }
    }
    const math = /<math[\s>][\s\S]*<\/math>/u.exec(written)?.[0];
    if (!math)
        return null;
    return math
        .replace(/<annotation encoding="application\/x-tex">[\s\S]*?<\/annotation>/gu, '')
        .replace(/<\/?semantics>/gu, '')
        .replace(/^<math/u, `<math alttext="${attribute(latex.trim())}"`);
}
