// 来自 RetainNote（MIT）：packages/editor-kit/test/math-capsule.test.ts @ 6f88550e
import assert from 'node:assert/strict';
import test from 'node:test';

import { Schema, } from 'prosemirror-model';
import { EditorState } from 'prosemirror-state';

import {
	displayFenceDollar,
	doubleEnterExit,
	fenceExit,
	planDisplayParagraph,
	planFormulaFromParagraph,
	singleLineDisplayMath,
} from '../../../packages/notes/dist/kit/math/display-fence.js';
import { isFormulaBlock } from '../../../packages/notes/dist/kit/math/formula-block.js';
import { dollarState, literalDollarMarkName, planDollarPair } from '../../../packages/notes/dist/kit/math/inline-math.js';

/** The capsule's rules (after ArcMD): which `$` comes with its closer, `$$` lines becoming formula blocks, leaving one. */

function editorSchema() {
	return new Schema({
		nodes: {
			doc: { content: 'block+' },
			text: { group: 'inline' },
			paragraph: { content: 'inline*', group: 'block' },
			code_block: { content: 'text*', group: 'block', marks: '', code: true, attrs: { language: { default: '' }, fence: { default: '' } } },
			list_item: { content: 'paragraph block*', group: 'listItem' },
			bullet_list: { content: 'listItem+', group: 'block' },
		},
		marks: {
			code: { toDOM: () => ['code', 0] },
			[literalDollarMarkName]: { toDOM: () => ['span', 0] },
		},
	});
}

const schema = editorSchema();
const paragraphDoc = (text) => schema.nodes.doc.create(null, schema.nodes.paragraph.create(null, text ? schema.text(text) : null));
const apply = (doc , plan        ) => EditorState.create({ doc }).tr.replaceWith(plan.from, plan.to, plan.nodes).doc;

test('what is still open before the caret: nothing, an inline formula, a $$ written in the line', () => {
	assert.equal(dollarState(''), 'none');
	assert.equal(dollarState('a $x$ b'), 'none');
	assert.equal(dollarState('a $x'), 'inline');
	assert.equal(dollarState('a $$x'), 'display');
	assert.equal(dollarState('a $$x$'), 'display');
	assert.equal(dollarState('a $$x$$ b'), 'none');
	assert.equal(dollarState('$a$ and $b'), 'inline');
});

test('a $ typed where it opens a formula comes with its closer; not after \\ or $, before a digit or $, in a formula or code', () => {
	// `前 |` → the pair goes where the caret is.
	assert.deepEqual(planDollarPair(paragraphDoc('前 '), 3, 3), { at: 3 });
	assert.deepEqual(planDollarPair(paragraphDoc(''), 1, 1), { at: 1 });
	assert.deepEqual(planDollarPair(paragraphDoc('$x$ then '), 10, 10), { at: 10 });
	// Over a selection: no pair.
	assert.equal(planDollarPair(paragraphDoc('ab'), 1, 3), null);
	// After a backslash (`\$`), or a `$`.
	assert.equal(planDollarPair(paragraphDoc('a \\'), 4, 4), null);
	assert.equal(planDollarPair(paragraphDoc('a $'), 4, 4), null);
	// Before a digit (`$5`) or a `$`.
	assert.equal(planDollarPair(paragraphDoc('a 5'), 3, 3), null);
	assert.equal(planDollarPair(paragraphDoc('a $'), 3, 3), null);
	// In a formula not closed yet, inline or `$$`.
	assert.equal(planDollarPair(paragraphDoc('a $x'), 5, 5), null);
	assert.equal(planDollarPair(paragraphDoc('a $$x^2'), 8, 8), null);
	// A literal dollar (`\$` typed) does not open one before the caret.
	const literal = schema.nodes.doc.create(null, schema.nodes.paragraph.create(null, [schema.text('$', [schema.marks[literalDollarMarkName].create()]), schema.text(' a ')]));
	assert.deepEqual(planDollarPair(literal, 5, 5), { at: 5 });
	const code = schema.nodes.doc.create(null, schema.nodes.code_block.create(null, schema.text('x')));
	assert.equal(planDollarPair(code, 2, 2), null);
	const inCode = schema.nodes.doc.create(null, schema.nodes.paragraph.create(null, schema.text('x', [schema.marks.code.create()])));
	assert.equal(planDollarPair(inCode, 2, 2), null);
});

test('a line fenced by $$ … $$ is its formula; up to three spaces before; not empty, not $$ inside, not \\ before the closer', () => {
	assert.equal(singleLineDisplayMath('$$ x $$'), 'x');
	assert.equal(singleLineDisplayMath('   $$E=mc^2$$  '), 'E=mc^2');
	assert.equal(singleLineDisplayMath('    $$x$$'), null);
	assert.equal(singleLineDisplayMath('$$  $$'), null);
	assert.equal(singleLineDisplayMath('$$$$'), null);
	assert.equal(singleLineDisplayMath('$$a$$b$$'), null);
	assert.equal(singleLineDisplayMath('$$x\\$$'), null);
	assert.equal(singleLineDisplayMath('$$x\ny$$'), null);
	assert.equal(singleLineDisplayMath('a $$x$$'), null);
});

