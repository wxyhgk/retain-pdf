// 来自 RetainNote（MIT）：packages/markdown/test/inline-marks.test.ts @ 6f88550e
import assert from 'node:assert/strict';
import test from 'node:test';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkStringify from 'remark-stringify';
import { unified } from 'unified';

import remarkInlineMarks from '../../../packages/notes/dist/markdown/remark-inline-marks.js';



const processor = () => unified().use(remarkParse).use(remarkGfm).use(remarkInlineMarks).use(remarkStringify);
const read = (source) => processor().runSync(processor().parse(source))    ;

test('a tag and its closing tag in one paragraph are one marked run; nested and mixed with bold too', () => {
	const tree = read('H<sub>2</sub>O，<mark>**重点**和 <sup>18</sup>O</mark>，按 <KBD>⌘</KBD>\n');
	const words = tree.children[0].children;
	assert.deepEqual(
		words.map((node) => node.tag ?? node.type),
		['text', 'sub', 'text', 'mark', 'text', 'kbd'],
	);
	const mark = words[3];
	assert.deepEqual(
		mark.children.map((node) => node.tag ?? node.type),
		['strong', 'text', 'sup', 'text'],
	);
});

test('a tag left open, or other HTML, stays HTML as it was', () => {
	const tree = read('只有 <sup>开头\n\n<span>别的</span> <u>下划线</u>\n');
	assert.deepEqual(tree.children[0].children.map((node) => node.type), ['text', 'html', 'text']);
	assert.deepEqual(
		tree.children[1].children.map((node) => node.tag ?? node.type),
		['html', 'text', 'html', 'text', 'u'],
	);
});

test('written back, the marks are the same tags around the same words', () => {
	const source = 'H<sub>2</sub>O，<mark>**重点**和 <sup>18</sup>O</mark>，按 <kbd>⌘</kbd> 和 <u>这里</u>\n';
	assert.equal(String(processor().processSync(source)), source);
	const written = processor().stringify({ type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', value: '10' }, { type: 'inlineMark', tag: 'sup', children: [{ type: 'text', value: '-6' }] }] }] }  );
	assert.equal(written, '10<sup>-6</sup>\n');
});


