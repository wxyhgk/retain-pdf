// 来自 RetainNote（MIT）：packages/editor-kit/test/smart-typing.test.ts @ 6f88550e
import assert from 'node:assert/strict';
import test from 'node:test';

import { Schema, } from 'prosemirror-model';
import { EditorState, Plugin, TextSelection, } from 'prosemirror-state';

import { isPipeRuleCell, pipeTableEnter, splitPipeCells } from '../../../packages/notes/dist/kit/typing/pipe-table.js';
import { closesPair, findInlineCloser, findInlineOpener, inOpenHtmlTag, planDash, planEllipsis, planInlineMarkdown, planPair, planWrap, wantsAutoSpace } from '../../../packages/notes/dist/kit/typing/smart-input.js';
import { autoPairsPlugin, mapPair, pairInput } from '../../../packages/notes/dist/kit/typing/auto-pairs.js';
import { smartInput, smartRulesPlugin, undoSmartInput } from '../../../packages/notes/dist/kit/typing/smart-typing.js';

test('openers and closers: the exact run, not escaped, not part of a longer one, not on the inner side of a space', () => {
	assert.equal(findInlineOpener('a **b', '**'), 2);
	assert.equal(findInlineOpener('a ***b', '**'), -1, 'part of a longer run');
	assert.equal(findInlineOpener('a \\**b', '**'), -1, 'escaped');
	assert.equal(findInlineOpener('a ** b', '**'), -1, 'a space after it');
	assert.equal(findInlineOpener('a ` b', '`'), 2, 'code may start with a space');
	assert.equal(findInlineCloser('x**', '**'), 1);
	assert.equal(findInlineCloser('x **', '**'), -1);
	assert.equal(findInlineCloser('x\\**', '**'), -1);
});

test('the closing delimiter typed takes the run: bold, italic, both, strikethrough, code', () => {
	assert.deepEqual(planInlineMarkdown('有 **粗*', '*'), { delim: '**', marks: ['strong'], open: 2, from: 4, to: 5 });
	assert.deepEqual(planInlineMarkdown('*斜', '*'), { delim: '*', marks: ['emphasis'], open: 0, from: 1, to: 2 });
	assert.deepEqual(planInlineMarkdown('***都**', '*'), { delim: '***', marks: ['strong', 'emphasis'], open: 0, from: 3, to: 4 });
	assert.deepEqual(planInlineMarkdown('~~删~', '~'), { delim: '~~', marks: ['strike_through'], open: 0, from: 2, to: 3 });
	assert.deepEqual(planInlineMarkdown('`x = 1', '`'), { delim: '`', marks: ['inlineCode'], open: 0, from: 1, to: 6 });
	// `==` 在这里没有意思（没搬高亮）：照打的字留着。
	assert.equal(planInlineMarkdown('a == b =', '='), null);
	assert.equal(planInlineMarkdown('==', '='), null);
	assert.equal(planInlineMarkdown('x ==', '='), null);
});

test('what is not taken: escaped, a space inside the delimiters, empty, one tilde, an inline node inside', () => {
	assert.equal(planInlineMarkdown('**粗\\*', '*'), null, 'the closer escaped');
	assert.equal(planInlineMarkdown('\\**粗*', '*'), null, 'the opener escaped');
	assert.equal(planInlineMarkdown('** 粗*', '*'), null);
	assert.equal(planInlineMarkdown('**粗 *', '*'), null);
	assert.equal(planInlineMarkdown('**', '*'), null);
	assert.equal(planInlineMarkdown('~删', '~'), null, 'one tilde is no strikethrough here');
	assert.equal(planInlineMarkdown('**a\uFFFCb*', '*'), null);
	assert.equal(planInlineMarkdown('``', '`'), null);
	assert.equal(planInlineMarkdown('2 * 3 ', '*'), null);
});

