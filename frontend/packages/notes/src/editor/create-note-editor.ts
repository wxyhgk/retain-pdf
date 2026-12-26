/**
 * 笔记编辑器：把搬来的部件装成一个（不用 Crepe，没有工具条、菜单、块柄，默认就是一片干净的字）。
 * 进出都是 Markdown；存的写法由 SourceKeeper 管：没改的地方一个字不动。
 */
import { defaultValueCtx, Editor, editorViewCtx, editorViewOptionsCtx, parserCtx, rootCtx, serializerCtx } from '@milkdown/core';
import type { Ctx } from '@milkdown/ctx';
import { EditorState, Plugin, TextSelection } from '@milkdown/prose/state';
import type { EditorView } from '@milkdown/prose/view';
import { $prose } from '@milkdown/utils';

import { calloutPlugins } from '../blocks/note-callout.js';
import { citePlugins } from '../blocks/note-cite.js';
import { noteImageSchema } from '../blocks/note-image.js';
import { blockEdgePlugin } from '../kit/blocks/block-edges.js';
import { blockKeyPlugins } from '../kit/blocks/block-key-plugins.js';
import { tableCellBreaks } from '../kit/blocks/table-breaks.js';
import { displayMathPlugins } from '../kit/math/display-math.js';
import { formulaCopyPlugins } from '../kit/math/formula-copy.js';
import { inlineMathPlugins } from '../kit/math/inline-math.js';
import { smartPastePlugins } from '../kit/smart-paste.js';
import { setArticleSyntax, syntaxPlugins, tableBreaksRemark } from '../kit/syntax.js';
import { SourceKeeper } from '../markdown/keep-source.js';
import { keepFormulasFitted } from '../math/fit-formulas.js';
import { clipboard } from '../milkdown/clipboard/index.js';
import { commonmark, hardbreakFilterNodes, syncHeadingIdPlugin } from '../milkdown/commonmark/index.js';
import { gfm, tableKeymap } from '../milkdown/gfm/index.js';
import { latex } from '../milkdown/latex/index.js';
import { blockSelection } from './block-selection.js';
import { placeholderPlugin, smallPlugins } from './small-plugins.js';

export type NoteEditorOptions = {
	host: HTMLElement;
	value: string;
	label: string;
	placeholder?: string;
	/** 每改一下给一次现在该存的正文。 */
	onChange?: (markdown: string) => void;
	/** ⌘Enter（Ctrl+Enter）。 */
	onSubmit?: () => void;
	/** Esc（正在写公式、开着补全、整块选中时先归它们）。 */
	onEscape?: () => void;
};

export type NoteEditorHandle = {
	/** 现在该存的正文：没改过就是打开时的原文。 */
	markdown(): string;
	/** 焦点放进来；`at` 是屏幕上的一点（点哪里光标落哪里），不给就在末尾。 */
	focus(at?: { x: number; y: number } | null): void;
	hasFocus(): boolean;
	/** 正在用输入法拼字。 */
	composing(): boolean;
	/** 外面换了内容（存完清空、换成别的一条）：重新打开这份，撤销记录也从头来。 */
	replace(value: string): void;
	destroy(): void;
	/** 测试里模拟打字用；页面上不用它。 */
	view: EditorView;
};

/** Esc 没人要时交给外面；ProseMirror 自己会吃掉 Esc，所以得在它里面问。 */
const escapePlugin = (onEscape: () => void) =>
	$prose(
		() =>
			new Plugin({
				props: {
					handleKeyDown: (_view, event) => {
						if (event.key !== 'Escape' || event.isComposing) return false;
						onEscape();
						return true;
					},
				},
			}),
	);

/** 不要 commonmark 里给标题编 id 的那个：笔记的标题没有要链接过来的，编出来的 id 还会和书页撞。 */
const base = commonmark.filter((plugin) => plugin !== (syncHeadingIdPlugin as unknown));

