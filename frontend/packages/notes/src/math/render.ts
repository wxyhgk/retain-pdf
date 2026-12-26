// 来自 RetainNote（MIT）：packages/math/render.ts @ 6f88550e
import katex, { type KatexOptions } from 'katex';
import 'katex/contrib/mhchem';

import { prepareFormula, type EquationLabel } from './equations.js';
import { katexOptions, lenientOptions } from './katex-options.js';

export type MathRenderResult = {
	html: string;
	error?: string;
};

function errorMessage(error: unknown): string {
	return error instanceof Error ? error.message : '无法渲染公式';
}

function escapeHtml(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#039;');
}

/**
 * For a formula being typed in the RetainNote (`marks`): the editor's own `\htmlClass{note-math-…}` marks trusted too (the
 * caret, the part it is in, the empty places), and not warned of as not standard.
 */
const markOptions: KatexOptions = {
	trust: (context) =>
		(context.command === '\\href' && Boolean(context.url?.startsWith('#'))) || (context.command === '\\htmlClass' && /^note-math-[a-z]+$/u.test(context.class ?? '')),
	strict: (code) => (code === 'htmlExtension' ? 'ignore' : 'warn'),
};

/**
 * Render trusted application output from untrusted LaTeX source.
 *
 * Parse failures are represented in the returned HTML and `error`; callers do
 * not need a try/catch. `mhchem` is registered on the same KaTeX instance.
 * `\label`s are dropped and `\eqref`s shown from `labels` (`equations.mjs`). Without its MathML:
 * the caret went into it.
 */
export function renderMathHtml(latex: string, displayMode: boolean, labels?: Map<string, EquationLabel>, { marks = false, maxSize }: { marks?: boolean; maxSize?: number } = {}): MathRenderResult {
	const source = prepareFormula(latex, labels);
	const options: KatexOptions = { ...katexOptions, ...(marks ? markOptions : {}), ...(maxSize === undefined ? {} : { maxSize }), output: 'html', displayMode };
	try {
		return {
			html: katex.renderToString(source, options),
		};
	} catch (error) {
		const message = errorMessage(error);
		try {
			return {
				html: katex.renderToString(source, { ...options, ...lenientOptions }),
				error: message,
			};
		} catch {
			return {
				html: `<span class="katex-error" title="${escapeHtml(message)}">${escapeHtml(latex)}</span>`,
				error: message,
			};
		}
	}
}
