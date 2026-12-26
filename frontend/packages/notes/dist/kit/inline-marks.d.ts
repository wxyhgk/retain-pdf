/**
 * Highlight, underline, superscript, subscript and keys, each a mark written as its HTML tag
 * (remark-inline-marks.ts): `H<sub>2</sub>O`, `<mark>重点</mark>`. Pasted from a web page, the
 * same tags come in as the same marks.
 *
 * `closed`: what is typed right after it is not in it (a superscript's, a key's end is where they stop), as code.
 */
type InlineMark = {
    name: string;
    tag: string;
    shortcut?: string;
    excludes?: string;
    closed?: boolean;
};
export declare const INLINE_MARKS: InlineMark[];
/** The marks themselves, their reading and writing, and their keys. */
export declare const inlineMarkPlugins: (import("@milkdown/utils").$Ctx<unknown, "inline-marks"> | import("@milkdown/utils").$Ctx<import("@milkdown/utils").GetMarkSchema, string> | import("@milkdown/utils").$Mark | import("@milkdown/utils").$Prose | import("@milkdown/ctx").MilkdownPlugin)[];
export {};