export async function createNoteEditor(options: NoteEditorOptions): Promise<NoteEditorHandle> {
	const { host, value, label, placeholder = '', onChange, onSubmit, onEscape } = options;
	/** 读完原文以后才有；在那之前的变动不是人改的。 */
	const opened: { keeper: SourceKeeper | null; last: string } = { keeper: null, last: value };
	const open = (ctx: Ctx, source: string) => {
		opened.last = source;
		opened.keeper = new SourceKeeper(source, written(ctx));
	};
	const written = (ctx: Ctx) => ctx.get(serializerCtx)(ctx.get(editorViewCtx).state.doc);
	const now = (ctx: Ctx) => opened.keeper?.keep(written(ctx)) ?? opened.last;

	const watch = $prose(
		(ctx) =>
			new Plugin({
				view: () => ({
					update(view, before) {
						if (!opened.keeper || view.state.doc.eq(before.doc)) return;
						const markdown = now(ctx);
						if (markdown === opened.last) return;
						opened.last = markdown;
						onChange?.(markdown);
					},
				}),
			}),
	);

	const editor = Editor.make()
		.config((ctx) => {
			ctx.set(rootCtx, host);
			ctx.set(defaultValueCtx, value);
			setArticleSyntax(ctx);
			ctx.update(editorViewOptionsCtx, (prev) => ({
				...prev,
				attributes: { class: 'note-prose note-editor-text', role: 'textbox', 'aria-multiline': 'true', 'aria-label': label, spellcheck: 'false' },
			}));
			// ⌘[ ⌘] 是浏览器的前进后退，不拿来在格子里走。
			ctx.update(tableKeymap.key, (prev) => ({ ...prev, NextCell: { ...prev.NextCell, shortcuts: 'Tab' }, PrevCell: { ...prev.PrevCell, shortcuts: 'Shift-Tab' }, ExitTable: { ...prev.ExitTable, shortcuts: [] } }));
			ctx.set(hardbreakFilterNodes.key, ['code_block']);
		})
		.use(base)
		.use(gfm)
		.use(latex)
		.use(clipboard)
		.use(noteImageSchema)
		.use(smallPlugins)
		.use(placeholderPlugin(placeholder))
		.use([blockSelection, blockEdgePlugin].flat())
		.use(inlineMathPlugins)
		.use(displayMathPlugins)
		.use(formulaCopyPlugins)
		.use(syntaxPlugins)
		.use(tableCellBreaks)
		.use(calloutPlugins)
		.use(citePlugins)
		.use(smartPastePlugins)
		.use(blockKeyPlugins)
		.use(tableBreaksRemark)
		.use(watch);
	if (onEscape) editor.use(escapePlugin(onEscape));
	await editor.create();

	const view: EditorView = editor.ctx.get(editorViewCtx);
	open(editor.ctx, value);

	// 挂在外框上、先问：正写着公式源码（它的 textarea 在里面）按 ⌘Enter 也是整条写完，源码早就随手写进文档了。
	const onKeyDown = (event: KeyboardEvent) => {
		if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey) || event.isComposing || !onSubmit) return;
		event.preventDefault();
		event.stopPropagation();
		onSubmit();
	};
	host.addEventListener('keydown', onKeyDown, true);
	// Esc 到编辑器为止：收公式、收补全、取消拼字都用它，漏到外面会把整张笔记关掉。
	const keepEscape = (event: KeyboardEvent) => {
		if (event.key === 'Escape') event.stopPropagation();
	};
	host.addEventListener('keydown', keepEscape);
	/** 太宽的行间公式缩到放得下（页边很窄）。 */
	const unfit = keepFormulasFitted(view.dom);

	return {
		view,
		markdown: () => now(editor.ctx),
		focus(at) {
			const { doc } = view.state;
			const found = at ? view.posAtCoords({ left: at.x, top: at.y }) : null;
			const selection = found ? TextSelection.near(doc.resolve(found.pos)) : TextSelection.atEnd(doc);
			view.dispatch(view.state.tr.setSelection(selection));
			view.focus();
		},
		hasFocus: () => host.contains(host.ownerDocument.activeElement),
		composing: () => view.composing,
		replace(next) {
			opened.keeper = null;
			const fresh = EditorState.create({ doc: editor.ctx.get(parserCtx)(next), plugins: view.state.plugins });
			// 插件没换：带上原来的那份配置，不然 ProseMirror 当成换了插件，把编辑器的外壳拆了重装，焦点就丢了。
			Object.assign(fresh, { config: (view.state as unknown as { config: unknown }).config });
			view.updateState(fresh);
			open(editor.ctx, next);
		},
		destroy() {
			host.removeEventListener('keydown', onKeyDown, true);
			host.removeEventListener('keydown', keepEscape);
			unfit();
			void editor.destroy();
		},
	};
}
