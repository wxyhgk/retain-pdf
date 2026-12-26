// 来自 RetainNote（MIT）：packages/document/test/retainnote-document.test.ts @ 6f88550e
import assert from 'node:assert/strict';
import test from 'node:test';

import { mergeMarkdownBody } from '../../../packages/notes/dist/markdown/merge.js';
import { parseMarkdownBodyBlocks } from '../../../packages/notes/dist/markdown/blocks.js';
import { withoutTrailingEmptyLines } from '../../../packages/notes/dist/markdown/empty-lines.js';

const losslessCases = [
	{
		name: 'CRLF frontmatter, unknown YAML and mixed Markdown',
		source: [
			'---\r\n',
			'title: "保持: 原样"\r\n',
			'x-unknown: &anchor [1, 2, 3]\r\n',
			'copy: *anchor\r\n',
			'---\r\n',
			'# 标题\r\n',
			'\r\n',
			'<chem-card data-x="1 > 0">\r\n',
			'  raw html\r\n',
			'</chem-card>\r\n',
			'\r\n',
			':::future-directive {odd="syntax"}\r\n',
			'content\r\n',
			':::\r\n',
		].join(''),
	},
	{
		name: 'unknown fences and whitespace',
		source: 'Before\n\n```future-lang key=value\n<not markdown>\n```\n\nAfter\n\n',
	},
	{
		name: 'BOM and YAML document-end marker',
		source: '\uFEFF---\ntitle: test\ncustom:\n  nested: yes\n...\nBody without final newline',
	},
	{
		name: 'whitespace-only document',
		source: '\r\n  \n\t',
	},
];

for (const fixture of losslessCases) {
	test(`round-trips ${fixture.name}`, () => {
		// 这里没有 frontmatter（笔记不带）：整份都是正文，拆开再接上一个字节不差。
		assert.equal(parseMarkdownBodyBlocks(fixture.source).map((block) => block.raw).join(''), fixture.source);
	});
}

test('restores original bytes when Crepe only normalizes Markdown formatting', () => {
	const original = [
		'\r\nIntro paragraph.\r\n\r\n',
		'- one\r\n- two\r\n\r\n',
		'~~~cube title=orbital\r\n@file ./assets/orbital.cube\r\n~~~\r\n\r\n',
		'$$\r\nE = mc^2\r\n$$\r\n',
	].join('');
	const normalized = [
		'Intro paragraph.\n\n',
		'* one\n* two\n\n',
		'```cube title=orbital\n@file ./assets/orbital.cube\n```\n\n',
		'$$\nE = mc^2\n$$\n',
	].join('');

	const result = mergeMarkdownBody(original, normalized);
	assert.equal(result.body, original);
	assert.equal(result.changedBlocks, 0);
	assert.equal(result.retainedBlocks, 4);
});

test('accepts edited blocks while retaining untouched scientific blocks', () => {
	const original = [
		'Original introduction.\r\n\r\n',
		'```smiles keep=exact\r\nCCO\r\n```\r\n\r\n',
		'$$\r\n\\ce{2 H2 + O2 -> 2 H2O}\r\n$$\r\n',
	].join('');
	const edited = [
		'Updated introduction.\n\n',
		'```smiles keep=exact\nCCO\n```\n\n',
		'$$\n\\ce{2 H2 + O2 -> 2 H2O}\n$$\n',
	].join('');

	const result = mergeMarkdownBody(original, edited);
	// The edited paragraph, followed by the original's blank line, in its line endings.
	assert.match(result.body, /^Updated introduction\.\r\n\r\n/u);
	assert.match(result.body, /```smiles keep=exact\r\nCCO\r\n```\r\n\r\n/u);
	assert.match(result.body, /\$\$\r\n\\ce\{2 H2 \+ O2 -> 2 H2O\}\r\n\$\$\r\n$/u);
	assert.equal(result.changedBlocks, 1);
	assert.equal(result.retainedBlocks, 2);
});

