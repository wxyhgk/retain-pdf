// 来自 RetainNote（MIT）：src/retainnote/editor/block-key-plugins.ts、smart-typing.ts @ 6f88550e
// 改动：去掉 AI、⌘K 和拖块；Esc 不选块——阅读页里 Esc 是「写完」。
import type { MilkdownPlugin } from '@milkdown/ctx';
import { SchemaReady, prosePluginsCtx } from '@milkdown/core';
import { splitBlock } from '@milkdown/prose/commands';
import { InputRule, inputRules } from '@milkdown/prose/inputrules';
import { Plugin, TextSelection, type EditorState } from '@milkdown/prose/state';
import type { EditorView } from '@milkdown/prose/view';
import { $prose } from '@milkdown/utils';

import { inlineCodeSchema } from '../../milkdown/commonmark/index.js';
import { extendListItemSchemaForTask } from '../../milkdown/gfm/index.js';
import { autoPairsPlugin } from '../typing/auto-pairs.js';
import { smartBackspacePlugin, smartRulesPlugin } from '../typing/smart-typing.js';
import { typingRulePlugins } from '../typing/typing-rules.js';
import { duplicateBlocks, growIntoBlocks, linkInputRule, moveBlocks, selectBlockInHand, selectTextblock, todoInputRule, unlistAtStart, type Dispatch } from './block-keys.js';

/** ⌘ on a Mac, Ctrl elsewhere. */
const modifier = (event: KeyboardEvent) => (navigator.platform.includes('Mac') ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey);

/** Selects the block the caret is in when nothing is selected; the copy or cut then goes on with it. */
function wholeBlockIfNothing(view: EditorView): boolean {
	const { selection } = view.state;
	if (selection instanceof TextSelection && selection.empty) selectBlockInHand(view.state, (tr) => view.dispatch(tr));
	return false;
}

/**
 * Notion's keys (see block-keys.ts): ⌘⇧↑ / ⌘⇧↓ move the block, ⌘D copies it under itself, ⌘A its text and then all,
 * ⇧↑ / ⇧↓ from text into whole blocks, ⌫ at the start of a list item. Put after the editor's other plugins, so a key
 * goes to what is open first (a formula being typed).
 */
const blockKeysPlugin = $prose(
	() =>
		new Plugin({
			props: {
				handleKeyDown(view, event) {
					if (event.isComposing || event.defaultPrevented) return false;
					const run = (command: (state: EditorState, dispatch?: Dispatch) => boolean) => command(view.state, (tr) => view.dispatch(tr));
					const bare = !event.altKey && !event.metaKey && !event.ctrlKey;
					if (event.key === 'Backspace' && bare && !event.shiftKey) return run(unlistAtStart);
					// ⇧Enter in a heading: the line after it, as Enter (SiYuan's): a heading has no line breaks (one was
					// written as a setext heading, `标题\\` over `-`).
					if (event.key === 'Enter' && event.shiftKey && bare && view.state.selection.$from.parent.type.name === 'heading') return run(splitBlock);
					const up = event.key === 'ArrowUp';
					const down = event.key === 'ArrowDown';
					if (event.shiftKey && bare && (up || down)) return run((state, dispatch) => growIntoBlocks(state, up ? -1 : 1, view.endOfTextblock(up ? 'up' : 'down'), dispatch));
					if (!modifier(event) || event.altKey) return false;
					if (event.shiftKey) return up || down ? run((state, dispatch) => moveBlocks(state, up ? -1 : 1, dispatch)) : false;
					const key = event.key.toLowerCase();
					if (key === 'a') return run(selectTextblock);
					if (key === 'd') return run(duplicateBlocks);
					return false;
				},
				handleDOMEvents: {
					// ⌘C or ⌘X with nothing selected: the block being written in, as
					// SiYuan has it (shown selected), not nothing.
					copy: (view) => wholeBlockIfNothing(view),
					cut: (view) => wholeBlockIfNothing(view),
				},
			},
		}),
);

export const todoPlugin = $prose(() =>
	inputRules({
		rules: [
			new InputRule(/^\[( |x|X)?\]\s$/u, todoInputRule),
			new InputRule(/(?<!!)\[([^[\]]+)\]\(([^()\s]+)\)$/u, linkInputRule, { inCodeMark: false }),
		],
	}),
);

/**
 * A list item made in the editor is tight, as one typed by hand: a list put in it (Tab) is written without a
 * blank line before it, which would make the whole list loose and spaced out on the blog. Items read from the
 * file keep what it says. (On top of GFM's list item, the one with to-dos.)
 */
const tightListItems = extendListItemSchemaForTask.extendSchema((schema) => (ctx) => {
	const base = schema(ctx);
	return { ...base, attrs: { ...base.attrs, spread: { ...base.attrs?.spread, default: false } } };
});

/**
 * Inline code ends where it ends: what is typed or pasted right after it is plain text, as after a link (SiYuan's);
 * it went into the code, `代码后`. Inside it, it is code still.
 */
const inlineCodeEnds = inlineCodeSchema.extendSchema((schema) => (ctx) => ({ ...schema(ctx), inclusive: false }));

/** ⌫ right after a conversion or in an empty pair: first of the editor's plugins, ahead of the keys at a block's edge. */
const smartBackspace: MilkdownPlugin = (ctx) => async () => {
	await ctx.wait(SchemaReady);
	const plugin = smartBackspacePlugin();
	ctx.update(prosePluginsCtx, (plugins) => [plugin, ...plugins]);
	return () => ctx.update(prosePluginsCtx, (plugins) => plugins.filter((item) => item !== plugin));
};

/** The pairs first, then the conversions, then the block keys and the Markdown shortcuts. */
export const blockKeyPlugins: MilkdownPlugin[] = [
	smartBackspace,
	$prose(() => autoPairsPlugin({})),
	$prose(() => smartRulesPlugin({})),
	blockKeysPlugin,
	todoPlugin,
	...typingRulePlugins,
	tightListItems,
	inlineCodeEnds,
].flat();
