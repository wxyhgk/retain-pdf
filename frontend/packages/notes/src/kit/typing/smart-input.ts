// 来自 RetainNote（MIT）：packages/editor-kit/typing/smart-input.ts @ 6f88550e
// 没搬：`==高亮==` 那一支（来自 Ramet，AGPL-3.0）。
// Behaviour after ArcMD (https://github.com/Ciao1019/ArcMD), internal/editor/livecompile.go and autopair.go, MIT License.

/**
 * What typing one character does to the words before it, as plans on plain text (no editor): `**粗**` and the other
 * marks taken as soon as their closing delimiter is typed, `--` a dash, `...` an ellipsis, and which brackets and
 * quotes pair. `line` is the text of the line up to the caret (an inline node in it written as `\uFFFC`), without the
 * character being typed.
 */

/** An inline node (a formula, a picture, an HTML tag) in a line's text: a mark never takes one in. */
export const INLINE_NODE = '\uFFFC';

const space = (char: string | undefined) => char !== undefined && /\s/u.test(char);

/**
 * The leftmost run of exactly `delim` in `s` that can close: not escaped, not part of a longer run of the same
 * character, and (but for code) not just after a space.
 */
export function findInlineCloser(s: string, delim: string): number {
	const char = delim[0]!;
	const size = delim.length;
	for (let at = 1; at + size <= s.length; at += 1) {
		if (s.slice(at, at + size) !== delim) continue;
		if (s[at - 1] === char || s[at - 1] === '\\') continue;
		if (at + size < s.length && s[at + size] === char) continue;
		if (char !== '`' && space(s[at - 1])) continue;
		return at;
	}
	return -1;
}

/**
 * The rightmost run of exactly `delim` in `s` that can open: not escaped, not part of a longer run of the same
 * character, and (but for code) not just before a space.
 */
export function findInlineOpener(s: string, delim: string): number {
	const char = delim[0]!;
	const size = delim.length;
	for (let at = s.length - size; at >= 0; at -= 1) {
		if (s.slice(at, at + size) !== delim) continue;
		if (at > 0 && s[at - 1] === char) continue;
		if (at + size < s.length && s[at + size] === char) continue;
		if (at > 0 && s[at - 1] === '\\') continue;
		if (char !== '`' && at + size < s.length && space(s[at + size])) continue;
		return at;
	}
	return -1;
}

/** The marks of Markdown's inline delimiters, by the editor's names. */
export type InlineMarkName = 'strong' | 'emphasis' | 'inlineCode' | 'strike_through';

/**
 * A delimited run the typed character closes: the opening delimiter at `open` (an offset into the line), the text
 * marked from `from` to `to`; the closing delimiter is what lies from `to` to the end of the line, plus the character
 * typed.
 */
export type InlinePlan = { delim: string; marks: InlineMarkName[]; open: number; from: number; to: number };

/**
 * What typing `char` (`*`, `~` or a backtick) at the end of `line` closes, if anything: `*斜*`, `**粗**`, `***both***`,
 * `~~删~~` (two tildes, as the articles are read) and `` `code` ``. Nothing after a backslash, nothing whose text starts
 * or ends with a space (code may), nothing round an inline node.
 */
export function planInlineMarkdown(line: string, char: string): InlinePlan | null {
	if (line.endsWith('\\')) return null;
	let delim = '';
	let marks: InlineMarkName[] = [];
	let open = -1;
	let already = 0;
	if (char === '`') {
		if (line.endsWith('`')) return null;
		open = findInlineOpener(line, '`');
		if (open >= 0) [delim, marks] = ['`', ['inlineCode']];
	} else if (char === '*') {
		if (line.endsWith('**') && !line.endsWith('***')) {
			open = findInlineOpener(line.slice(0, -2), '***');
			[delim, marks, already] = ['***', ['strong', 'emphasis'], 2];
		} else if (line.endsWith('*') && !line.endsWith('**')) {
			open = findInlineOpener(line.slice(0, -1), '**');
			[delim, marks, already] = ['**', ['strong'], 1];
		} else if (!line.endsWith('*')) {
			open = findInlineOpener(line, '*');
			[delim, marks] = ['*', ['emphasis']];
		}
	} else if (char === '~') {
		if (line.endsWith('~') && !line.endsWith('~~')) {
			open = findInlineOpener(line.slice(0, -1), '~~');
			[delim, marks, already] = ['~~', ['strike_through'], 1];
		}
	}
	if (open < 0 || !delim) return null;
	// The closing delimiter's first half escaped (`\\*` then `*`).
	if (already && line[line.length - already - 1] === '\\') return null;
	const from = open + delim.length;
	const to = line.length - already;
	if (to <= from) return null;
	const inner = line.slice(from, to);
	if (inner.includes(INLINE_NODE)) return null;
	if (delim === '`') {
		if (inner.includes('`')) return null;
	} else if (space(inner[0]) || space(inner[inner.length - 1])) return null;
	return { delim, marks, open, from, to };
}