test('a block added after the last one is a block of its own', () => {
	assert.equal(mergeMarkdownBody('开头。\n\n结尾。\n', '开头。\n\n结尾。\n\n新段落\n').body, '开头。\n\n结尾。\n\n新段落\n');
	assert.equal(mergeMarkdownBody('开头。\n\n结尾。', '开头。\n\n结尾。\n\n![图](./img/a.png)\n').body, '开头。\n\n结尾。\n\n![图](./img/a.png)\n');
	assert.equal(mergeMarkdownBody('开头。\r\n\r\n结尾。\r\n', '开头。\n\n结尾。\n\n新段落\n').body, '开头。\r\n\r\n结尾。\r\n\r\n新段落\n');
	// Neighbours keep what was between them, even when it is a single newline.
	assert.equal(mergeMarkdownBody('# 标题\n正文\n\n旧\n', '# 标题\n\n正文\n\n新\n').body, '# 标题\n正文\n\n新\n');
});

test('tables and bare links the editor writes its own way are kept as written', () => {
	const original = '| 方法 | 能量 |\n| :--- | ---: |\n| HF | −10.40 |\n\n见 https://example.com 。\n\n旧\n';
	const edited = '| 方法 |     能量 |\n| :- | -----: |\n| HF | −10.40 |\n\n见 <https://example.com> 。\n\n新\n';
	const result = mergeMarkdownBody(original, edited);
	assert.equal(result.body, original.replace('旧', '新'));
	assert.equal(result.changedBlocks, 1);
});

test('one tilde is text, as the blog reads it, so a formula written with them is kept', () => {
	// Escaped or not, `H~2~O` means the same; `~~` is still strikethrough.
	assert.equal(mergeMarkdownBody('H~2~O 约 ~300 K\n\n旧\n', 'H\\~2\\~O 约 \\~300 K\n\n新\n').body, 'H~2~O 约 ~300 K\n\n新\n');
	assert.equal(mergeMarkdownBody('~~删掉~~\n', '删掉\n').changedBlocks, 1);
});

test('an edited list keeps its bullet, so it does not run into the list after it', () => {
	const original = '- [ ] 待办\n- [x] 完成\n\n* 另一个列表\n';
	// The editor writes its own bullet, and another one for the list right after.
	const edited = '* [ ] 待办\n* [x] 完成了\n\n- 另一个列表\n';
	assert.equal(mergeMarkdownBody(original, edited).body, '- [ ] 待办\n- [x] 完成了\n\n* 另一个列表\n');
});

test('editing the first or last block keeps the blank lines around the body', () => {
	// Between the frontmatter and the body, and after the last block.
	assert.equal(mergeMarkdownBody('\n第一段\n\n第二段\n\n', '第一段改了\n\n第二段\n').body, '\n第一段改了\n\n第二段\n\n');
	assert.equal(mergeMarkdownBody('\n第一段\n\n第二段\n\n', '第一段\n\n第二段改了\n').body, '\n第一段\n\n第二段改了\n\n');
});

test('a last block put where blocks from the middle were does not leave a blank line at the end', () => {
	// Columns (several blocks of HTML and Markdown) made back into the paragraph they held.
	const original = '前\n\n<div class="columns">\n<div>\n\n甲\n\n</div>\n<div>\n\n</div>\n</div>\n';
	assert.equal(mergeMarkdownBody(original, '前\n\n甲乙\n').body, '前\n\n甲乙\n');
});

test('an edited block keeps the blank lines after it', () => {
	assert.equal(mergeMarkdownBody('一\n\n\n## 二\n', '一改了\n\n## 二\n').body, '一改了\n\n\n## 二\n');
});

test('kept blocks that would read differently next to a change are written the editor’s way', () => {
	// The paragraph between two lists goes: kept as they were, they would be one list.
	const result = mergeMarkdownBody('* 一\n\n中间\n\n* 二\n\n结尾\n', '* 一\n\n- 二\n\n结尾\n');
	assert.equal(result.body, '* 一\n\n- 二\n\n结尾\n');
	assert.equal(result.retainedBlocks, 1);
});

test('empty lines the editor leaves at the end are not written; those between blocks are', () => {
	assert.equal(withoutTrailingEmptyLines('正文。\n\n<br />\n'), '正文。\n');
	assert.equal(withoutTrailingEmptyLines('正文。\n\n<br />\n\n<br>\n\n'), '正文。\n');
	assert.equal(withoutTrailingEmptyLines('一\n\n<br />\n\n二\n'), '一\n\n<br />\n\n二\n');
	assert.equal(withoutTrailingEmptyLines('正文。\n'), '正文。\n');
	assert.equal(withoutTrailingEmptyLines('<br />\n'), '');
});
