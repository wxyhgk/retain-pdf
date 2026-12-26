import type { Node as ProseMirrorNode } from '@milkdown/prose/model';
import { type Fragment } from '@milkdown/prose/model';
import { type Transaction } from '@milkdown/prose/state';
import type { EditorView } from '@milkdown/prose/view';
/**
 * Text pasted that is more than text, for the editor (smart-paste.ts): columns
 * between tabs (from a terminal, a sheet that gave no HTML) as a table; Markdown a chat app put on the clipboard as
 * bare HTML (its marks as text: `## 结论`, `- 一`) as Markdown.
 */
/** Markdown read into a document (Milkdown's parser). */
export type Parse = (markdown: string) => ProseMirrorNode | string | null | undefined;
/** Plain text that is columns: two lines or more, each with as many cells between tabs, two or more. */
export declare function pastedTable(text: string): string[][] | null;
/** The rows as a Markdown table, the first its header. */
export declare function tableMarkdown(rows: string[][]): string;
/**
 * Blocks pasted where the caret is: on an empty line, in its place (SiYuan's), not after it, the empty line left
 * above them (written `<br />`); else as the clipboard's own handling puts them.
 */
export declare function blocksInPlace(view: EditorView, content: Fragment): Transaction;
/** What marks Markdown in plain text: a heading, a list, a quote, a fence, a table row, bold, a formula. */
export declare const MARKDOWN: RegExp;
/**
 * Whether the clipboard's HTML is Markdown as text: unshaped HTML (lines in
 * `<p>`s, `<div>`s, `<br>`s, maybe a `<span>` of style) round text that has
 * Markdown's marks. Pasted as the HTML, the marks would be text.
 */
export declare function markdownAsHtml(html: string, text: string): boolean;
export declare function pasteMarkdown(parse: Parse, view: EditorView, text: string): boolean;
