/**
 * What typing one character does to the words before it, as plans on plain text (no editor): `**粗**` and the other
 * marks taken as soon as their closing delimiter is typed, `--` a dash, `...` an ellipsis, and which brackets and
 * quotes pair. `line` is the text of the line up to the caret (an inline node in it written as `\uFFFC`), without the
 * character being typed.
 */
/** An inline node (a formula, a picture, an HTML tag) in a line's text: a mark never takes one in. */
export declare const INLINE_NODE = "\uFFFC";
/**
 * The leftmost run of exactly `delim` in `s` that can close: not escaped, not part of a longer run of the same
 * character, and (but for code) not just after a space.
 */
export declare function findInlineCloser(s: string, delim: string): number;
/**
 * The rightmost run of exactly `delim` in `s` that can open: not escaped, not part of a longer run of the same
 * character, and (but for code) not just before a space.
 */
export declare function findInlineOpener(s: string, delim: string): number;
/** The marks of Markdown's inline delimiters, by the editor's names. */
export type InlineMarkName = 'strong' | 'emphasis' | 'inlineCode' | 'strike_through';
/**
 * A delimited run the typed character closes: the opening delimiter at `open` (an offset into the line), the text
 * marked from `from` to `to`; the closing delimiter is what lies from `to` to the end of the line, plus the character
 * typed.
 */
export type InlinePlan = {
    delim: string;
    marks: InlineMarkName[];
    open: number;
    from: number;
    to: number;
};
/**
 * What typing `char` (`*`, `~` or a backtick) at the end of `line` closes, if anything: `*斜*`, `**粗**`, `***both***`,
 * `~~删~~` (two tildes, as the articles are read) and `` `code` ``. Nothing after a backslash, nothing whose text starts
 * or ends with a space (code may), nothing round an inline node.
 */
export declare function planInlineMarkdown(line: string, char: string): InlinePlan | null;
/** Whether the caret is in a web address being typed: no dashes, ellipses or pairs made there. */
export declare function inAddress(line: string): boolean;
/** Whether the line is a pipe table's row (its separator `|---|` typed by hand): no dashes made there. */
export declare function inPipeRow(line: string): boolean;
/**
 * A second `-` typed after `line`: a dash (`—`) takes the two, unless the first is part of a longer run (`---`, kept
 * for the divider), of `<!--`, escaped, or glued to a Latin letter or digit before it (`C--H`, `1--2`, `x--y`: kept as
 * typed, chemistry's and code's way of writing). Where the first `-` is (an offset), or -1.
 */
export declare function planDash(line: string): number;
/** A third `.` typed after `line`: an ellipsis takes the three (not a longer run, not escaped). Where the first is, or -1. */
export declare function planEllipsis(line: string): number;
/**
 * A letter typed right after a dash just made: `--gfn` (a command's option, as xtb and CREST take them) was meant,
 * so the dash goes back to `--`.
 */
export declare const OPTION_LETTER: RegExp;
/** The brackets and quotes typed in prose that pair, with what closes each; straight quotes become curly ones. */
export declare const PAIRS: Readonly<Record<string, string>>;
/** What a straight quote puts in as its opener. */
export declare const CURLY_OPEN: Readonly<Record<string, string>>;
/** Whether typing `typed` steps over the closer `close` (a straight quote over a curly one too). */
export declare function closesPair(close: string, typed: string): boolean;
/** Whether the caret, after `line`, is inside an HTML tag being typed (`<a href="`) or a comment: quotes stay straight there. */
export declare function inOpenHtmlTag(line: string): boolean;
/**
 * What typing `char` at a caret with `line` before it and `after` after it (on the same line) puts in: an opener and
 * its closer, or null for the character as typed. Nothing pairs after a backslash or in a web address; quotes not
 * after or before a letter or digit (`don't`, `他说"`), nor inside an HTML tag; brackets not before a letter or digit
 * (typing `(` in front of a word means to wrap it by hand).
 */
export declare function planPair(line: string, after: string, char: string): {
    open: string;
    close: string;
} | null;
/** What wraps selected text when `char` is typed over it (any opener does, its quotes curly), or null. */
export declare function planWrap(line: string, char: string): {
    open: string;
    close: string;
} | null;
/**
 * 中英文之间加空格 as one types (设置 › 编辑, off unless asked): whether a space goes between `before` and `typed`, a
 * Latin letter or digit meeting a Chinese character either way round.
 */
export declare function wantsAutoSpace(before: string | undefined, typed: string | undefined): boolean;