test('dashes: `--` after a space, a Chinese character or the line start; kept glued to Latin (C--H), in addresses and pipe rows', () => {
	assert.equal(planDash('a -'), 2);
	assert.equal(planDash('-'), 0);
	assert.equal(planDash('中文-'), 2);
	assert.equal(planDash('中文—-'), 3, 'four dashes make ——');
	assert.equal(planDash('C-'), -1);
	assert.equal(planDash('1-'), -1);
	assert.equal(planDash('a --'), -1, 'a longer run stays');
	assert.equal(planDash('<!-'), -1);
	assert.equal(planDash('\\-'), -1);
	assert.equal(planDash('见 https://a.b/c -'.replace(' -', '/-')), -1);
	assert.equal(planDash('| --- | -'), -1);
});

test('ellipses: the third dot, not a longer run, not escaped', () => {
	assert.equal(planEllipsis('等等..'), 2);
	assert.equal(planEllipsis('...'), -1);
	assert.equal(planEllipsis('\\..'), -1);
	assert.equal(planEllipsis('.'), -1);
});

test('pairs: brackets and quotes (straight quotes curly), not after a backslash, quotes not by letters, brackets not before one', () => {
	assert.deepEqual(planPair('见', '', '('), { open: '(', close: ')' });
	assert.deepEqual(planPair('他说 ', '', '"'), { open: '“', close: '”' });
	assert.deepEqual(planPair('', '', "'"), { open: '‘', close: '’' });
	assert.deepEqual(planPair('', '', '「'), { open: '「', close: '」' });
	assert.deepEqual(planPair('', '', '（'), { open: '（', close: '）' });
	assert.deepEqual(planPair('', '', '《'), { open: '《', close: '》' });
	assert.equal(planPair('\\', '', '('), null);
	assert.equal(planPair('don', '', "'"), null);
	assert.equal(planPair('他说', '', '"'), null, 'a Han character is a letter');
	assert.equal(planPair(' ', 'abc', '"'), null);
	assert.equal(planPair(' ', 'abc', '('), null);
	assert.equal(planPair('<a href=', '', '"'), null);
	assert.equal(planPair('see https://x.org/a', '', '('), null);
	assert.equal(planPair('', '', 'x'), null);
	assert.deepEqual(planWrap('', '"'), { open: '“', close: '”' });
	assert.ok(closesPair('”', '"') && closesPair(')', ')') && !closesPair(')', ']'));
	assert.ok(inOpenHtmlTag('<span class=') && !inOpenHtmlTag('<span>') && !inOpenHtmlTag('a < b'));
});

test('pipe rows: cells trimmed, the closing pipe optional with two pipes, `\\|` in a cell, separator cells', () => {
	const cells = (line) => splitPipeCells(line)?.map(([from, to]) => line.slice(from, to)) ?? null;
	assert.deepEqual(cells('| 交互路径 | 单帧构建 (P50) |'), ['交互路径', '单帧构建 (P50)']);
	assert.deepEqual(cells('| a | b'), ['a', 'b']);
	assert.deepEqual(cells('|a|b\\|c|'), ['a', 'b\\|c']);
	assert.deepEqual(cells('| a |  |'), ['a', '']);
	assert.equal(cells('| a |'), null);
	assert.equal(cells('a | b |'), null);
	assert.ok(isPipeRuleCell('---') && isPipeRuleCell(':--:') && !isPipeRuleCell('-') && !isPipeRuleCell('a-'));
});

test('自动空格 as typed: Latin meeting Chinese either way round', () => {
	assert.ok(wantsAutoSpace('用', 'B') && wantsAutoSpace('3', '个') && !wantsAutoSpace('a', 'b') && !wantsAutoSpace('，', 'B') && !wantsAutoSpace(undefined, 'B'));
});

