// 来自 RetainNote（MIT）：packages/editor-kit/math/inline/view.ts @ 6f88550e
import type { Ctx, MilkdownPlugin } from '@milkdown/ctx';
import { SchemaReady, nodeViewCtx } from '@milkdown/core';
import type { Node as ProseMirrorNode } from '@milkdown/prose/model';
import type { Decoration, EditorView, NodeView, NodeViewConstructor } from '@milkdown/prose/view';

import { renderMathHtml } from '../../../math/render.js';
import { equationLabels, referencesKey } from '../equation-numbers.js';
import { applyExpand } from './edits.js';

/** An inline formula drawn in the text (`math_inline`); a click opens its source. */

class InlineMathView implements NodeView {
	readonly dom: HTMLElement;
	private node: ProseMirrorNode;
	private readonly view: EditorView;
	private readonly getPos: () => number | undefined;
	/** What the references it shows stand for. */
	private references: string;
	private drawn: string | null = null;

	constructor(node: ProseMirrorNode, view: EditorView, getPos: () => number | undefined, decorations: readonly Decoration[]) {
		this.node = node;
		this.view = view;
		this.getPos = getPos;
		this.references = referencesKey(decorations);
		this.dom = document.createElement('span');
		this.dom.className = 'note-inline-math';
		this.dom.contentEditable = 'false';
		this.dom.addEventListener('mousedown', this.onMouseDown);
		this.dom.addEventListener('dragstart', this.onDragStart);
		this.renderFormula();
	}

	update(node: ProseMirrorNode, decorations: readonly Decoration[]): boolean {
		if (node.type !== this.node.type) return false;
		this.node = node;
		this.references = referencesKey(decorations);
		this.renderFormula();
		return true;
	}

	ignoreMutation(): boolean {
		return true;
	}

	stopEvent(event: Event): boolean {
		return event.type === 'dragstart';
	}

	destroy(): void {
		this.dom.removeEventListener('mousedown', this.onMouseDown);
		this.dom.removeEventListener('dragstart', this.onDragStart);
	}

	private onDragStart = (event: DragEvent): void => {
		event.preventDefault();
	};

	private onMouseDown = (event: MouseEvent): void => {
		if (event.button !== 0 || event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) return;
		event.preventDefault();
		event.stopPropagation();
		const pos = this.getPos();
		if (pos === undefined) return;
		applyExpand(this.view, pos, 'end');
	};

	private renderFormula(): void {
		const value = String(this.node.attrs.value ?? '');
		const key = `${value}\n${this.references}`;
		if (key === this.drawn) return;
		this.drawn = key;
		if (!value) {
			const placeholder = document.createElement('span');
			placeholder.className = 'note-inline-math-placeholder';
			placeholder.textContent = '公式';
			this.dom.replaceChildren(placeholder);
			this.dom.classList.remove('is-error');
			this.dom.removeAttribute('title');
			return;
		}
		const result = renderMathHtml(value, false, equationLabels(this.view.state));
		// Without MathML (renderMathHtml): in a contenteditable line the caret went into it and drew through the formula.
		this.dom.innerHTML = result.html;
		this.dom.classList.toggle('is-error', Boolean(result.error));
		if (result.error) this.dom.title = result.error;
		else this.dom.removeAttribute('title');
	}
}

export const inlineMathViewPlugin: MilkdownPlugin = (ctx: Ctx) => async () => {
	await ctx.wait(SchemaReady);
	ctx.update(nodeViewCtx, (views): Array<[id: string, view: NodeViewConstructor]> => [
		...views.filter(([id]) => id !== 'math_inline'),
		['math_inline', ((node, view, getPos, decorations) => new InlineMathView(node, view, getPos, decorations)) as NodeViewConstructor],
	]);
	return () => {
		ctx.update(nodeViewCtx, (views) => views.filter(([id]) => id !== 'math_inline'));
	};
};
