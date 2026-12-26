/**
 * Highlight, underline, superscript, subscript and keys, written as the HTML that GitHub,
 * Typora and the blog all show (`<mark>`, `<u>`, `<sup>`, `<sub>`, `<kbd>`).
 *
 * Read, a tag and its closing tag among the words of one paragraph (`H<sub>2</sub>O`) become
 * one `inlineMark` node around what is between them, so the editor can show and edit it as
 * marked words; written, the node is the two tags around its words again. A tag left open, or
 * closed in another paragraph, or with attributes, stays HTML as it was.
 */
export declare const INLINE_MARK_TAGS: string[];
export default function remarkInlineMarks(this: unknown): void;
