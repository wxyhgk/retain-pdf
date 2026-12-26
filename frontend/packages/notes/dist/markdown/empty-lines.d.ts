/**
 * The editor's Markdown without the empty paragraphs it ends with. The
 * editor writes an empty paragraph as `<br />` unless it is the very last
 * block, so a blank line or two left at the end (a click below the last
 * block, an Enter too many) would end the article with `<br />`; they mean
 * nothing there. Empty paragraphs between blocks are kept: a blank line
 * written on purpose.
 */
export declare function withoutTrailingEmptyLines(markdown: string): string;