// The editor's own: a schema with what the conversions use.
const schema = new Schema({
	nodes: {
		doc: { content: 'block+' },
		text: { group: 'inline' },
		paragraph: { content: 'inline*', group: 'block' },
		code_block: { content: 'text*', group: 'block', code: true },
		hr: { group: 'block' },
		hardbreak: { inline: true, group: 'inline' },
		table: { content: 'table_header_row table_row+', group: 'block' },
		table_header_row: { content: 'table_header*' },
		table_row: { content: 'table_cell*' },
		table_header: { content: 'paragraph' },
		table_cell: { content: 'paragraph' },
	},
	marks: {
		strong: { attrs: { marker: { default: '*' } } },
		emphasis: { attrs: { marker: { default: '*' } } },
		inlineCode: { code: true, inclusive: false },
		strike_through: {},
		link: { attrs: { href: {} } },
	},
});

const p = (...content   ) => schema.nodes.paragraph.create(null, content.filter((piece) => piece !== '').map((piece) => (typeof piece === 'string' ? schema.text(piece) : piece)));
const doc = (...blocks ) => schema.nodes.doc.create(null, blocks);
const plugins = [autoPairsPlugin({}), smartRulesPlugin({})];

/** The state with the caret at the end of the first paragraph. */
function atEnd(document) {
	const end = document.firstChild.nodeSize - 1;
	return EditorState.create({ schema, doc: document, plugins, selection: TextSelection.create(document, end) });
}

/** `text` typed at the caret, as the plugins (or the browser) would put it in. */
function type(state , text) {
	let next = state;
	for (const char of text) {
		const { from, to } = next.selection;
		const tr = pairInput(next, from, to, char) ?? smartInput(next, from, to, char) ?? next.tr.insertText(char, from, to);
		next = next.apply(tr);
	}
	return next;
}

const backspace = (state) => {
	let next = state;
	assert.equal(undoSmartInput(state, (tr) => (next = state.apply(tr))), true);
	return next;
};

test('`**粗**` typed: bold, the caret after it, the next character plain; ⌫ gives back the stars and the caret', () => {
	const typed = type(atEnd(doc(p('有 '))), '**粗**');
	const para = typed.doc.firstChild;
	assert.equal(para.textContent, '有 粗');
	assert.ok(para.child(1).marks.some((mark) => mark.type.name === 'strong'));
	assert.equal(typed.selection.from, 1 + 3);
	assert.ok(typed.storedMarks && !typed.storedMarks.some((mark) => mark.type.name === 'strong'));
	const back = backspace(typed);
	assert.equal(back.doc.firstChild.textContent, '有 **粗**');
	assert.equal(back.doc.firstChild.childCount, 1, 'no mark left');
	assert.equal(back.selection.from, 1 + 7);
});

test('`--` a dash, ⌫ gives `--` back; a letter right after it (`--gfn`) keeps `--`; `C--H` and code untouched', () => {
	const dashed = type(atEnd(doc(p('a '))), '--');
	assert.equal(dashed.doc.firstChild.textContent, 'a —');
	assert.equal(backspace(dashed).doc.firstChild.textContent, 'a --');
	assert.equal(type(atEnd(doc(p('xtb '))), '--gfn').doc.firstChild.textContent, 'xtb --gfn');
	assert.equal(type(atEnd(doc(p('C'))), '--H').doc.firstChild.textContent, 'C--H');
	assert.equal(type(atEnd(doc(p(schema.text('x', [schema.marks.inlineCode.create()])))), '--').doc.firstChild.textContent, 'x--');
	assert.equal(type(atEnd(doc(p('等等'))), '...').doc.firstChild.textContent, '等等…');
});

test('`---` on a line of its own: a divider, a new line after it; ⌫ gives the line `---` back', () => {
	const ruled = type(atEnd(doc(p(''))), '---');
	assert.equal(ruled.doc.child(0).type.name, 'hr');
	assert.equal(ruled.doc.child(1).type.name, 'paragraph');
	const back = backspace(ruled);
	assert.equal(back.doc.childCount, 1);
	assert.equal(back.doc.firstChild.textContent, '---');
	assert.equal(back.selection.from, 4);
});

