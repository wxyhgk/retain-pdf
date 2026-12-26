/** 编辑器自己的几个小插件：占位文字、末尾留一行、待办打勾、表格最后一格 Tab 加行。都不搬 Crepe 的（那边是 Vue 组件）。 */
import type { Ctx, MilkdownPlugin } from '@milkdown/ctx';
import { commandsCtx, keymapCtx, KeymapReady, prosePluginsCtx, SchemaReady } from '@milkdown/core';
import { gapCursor } from '@milkdown/prose/gapcursor';
import { history, redo, undo } from '@milkdown/prose/history';
import { keymap } from '@milkdown/prose/keymap';
import { Plugin, type Command, type EditorState } from '@milkdown/prose/state';
import { goToNextCell, isInTable, selectedRect } from '@milkdown/prose/tables';
import { Decoration, DecorationSet, type EditorView } from '@milkdown/prose/view';
import { $prose } from '@milkdown/utils';

import { addRowAfterCommand } from '../milkdown/gfm/index.js';

/** 排在编辑器别的插件前面的插件（按键先问它）。 */
function first(make: (ctx: Ctx) => Plugin): MilkdownPlugin {
	return (ctx) => async () => {
		await ctx.wait(SchemaReady);
		const plugin = make(ctx);
		ctx.update(prosePluginsCtx, (plugins) => [plugin, ...plugins]);
		return () => ctx.update(prosePluginsCtx, (plugins) => plugins.filter((item) => item !== plugin));
	};
}

/** 整篇是空的时那一行提示。 */
export const placeholderPlugin = (text: string): MilkdownPlugin =>
	$prose(
		() =>
			new Plugin({
				props: {
					decorations: ({ doc }) => {
						const only = doc.childCount === 1 ? doc.firstChild : null;
						if (!text || only?.type.name !== 'paragraph' || only.content.size) return null;
						return DecorationSet.create(doc, [Decoration.node(0, only.nodeSize, { class: 'note-placeholder', 'data-placeholder': text })]);
					},
				},
			}),
	);

/** 最后一块不是一段字（表格、代码、公式、提示块）时，后面留一个空段好接着写；存的时候不算（empty-lines.ts）。 */
const LINES = new Set(['paragraph', 'heading']);
const lineAtEnd = $prose(
	() =>
		new Plugin({
			appendTransaction(transactions, _before, state) {
				if (!transactions.some((tr) => tr.docChanged)) return null;
				const last = state.doc.lastChild;
				const paragraph = state.schema.nodes.paragraph;
				if (!last || !paragraph || LINES.has(last.type.name) || last.type.name.endsWith('_list')) return null;
				return state.tr.insert(state.doc.content.size, paragraph.create());
			},
		}),
);

/** 点待办前面那个框：打勾、去掉勾。框是 `li` 的左边距画出来的，点在字上不算。 */
function toggleTask(view: EditorView, event: MouseEvent): boolean {
	const item = event.target instanceof HTMLElement && event.target.matches('li[data-item-type="task"]') ? event.target : null;
	if (!item || event.button !== 0) return false;
	const words = item.firstElementChild?.getBoundingClientRect();
	if (words && event.clientX >= words.left) return false;
	const $at = view.state.doc.resolve(view.posAtDOM(item, 0));
	for (let depth = $at.depth; depth > 0; depth -= 1) {
		const node = $at.node(depth);
		if (node.type.name !== 'list_item') continue;
		event.preventDefault();
		view.dispatch(view.state.tr.setNodeMarkup($at.before(depth), undefined, { ...node.attrs, checked: !node.attrs.checked }));
		return true;
	}
	return false;
}

const taskBoxes = $prose(() => new Plugin({ props: { handleDOMEvents: { mousedown: toggleTask } } }));

const inLastCell = (state: EditorState): boolean => {
	if (!isInTable(state)) return false;
	const { map, right, bottom } = selectedRect(state);
	return right === map.width && bottom === map.height;
};

/** Tab：表格最后一格里加一行接着写；列表里没得缩进了也不把焦点送出编辑器（别处的 Tab 照常走到下一个控件）。 */
const tabKeys = (ctx: Ctx) =>
	new Plugin({
		props: {
			handleKeyDown(view, event) {
				if (event.key !== 'Tab' || event.shiftKey || event.altKey || event.metaKey || event.ctrlKey || event.isComposing || !inLastCell(view.state)) return false;
				if (!ctx.get(commandsCtx).call(addRowAfterCommand.key)) return false;
				goToNextCell(1)(view.state, view.dispatch, view);
				return true;
			},
		},
	});

/** 要排在缩进、走格子这些快捷键后面问（它们没接的才到这里），所以登记进快捷键表、优先级最低。 */
const keepTab: MilkdownPlugin = (ctx) => async () => {
	await ctx.wait(KeymapReady);
	const stay: Command = (state) => {
		const { $from } = state.selection;
		for (let depth = $from.depth; depth > 0; depth -= 1) if ($from.node(depth).type.name === 'list_item') return true;
		return isInTable(state);
	};
	const remove = ['Tab', 'Shift-Tab'].map((key) => ctx.get(keymapCtx).add({ key, onRun: () => stay, priority: 0 }));
	return () => remove.forEach((drop) => drop());
};

const historyPlugins = [$prose(() => history()), $prose(() => keymap({ 'Mod-z': undo, 'Mod-y': redo, 'Shift-Mod-z': redo }))];

export const smallPlugins: MilkdownPlugin[] = [...historyPlugins, $prose(() => gapCursor()), lineAtEnd, taskBoxes, first(tabKeys), keepTab].flat();
