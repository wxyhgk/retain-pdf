// 来自 RetainNote（MIT）：packages/editor-kit/text-paste.ts @ 6f88550e
import type { Node as ProseMirrorNode } from '@milkdown/prose/model';
import { Slice, type Fragment } from '@milkdown/prose/model';
import { TextSelection, type Transaction } from '@milkdown/prose/state';
import type { EditorView } from '@milkdown/prose/view';

import { placePasted } from './clipboard/fit.js';

/**
 * Text pasted that is more than text, for the editor (smart-paste.ts): columns
 * between tabs (from a terminal, a sheet that gave no HTML) as a table; Markdown a chat app put on the clipboard as
 * bare HTML (its marks as text: `## 结论`, `- 一`) as Markdown.
 */

/** Markdown read into a document (Milkdown's parser). */
export type Parse = (markdown: string) => ProseMirrorNode | string | null | undefined;

/** Plain text that is columns: two lines or more, each with as many cells between tabs, two or more. */
export function pastedTable(text: string): string[][] | null {
	const lines = text.replace(/\r\n?/gu, '\n').replace(/\n+$/u, '').split('\n');
	if (lines.length < 2) return null;
	const rows = lines.map((line) => line.split('\t'));
	const width = rows[0]!.length;
	if (width < 2 || rows.some((row) => row.length !== width)) return null;
	return rows;
}

/** The rows as a Markdown table, the first its header. */
export function tableMarkdown(rows: string[][]): string {
	const line = (cells: string[]) => `| ${cells.map((cell) => cell.trim().replaceAll('|', '\\|')).join(' | ')} |`;
	return [line(rows[0]!), line(rows[0]!.map(() => '---')), ...rows.slice(1).map(line)].join('\n');
}

/**
 * Blocks pasted where the caret is: on an empty line, in its place (SiYuan's), not after it, the empty line left
 * above them (written `<br />`); else as the clipboard's own handling puts them.
 */
export function blocksInPlace(view: EditorView, content: Fragment): Transaction {
	const { selection } = view.state;
	const { $from } = selection;
	if (selection.empty && $from.parent.type.name === 'paragraph' && $from.parent.content.size === 0) {
		const tr = view.state.tr.replaceWith($from.before(), $from.after(), content);
		// Where what came in begins (-1: the start of the range replaced maps to the end of what replaced it, else, and
		// the caret went past it, into the paragraph after); the caret at its end.
		const end = tr.mapping.map($from.before(), -1) + content.size;
		// Ending in a block drawn whole (a molecule): the caret on a line after it, not on it (the next paste would take
		// its place), the line there made if there is none.
		const last = content.lastChild;
		if (last?.isAtom) {
			const paragraph = view.state.schema.nodes.paragraph;
			if (!tr.doc.resolve(end).nodeAfter?.isTextblock && paragraph) tr.insert(end, paragraph.create());
			return tr.setSelection(TextSelection.create(tr.doc, end + 1));
		}
		return tr.setSelection(TextSelection.near(tr.doc.resolve(end), -1));
	}
	return view.state.tr.replaceSelection(new Slice(content, 0, 0));
}

/** What marks Markdown in plain text: a heading, a list, a quote, a fence, a table row, bold, a formula. */
export const MARKDOWN = /^(?:#{1,6}\s|[-*+]\s|\d+[.)]\s|>\s|```|\|.*\|\s*$)|\*\*[^*\n]+\*\*|\$[^$\n]+\$/mu;
/** HTML that says what its text is (headings, lists, emphasis, links, …), not just lines of it. */
const SHAPED_HTML = /<(?:h[1-6]|ul|ol|li|table|pre|code|strong|b|em|i|a|blockquote|img|math)[\s>]/iu;

/**
 * Whether the clipboard's HTML is Markdown as text: unshaped HTML (lines in
 * `<p>`s, `<div>`s, `<br>`s, maybe a `<span>` of style) round text that has
 * Markdown's marks. Pasted as the HTML, the marks would be text.
 */
export function markdownAsHtml(html: string, text: string): boolean {
	return Boolean(html) && Boolean(text.trim()) && !SHAPED_HTML.test(html) && MARKDOWN.test(text);
}

export function pasteMarkdown(parse: Parse, view: EditorView, text: string): boolean {
	const doc = parse(text);
	if (!doc || typeof doc === 'string' || !doc.childCount) return false;
	// One line of text joins the line it is pasted into.
	const inline = doc.childCount === 1 && doc.firstChild?.type.name === 'paragraph';
	// In a table's cell or a heading: fitted there (clipboard/fit.ts).
	if (placePasted(view, new Slice(doc.content, inline ? 1 : 0, inline ? 1 : 0))) return true;
	view.dispatch((inline ? view.state.tr.replaceSelection(new Slice(doc.content, 1, 1)) : blocksInPlace(view, doc.content)).scrollIntoView());
	return true;
}
