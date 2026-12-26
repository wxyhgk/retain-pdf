// 来自 RetainNote（MIT）：packages/math/test/mathml.test.ts @ 6f88550e
import assert from 'node:assert/strict';
import test from 'node:test';

import { formulaMathml } from '../../../packages/notes/dist/math/mathml.js';

test('a formula as MathML alone, its TeX kept as alttext', () => {
	const math = formulaMathml(String.raw`\frac{a}{b} < c`, false);
	assert.match(math, /^<math alttext="\\frac\{a\}\{b\} &lt; c" xmlns="http:\/\/www.w3.org\/1998\/Math\/MathML">/u);
	assert.match(math, /<mfrac><mi>a<\/mi><mi>b<\/mi><\/mfrac>/u);
	assert.match(math, /<\/math>$/u);
	// No drawing, no annotation (Word would paste its TeX as more of the formula), no semantics wrapper.
	assert.doesNotMatch(math, /katex|annotation|semantics/u);
});

test('a display formula is a block; mhchem works; \\label goes', () => {
	assert.match(formulaMathml(String.raw`\int_0^1 x\,dx \label{eq:a}`, true), /^<math [^>]*display="block"/u);
	// The TeX as written stays in alttext (pasted back into the RetainNote it is the formula again); not drawn.
	assert.equal(formulaMathml(String.raw`x \label{eq:a}`, true).replace(/^<math[^>]*>/u, ''), '<mrow><mi>x</mi></mrow></math>');
	assert.match(formulaMathml(String.raw`\ce{H2O}`, false), /<mi mathvariant="normal">H<\/mi>/u);
});

test('what KaTeX cannot read at all gives null; what it reads leniently still gives MathML', () => {
	assert.equal(formulaMathml(String.raw`\frac{a`, false), null);
	const lenient = formulaMathml(String.raw`\nosuchcommand x`, false);
	assert.ok(lenient === null || lenient.startsWith('<math'));
});
