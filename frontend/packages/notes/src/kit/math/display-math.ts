// 来自 RetainNote（MIT）：packages/editor-kit/math/display-math.ts @ 6f88550e
import type { Ctx, MilkdownPlugin } from '@milkdown/ctx';
import { SchemaReady, nodeViewCtx, prosePluginsCtx } from '@milkdown/core';
import type { Node as ProseMirrorNode } from '@milkdown/prose/model';
import { NodeSelection, Plugin, TextSelection } from '@milkdown/prose/state';
import type { EditorView, NodeView, NodeViewConstructor } from '@milkdown/prose/view';
import { $prose } from '@milkdown/utils';

import { caretPastPasted } from '../blocks/caret-past-pasted.js';
import { DisplayMathView, formulaViews, openBlocks } from './display-math-view.js';
import { equationNumbers } from './equation-numbers.js';
import { isFormulaBlock } from './formula-block.js';

const ARROWS: Record<string, { side: -1 | 1; dir: 'up' | 'down' | 'left' | 'right' }> = {
	ArrowUp: { side: -1, dir: 'up' },
	ArrowLeft: { side: -1, dir: 'left' },
	ArrowDown: { side: 1, dir: 'down' },
	ArrowRight: { side: 1, dir: 'right' },
};

/**
 * Where the formula next to the caret (at the edge of its line) or to the
 * block selected is, if one is there. The arrow key selects it whole: left to
 * ProseMirror, it would put the caret in its source, and open it.
 */
function formulaBeside(view: EditorView, side: -1 | 1, dir: 'up' | 'down' | 'left' | 'right'): number | null {
	const { selection, doc } = view.state;
	let edge: number;
	if (selection instanceof NodeSelection && selection.node.isBlock) edge = side < 0 ? selection.from : selection.to;
	else if (selection instanceof TextSelection && selection.empty && selection.$from.depth > 0 && view.endOfTextblock(dir)) {
		edge = side < 0 ? selection.$from.before() : selection.$from.after();
	} else return null;
	const $edge = doc.resolve(edge);
	const node = side < 0 ? $edge.nodeBefore : $edge.nodeAfter;
	if (!node || !isFormulaBlock(node)) return null;
	return side < 0 ? edge - node.nodeSize : edge;
}

/** A node's view, as Milkdown lists them (`nodeViewCtx`). */
type ViewEntry = [id: string, view: NodeViewConstructor];

const displayMathPlugin: MilkdownPlugin = (ctx: Ctx) => async () => {
	await ctx.wait(SchemaReady);
	let fallback: ((node: ProseMirrorNode, view: EditorView, getPos: () => number | undefined) => NodeView | null | undefined) | undefined;
	ctx.update(nodeViewCtx, (views): ViewEntry[] => {
		const existing = views.filter(([id]) => id === 'code_block');
		fallback = existing[existing.length - 1]?.[1] as typeof fallback;
		return [
			...views.filter(([id]) => id !== 'code_block'),
			[
				'code_block',
				// None for a block of code that is not a formula, without a view before this one: ProseMirror draws it itself.
				((node, view, getPos, decorations) => {
					if (!isFormulaBlock(node)) return fallback?.(node, view, getPos as () => number | undefined);
					return new DisplayMathView(node, view, getPos as () => number | undefined, decorations);
				}) as NodeViewConstructor,
			],
		];
	});
	/** The formula selected whole, if one is. */
	const selectedFormula = (view: EditorView) => {
		const { selection } = view.state;
		if (!(selection instanceof NodeSelection) || !isFormulaBlock(selection.node)) return null;
		return formulaViews.get(view.nodeDOM(selection.from) as Node) ?? null;
	};
	const plugin = new Plugin({
		props: {
			handleKeyDown(view, event) {
				const arrow = ARROWS[event.key];
				if (arrow) {
					if (event.shiftKey || event.altKey || event.metaKey || event.ctrlKey) return false;
					const at = formulaBeside(view, arrow.side, arrow.dir);
					if (at == null) return false;
					view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, at)).scrollIntoView());
					return true;
				}
				if (event.key !== 'Enter' || event.shiftKey || event.altKey || event.metaKey || event.ctrlKey || event.isComposing) return false;
				const formula = selectedFormula(view);
				if (!formula) return false;
				formula.edit();
				return true;
			},
			handleTextInput(view, _from, _to, text) {
				const formula = selectedFormula(view);
				if (!formula) return false;
				formula.edit(text);
				return true;
			},
		},
		view() {
			return {
				update(view) {
					const selection = view.state.selection;
					for (const block of openBlocks) {
						if (!block.holds(selection)) block.deselectNode();
					}
				},
			};
		},
	});
	ctx.update(prosePluginsCtx, (plugins) => [plugin, ...plugins]);
	return () => {
		ctx.update(prosePluginsCtx, (plugins) => plugins.filter((item) => item !== plugin));
		ctx.update(nodeViewCtx, (views): ViewEntry[] => {
			const rest = views.filter(([id]) => id !== 'code_block');
			return fallback ? [...rest, ['code_block', fallback as NodeViewConstructor]] : rest;
		});
	};
};

/** A formula block pasted: the caret after it, its editor not opened. */
const caretPastPastedFormula = $prose(() => caretPastPasted(isFormulaBlock));

export const displayMathPlugins = [equationNumbers, displayMathPlugin, caretPastPastedFormula];
