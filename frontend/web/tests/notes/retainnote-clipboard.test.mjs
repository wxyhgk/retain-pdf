// 来自 RetainNote（MIT）：packages/editor-kit/test/clipboard.test.ts @ 6f88550e
import assert from 'node:assert/strict';
import test from 'node:test';

import { Fragment, Schema, Slice } from 'prosemirror-model';

import { blocksAsLine, closeWholeEnds } from '../../../packages/notes/dist/kit/clipboard/fit.js';

// The rules a paste is fitted by (clipboard/fit.ts).

const schema = new Schema({
	nodes: {
		doc: { content: 'block+' },
		text: { group: 'inline' },
		paragraph: { content: 'inline*', group: 'block' },
		heading: { content: 'inline*', group: 'block', attrs: { level: { default: 1 } } },
		code_block: { content: 'text*', group: 'block', code: true, marks: '', attrs: { language: { default: '' }, fence: { default: '```' } } },
		hardbreak: { group: 'inline', inline: true },
		math_inline: { group: 'inline', inline: true, atom: true, attrs: { value: { default: '' } } },
		columns: { content: 'column+', group: 'block' },
		column: { content: 'block+', isolating: true },
	},
	marks: { inlineCode: {} },
});
const { doc, paragraph: p, heading, code_block: code, columns, column } = schema.nodes   ;
const words = (text) => schema.text(text);

test('in a line: a paragraph its words, code as code, a formula block a formula, one under another', () => {
	const line = blocksAsLine(
		Fragment.from([
			code.create({ language: 'smiles' }, words('CCO')),
			code.create({ language: 'LaTeX', fence: '$$' }, words('E=mc^2')),
			p.create(null, words('第一段')),
			heading.create(null, words('标题')),
		]),
		schema,
	);
	const parts  = [];
	line.forEach((node) => parts.push(node.type.name === 'text' ? `${node.text}${node.marks.length ? '`' : ''}` : node.type.name === 'math_inline' ? `$${node.attrs.value}$` : `<${node.type.name}>`));
	assert.deepEqual(parts, ['CCO`', '<hardbreak>', '$E=mc^2$', '<hardbreak>', '第一段', '<hardbreak>', '标题']);
});

test('only paragraphs run into the line they are pasted into: code or a heading at an end is closed there', () => {
	const open = new Slice(Fragment.from([code.create(null, words('print(1)')), p.create(null, words('说明')), heading.create(null, words('尾'))]), 1, 1);
	const closed = closeWholeEnds(open);
	assert.equal(closed.openStart, 0);
	assert.equal(closed.openEnd, 0);
	// Paragraphs at both ends: open as they came.
	const text = new Slice(Fragment.from([p.create(null, words('甲')), p.create(null, words('乙'))]), 1, 1);
	assert.equal(closeWholeEnds(text), text);
	// One block alone (words from inside a heading): left open.
	const alone = new Slice(Fragment.from(heading.create(null, words('标题'))), 1, 1);
	assert.equal(closeWholeEnds(alone), alone);
});
