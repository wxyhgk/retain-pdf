import type { KatexOptions } from 'katex';
/**
 * KaTeX's options for every formula: in the published blog
 * (`rehype-katex-mhchem.mjs`) and in the RetainNote (`render.ts`), so a formula
 * looks the same in both. A formula is first drawn with `katexOptions`;
 * one KaTeX rejects is drawn again with `lenientOptions` added, which shows
 * what it can and marks the rest in red.
 */
export declare const katexOptions: KatexOptions;
export declare const lenientOptions: KatexOptions;
