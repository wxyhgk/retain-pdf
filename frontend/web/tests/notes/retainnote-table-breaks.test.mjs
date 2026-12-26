// 来自 RetainNote（MIT）：packages/markdown/test/table-breaks.test.ts @ 6f88550e
import assert from 'node:assert/strict';
import test from 'node:test';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkStringify from 'remark-stringify';
import { unified } from 'unified';

import remarkTableBreaks from '../../../packages/notes/dist/markdown/remark-table-breaks.js';
import { parseArticle } from '../../../packages/notes/dist/markdown/syntax.js';



test('a <br> in a table’s cell is a line break; elsewhere HTML stays HTML', () => {
	const tree = parseArticle('| a | b |\n| --- | --- |\n| x | 第一行<br>第二行<br/>第三行 |\n\n段落<br>里\n')    ;
	const cell = tree.children[0].children[1].children[1];
	assert.deepEqual(cell.children.map((node) => node.type), ['text', 'break', 'text', 'break', 'text']);
	assert.deepEqual(tree.children[1].children.map((node) => node.type), ['text', 'html', 'text']);
});

test('a line break in a cell is written <br> (the table kept one line a row); in a paragraph as before', () => {
	const writer = unified().use(remarkParse).use(remarkGfm).use(remarkTableBreaks).use(remarkStringify);
	const source = '| a | b          |\n| - | ---------- |\n| x | 第一行<br>第二行 |\n\n段落\\\n下一行\n';
	assert.equal(String(writer.processSync(source)), source);
	const cell = { type: 'tableCell', children: [{ type: 'paragraph', children: [{ type: 'text', value: '一' }, { type: 'break' }, { type: 'text', value: '二' }] }] };
	const written = writer.stringify({ type: 'root', children: [{ type: 'table', align: [null], children: [{ type: 'tableRow', children: [{ type: 'tableCell', children: [{ type: 'text', value: 'h' }] }] }, { type: 'tableRow', children: [cell] }] }] }  );
	assert.match(written, /\| 一<br>二 \|/u);
});

test('a line ended by two spaces, as the editor marks it, is written so, not with a backslash', () => {
	const writer = unified().use(remarkParse).use(remarkGfm).use(remarkTableBreaks).use(remarkStringify);
	const written = writer.stringify({ type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', value: '第一行' }, { type: 'break', style: 'spaces' }, { type: 'text', value: '第二行' }] }] }  );
	assert.equal(written, '第一行  \n第二行\n');
});