/** The last word of the line (after its last space or opening bracket or quote). */
function lastToken(line: string): string {
	const cut = Math.max(...[' ', '\t', '(', '[', '“', '‘', '"', "'"].map((char) => line.lastIndexOf(char)));
	return line.slice(cut + 1);
}

/** Whether the caret is in a web address being typed: no dashes, ellipses or pairs made there. */
export function inAddress(line: string): boolean {
	return lastToken(line).includes('://');
}

/** Whether the line is a pipe table's row (its separator `|---|` typed by hand): no dashes made there. */
export function inPipeRow(line: string): boolean {
	return line.trimStart().startsWith('|');
}

const ASCII_WORD = /[A-Za-z0-9]/u;

/**
 * A second `-` typed after `line`: a dash (`—`) takes the two, unless the first is part of a longer run (`---`, kept
 * for the divider), of `<!--`, escaped, or glued to a Latin letter or digit before it (`C--H`, `1--2`, `x--y`: kept as
 * typed, chemistry's and code's way of writing). Where the first `-` is (an offset), or -1.
 */
export function planDash(line: string): number {
	if (!line.endsWith('-') || line.endsWith('--') || line.endsWith('<!-')) return -1;
	const before = line[line.length - 2];
	if (before === '\\' || (before !== undefined && ASCII_WORD.test(before))) return -1;
	if (inAddress(line) || inPipeRow(line)) return -1;
	return line.length - 1;
}

/** A third `.` typed after `line`: an ellipsis takes the three (not a longer run, not escaped). Where the first is, or -1. */
export function planEllipsis(line: string): number {
	if (!line.endsWith('..') || line.endsWith('...')) return -1;
	if (line[line.length - 3] === '\\' || inAddress(line)) return -1;
	return line.length - 2;
}

/**
 * A letter typed right after a dash just made: `--gfn` (a command's option, as xtb and CREST take them) was meant,
 * so the dash goes back to `--`.
 */
export const OPTION_LETTER = /^[A-Za-z]$/u;

/** The brackets and quotes typed in prose that pair, with what closes each; straight quotes become curly ones. */
export const PAIRS: Readonly<Record<string, string>> = {
	'(': ')',
	'[': ']',
	'{': '}',
	'"': '”',
	"'": '’',
	'「': '」',
	'『': '』',
	'（': '）',
	'【': '】',
	'《': '》',
	'“': '”',
	'‘': '’',
};

/** What a straight quote puts in as its opener. */
export const CURLY_OPEN: Readonly<Record<string, string>> = { '"': '“', "'": '‘' };

/** Whether typing `typed` steps over the closer `close` (a straight quote over a curly one too). */
export function closesPair(close: string, typed: string): boolean {
	return close === typed || (close === '”' && typed === '"') || (close === '’' && typed === "'");
}

const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

/** Whether the caret, after `line`, is inside an HTML tag being typed (`<a href="`) or a comment: quotes stay straight there. */
export function inOpenHtmlTag(line: string): boolean {
	const comment = line.lastIndexOf('<!--');
	if (comment >= 0 && !line.slice(comment + 4).includes('-->')) return true;
	const lt = line.lastIndexOf('<');
	if (lt < 0 || line.slice(lt + 1).includes('>') || lt + 1 >= line.length) return false;
	return /[A-Za-z]/u.test(line[lt + 1]!);
}

/**
 * What typing `char` at a caret with `line` before it and `after` after it (on the same line) puts in: an opener and
 * its closer, or null for the character as typed. Nothing pairs after a backslash or in a web address; quotes not
 * after or before a letter or digit (`don't`, `他说"`), nor inside an HTML tag; brackets not before a letter or digit
 * (typing `(` in front of a word means to wrap it by hand).
 */
export function planPair(line: string, after: string, char: string): { open: string; close: string } | null {
	const close = PAIRS[char];
	if (!close) return null;
	const prev = line[line.length - 1];
	const next = after[0];
	if (prev === '\\' || inAddress(line)) return null;
	const quote = char === '"' || char === "'";
	if (quote && ((prev !== undefined && LETTER_OR_DIGIT.test(prev)) || inOpenHtmlTag(line))) return null;
	if (next !== undefined && LETTER_OR_DIGIT.test(next)) return null;
	return { open: CURLY_OPEN[char] ?? char, close };
}

/** What wraps selected text when `char` is typed over it (any opener does, its quotes curly), or null. */
export function planWrap(line: string, char: string): { open: string; close: string } | null {
	const close = PAIRS[char];
	if (!close || line.endsWith('\\')) return null;
	return { open: CURLY_OPEN[char] ?? char, close };
}

const HAN = /\p{Script=Han}/u;

/**
 * 中英文之间加空格 as one types (设置 › 编辑, off unless asked): whether a space goes between `before` and `typed`, a
 * Latin letter or digit meeting a Chinese character either way round.
 */
export function wantsAutoSpace(before: string | undefined, typed: string | undefined): boolean {
	if (!before || !typed) return false;
	return (HAN.test(before) && ASCII_WORD.test(typed)) || (ASCII_WORD.test(before) && HAN.test(typed));
}
