// 来自 RetainNote（MIT）：packages/markdown/test/cjk-emphasis.test.ts @ 6f88550e
import assert from 'node:assert/strict';
import test from 'node:test';
import remarkParse from 'remark-parse';
import remarkStringify from 'remark-stringify';
import { unified } from 'unified';

import remarkCjkEmphasis from '../../../packages/notes/dist/markdown/remark-cjk-emphasis.js';
import { parseArticle } from '../../../packages/notes/dist/markdown/syntax.js';

test('bold next to Chinese punctuation is bold, and is written back as it was', () => {
	const tree = parseArticle('**公制单位（毫米 mm）**微观镜头，“**重点**”和**加粗（注）**后面\n')           ;
	assert.deepEqual(tree.children[0].children.map((node) => node.type), ['strong', 'text', 'strong', 'text', 'strong', 'text']);
	const writer = unified().use(remarkParse).use(remarkCjkEmphasis).use(remarkStringify);
	const source = '**公制单位（毫米 mm）**微观镜头\n\n## 标题**加粗（注）**后\n';
	assert.equal(String(writer.processSync(source)), source);
});

test('a paragraph or heading with no children (as the editor gives an empty one) is written, not a crash', () => {
	const writer = unified().use(remarkParse).use(remarkCjkEmphasis).use(remarkStringify);
	const written = writer.stringify({ type: 'root', children: [{ type: 'paragraph' }, { type: 'heading', depth: 2 }, { type: 'paragraph', children: [{ type: 'strong', children: [{ type: 'text', value: '公制（mm）' }] }, { type: 'text', value: '微观' }] }] }  );
	assert.equal(written, '\n\n##\n\n**公制（mm）**微观\n');
});
