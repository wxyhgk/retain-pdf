/**
 * 没写 `$` 的 LaTeX（`^{6}`、`\mathbf{Q}`、`CHCl_{3}`）：从译文、回答里摘来的话常这样。只在显示时画成公式，
 * 认的信号和阅读页的 markdown-math.ts 一样，要么有 `\命令`，要么有带花括号的上下标；`snake_case` 不算。
 */
const RUN = /[0-9A-Za-z\\{}_^()[\]|+\-=,.:;'~*/<>!\u00b0\u00b1\u00d7\u00f7\u2212\u2202\u03b1-\u03c9\u0391-\u03a9]+/gu;
const TRIGGER = /\\[A-Za-z]+|[_^]\{/u;

export type WordPiece = { text: string } | { math: string };

export function bareMathPieces(text: string): WordPiece[] {
	if (!TRIGGER.test(text)) return [{ text }];
	const pieces: WordPiece[] = [];
	let last = 0;
	for (const match of text.matchAll(RUN)) {
		if (!TRIGGER.test(match[0])) continue;
		if (match.index > last) pieces.push({ text: text.slice(last, match.index) });
		pieces.push({ math: match[0] });
		last = match.index + match[0].length;
	}
	if (last < text.length) pieces.push({ text: text.slice(last) });
	return pieces;
}