test('a $ at the end of a $$ line: typed as it is, or the closing one that makes the line its formula', () => {
	assert.deepEqual(displayFenceDollar('$$'), { kind: 'literal' });
	assert.deepEqual(displayFenceDollar('$$ x '), { kind: 'literal' });
	assert.deepEqual(displayFenceDollar('$$ x $'), { kind: 'compile', formula: 'x' });
	assert.deepEqual(displayFenceDollar('$$\\frac{a}{b}$'), { kind: 'compile', formula: '\\frac{a}{b}' });
	// `\$` then `$` is not the closer.
	assert.deepEqual(displayFenceDollar('$$x\\$'), { kind: 'literal' });
	// Not a `$$` line.
	assert.equal(displayFenceDollar('a $$x'), null);
	assert.equal(displayFenceDollar('    $$x'), null);
	assert.equal(displayFenceDollar('$x'), null);
	assert.equal(displayFenceDollar('$$a$$ b'), null);
});

test('leaving a formula being written: double Enter at the end (its empty line goes), $$ typed at the end (it goes)', () => {
	assert.equal(doubleEnterExit('x\n', 2, 2), 'x');
	assert.equal(doubleEnterExit('a\\\\\nb\n  ', 8, 8), 'a\\\\\nb');
	assert.equal(doubleEnterExit('x', 1, 1), null);
	assert.equal(doubleEnterExit('x\n', 1, 1), null);
	assert.equal(doubleEnterExit('x\ny', 3, 3), null);
	assert.equal(fenceExit('x + y $', 7, 7), 'x + y');
	assert.equal(fenceExit('x\n$', 3, 3), 'x');
	assert.equal(fenceExit('$', 1, 1), '');
	assert.equal(fenceExit('x \\$', 4, 4), null);
	assert.equal(fenceExit('x $ y', 5, 5), null);
	assert.equal(fenceExit('x $', 2, 2), null);
});

test('a paragraph becomes a formula block, the caret at the end of its source; Enter on $$ x $$ also opens a paragraph under it', () => {
	const doc = paragraphDoc('$$ x $');
	const plan = planFormulaFromParagraph(doc, 7, 'x');
	assert.ok(plan);
	const after = apply(doc, plan);
	assert.equal(after.childCount, 1);
	assert.ok(isFormulaBlock(after.child(0)) || after.child(0).type.name === 'code_block');
	assert.equal(after.child(0).textContent, 'x');
	assert.equal(after.resolve(plan.cursor).parent.type.name, 'code_block');
	assert.equal(after.resolve(plan.cursor).parentOffset, 1);
	// In a list item, a paragraph stays first.
	const listed = schema.nodes.doc.create(null, schema.nodes.bullet_list.create(null, schema.nodes.list_item.create(null, schema.nodes.paragraph.create(null, schema.text('$$y$')))));
	const inList = planFormulaFromParagraph(listed, 7, 'y');
	assert.ok(inList);
	assert.deepEqual(inList.nodes.map((node) => node.type.name), ['paragraph', 'code_block']);

	const line = paragraphDoc('$$ x $$');
	const enter = planDisplayParagraph(line, 8);
	assert.ok(enter);
	const entered = apply(line, enter);
	assert.deepEqual(
		Array.from({ length: entered.childCount }, (_, index) => entered.child(index).type.name),
		['code_block', 'paragraph'],
	);
	assert.equal(entered.resolve(enter.cursor).parent.type.name, 'paragraph');
	assert.equal(planDisplayParagraph(line, 3), null);
	assert.equal(planDisplayParagraph(paragraphDoc('$$ $$'), 6), null);
	assert.equal(planDisplayParagraph(paragraphDoc('a $$x$$'), 8), null);
});

test('what is wrong, as the bar says it: KaTeX’s message without its prefix and its copy of the source', async () => {
	const { shortError } = await import( '../../../packages/notes/dist/kit/math/inline/capsule.js');
	assert.equal(shortError("KaTeX parse error: Expected 'EOF', got '}' at position 10: E = mc^2 }̲"), "Expected 'EOF', got '}'");
	assert.equal(shortError("KaTeX parse error: Unexpected end of input in a macro argument, expected '}' at end of input: \\frac{a"), "Unexpected end of input in a macro argument, expected '}'");
	assert.equal(shortError('Undefined control sequence: \\foo'), 'Undefined control sequence: \\foo');
});
