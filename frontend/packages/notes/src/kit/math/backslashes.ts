// 来自 RetainNote（MIT）：packages/editor-kit/math/backslashes.ts @ 6f88550e
/** How many backslashes are just before `index` in `text`: an odd count escapes the character there (`\$`, `\{`). */
export function backslashesBefore(text: string, index: number): number {
	let count = 0;
	for (let at = index - 1; at >= 0 && text[at] === '\\'; at -= 1) count += 1;
	return count;
}
