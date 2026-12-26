/**
 * KaTeX's options for every formula: in the published blog
 * (`rehype-katex-mhchem.mjs`) and in the RetainNote (`render.ts`), so a formula
 * looks the same in both. A formula is first drawn with `katexOptions`;
 * one KaTeX rejects is drawn again with `lenientOptions` added, which shows
 * what it can and marks the rest in red.
 */
export const katexOptions = {
    // Only the links `\eqref` and `\ref` make, to a formula on the same page.
    trust: (context) => context.command === '\\href' && Boolean(context.url?.startsWith('#')),
    strict: 'warn',
    throwOnError: true,
    output: 'htmlAndMathml',
};
export const lenientOptions = {
    strict: 'ignore',
    throwOnError: false,
};