test('pairs: typed in, the closer stepped over, an empty pair kept while typing inside, dropped once the caret leaves', () => {
	let state = type(atEnd(doc(p('见'))), '(');
	assert.equal(state.doc.firstChild.textContent, '见()');
	assert.equal(state.selection.from, 3);
	state = type(state, '图');
	const pair  = { open: 2, close: 4, openText: '(', closeText: ')' };
	assert.deepEqual(mapPair(state.tr.insertText('2', 4), pair), { ...pair, close: 5 });
	assert.deepEqual(mapPair(state.tr.insertText('x', 1), pair), { ...pair, open: 3, close: 5 }, 'a change clear of it');
	assert.deepEqual(mapPair(state.tr.insertText('x', 2), pair), { ...pair, open: 3, close: 5 }, 'just before the opener');
	assert.equal(mapPair(state.tr.delete(1, 3), pair), null, 'the opener deleted');
	assert.equal(mapPair(state.tr.delete(4, 5), pair), null, 'the closer deleted');
	const quoted = type(atEnd(doc(p('他说 '))), '"');
	assert.equal(quoted.doc.firstChild.textContent, '他说 “”');
	assert.equal(type(atEnd(doc(p("don"))), "'t").doc.firstChild.textContent, "don't");
});

test('a pipe row and ↩: a table, the cells keeping their marks, the caret in the first cell of the row under it', () => {
	const bold = schema.text('路径', [schema.marks.strong.create()]);
	const state = atEnd(doc(p('| 交互', bold, ' | 单帧 \\| 构建 |')));
	const tr = pipeTableEnter(state);
	assert.ok(tr);
	const table = tr.doc.firstChild;
	assert.equal(table.type.name, 'table');
	assert.deepEqual(
		[...Array(table.firstChild.childCount).keys()].map((index) => table.firstChild.child(index).textContent),
		['交互路径', '单帧 | 构建'],
	);
	assert.ok(table.firstChild.child(0).firstChild.child(1).marks.some((mark) => mark.type.name === 'strong'));
	assert.equal(table.childCount, 2);
	assert.equal(tr.selection.$from.parent.type.name, 'paragraph');
	assert.equal(tr.selection.$from.node(-1).type.name, 'table_cell');
	assert.equal(tr.selection.$from.index(-2), 0);
	const empty = pipeTableEnter(atEnd(doc(p('|---|---|'))));
	assert.equal(empty.doc.firstChild.firstChild.textContent, '');
	assert.equal(pipeTableEnter(atEnd(doc(p('| one |')))), null);
	assert.equal(pipeTableEnter(atEnd(doc(p('a | b | c')))), null);
});

test('⌫ after another input rule\'s conversion takes it back too, with what other plugins appended to it at once', () => {
	// An input rule as ProseMirror keeps it (`# ` made a mark here), and a plugin appending to it (a list's labels).
	const rules  = new Plugin({ isInputRules: true, state: { init: () => null, apply: (tr , value ) => tr.getMeta(rules) ?? (tr.docChanged || tr.selectionSet ? null : value) } }  );
	const appender = new Plugin({
		appendTransaction: (_trs, _old, state) => (state.doc.textContent === 'H' ? state.tr.insertText('!', state.doc.content.size - 1) : null),
	});
	const document = doc(p('#'));
	let state = EditorState.create({ schema, doc: document, plugins: [...plugins, rules, appender], selection: TextSelection.create(document, 2) });
	const tr = state.tr.replaceWith(1, 2, schema.text('H'));
	tr.setMeta(rules, { transform: tr, from: 2, to: 2, text: ' ' });
	state = state.applyTransaction(tr).state;
	assert.equal(state.doc.textContent, 'H!');
	const back = backspace(state);
	assert.equal(back.doc.textContent, '# ');
	assert.equal(back.selection.from, 3);
});
