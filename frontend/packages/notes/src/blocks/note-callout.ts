/** 编辑器里的提示块（写法见 ../markdown/note-callouts.ts，自己写的，不是 RetainNote 那份）。 */
import type { MilkdownPlugin } from '@milkdown/ctx';
import { InputRule } from '@milkdown/prose/inputrules';
import { $inputRule, $nodeSchema, $remark } from '@milkdown/utils';

import { registerContainer } from '../kit/blocks/containers.js';
import { CALLOUT_KINDS, calloutLabel, remarkNoteCallouts } from '../markdown/note-callouts.js';

const calloutSchema = $nodeSchema('note_callout', () => ({
	content: 'block+',
	group: 'block',
	defining: true,
	attrs: { kind: { default: 'NOTE', validate: 'string' }, title: { default: '', validate: 'string' } },
	parseDOM: [{ tag: 'div.note-callout', getAttrs: (dom) => ({ kind: (dom as HTMLElement).dataset.kind ?? 'NOTE', title: (dom as HTMLElement).dataset.title ?? '' }) }],
	toDOM: (node) => {
		const { kind, title } = node.attrs as { kind: string; title: string };
		return ['div', { class: 'note-callout', 'data-kind': kind, 'data-title': title, 'data-label': calloutLabel(kind, title) }, 0];
	},
	parseMarkdown: {
		match: (node) => node.type === 'noteCallout',
		runner: (state, node, type) => {
			state.openNode(type, { kind: node.kind as string, title: node.title as string });
			state.next(node.children?.length ? node.children : [{ type: 'paragraph', children: [] }]);
			state.closeNode();
		},
	},
	toMarkdown: {
		match: (node) => node.type.name === 'note_callout',
		runner: (state, node) => {
			state.openNode('noteCallout', undefined, { kind: node.attrs.kind, title: node.attrs.title });
			state.next(node.content);
			state.closeNode();
		},
	},
}));

/** 在引用的第一行打 `[!NOTE] `：这条引用变成提示块。 */
const calloutRule = $inputRule(
	(ctx) =>
		new InputRule(new RegExp(`^\\[!(${CALLOUT_KINDS})\\]\\s$`, 'iu'), (state, match, start, end) => {
			const $start = state.doc.resolve(start);
			const quote = $start.depth > 1 ? $start.node(-1) : null;
			if (quote?.type.name !== 'blockquote' || $start.index(-1) !== 0) return null;
			return state.tr.delete(start, end).setNodeMarkup($start.before(-1), calloutSchema.type(ctx), { kind: match[1]!.toUpperCase(), title: '' });
		}),
);

registerContainer({ name: 'note_callout', holds: 'stack', liftsAtStart: true, keepsEmptyLines: true });

export const calloutPlugins: MilkdownPlugin[] = [
	$remark('note-callouts', () => remarkNoteCallouts as unknown as ReturnType<Parameters<typeof $remark>[1]>),
	calloutSchema,
	calloutRule,
].flat();
