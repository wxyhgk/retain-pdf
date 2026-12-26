import 'katex/contrib/mhchem';
/**
 * A formula as MathML alone, for what is copied to go into Word (Word, Pages, LibreOffice and Google Docs make an
 * equation they can edit of a `<math>` element in pasted HTML; KaTeX's drawing beside it would be pasted as letters too).
 * KaTeX's TeX annotation is taken out (some take it for more of the formula) and the TeX kept as `alttext` instead,
 * which the RetainNote reads back when it is pasted into it (smart-paste.ts). Null when KaTeX cannot read it at all.
 */
export declare function formulaMathml(latex: string, display: boolean): string | null;
