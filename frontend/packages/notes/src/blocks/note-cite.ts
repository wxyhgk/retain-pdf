/** 编辑器里的出处：一个小角标，按在笔记里出现的先后编号（写法见 ../markdown/note-cites.ts）。 */
import type { MilkdownPlugin } from '@milkdown/ctx';
import type { Node as ProseNode } from '@milkdown/prose/model';
import { Plugin } from '@milkdown/prose/state';
import { Decoration, DecorationSet } from '@milkdown/prose/view';
import { $nodeSchema, $prose, $remark } from '@milkdown/utils';

import { remarkNoteCites } from '../markdown/note-cites.js';

const citeSchema = $nodeSchema('note_cite', () => ({
	group: 'inline',
	inline: true,
	atom: true,
	selectable: true,
	attrs: { ref: { default: '', validate: 'string' } },
	leafText: (node) => `[[${node.attrs.ref}]]`,
	parseDOM: [{ tag: 'sup.note-cite[data-ref]', priority: 60, getAttrs: (dom) => ({ ref: (dom as HTMLElement).dataset.ref ?? '' }) }],
	toDOM: (node) => ['sup', { class: 'note-cite', 'data-ref': node.attrs.ref, title: '出处' }],
	parseMarkdown: {
		match: (node) => node.type === 'noteCite',
		runner: (state, node, type) => {
			state.addNode(type, { ref: node.ref as string });
		},
	},
	toMarkdown: {
		match: (node) => node.type.name === 'note_cite',
		runner: (state, node) => {
			state.addNode('noteCite', undefined, undefined, { ref: node.attrs.ref });
		},
	},
}));

/** 编号：同一个出处一个号，按先后。编辑器里用装饰写在 `data-n` 上（样式画出来），不进文档。 */
function numbers(doc: ProseNode): DecorationSet {
	const seen = new Map<string, number>();
	const marks: Decoration[] = [];
	doc.descendants((node, pos) => {
		if (node.type.name !== 'note_cite') return;
		const ref = String(node.attrs.ref);
		if (!seen.has(ref)) seen.set(ref, seen.size + 1);
		marks.push(Decoration.node(pos, pos + node.nodeSize, { 'data-n': String(seen.get(ref)) }));
	});
	return marks.length ? DecorationSet.create(doc, marks) : DecorationSet.empty;
}

const citeNumbers = $prose(() => {
	const plugin: Plugin<DecorationSet> = new Plugin<DecorationSet>({
		state: { init: (_config, state) => numbers(state.doc), apply: (tr, value) => (tr.docChanged ? numbers(tr.doc) : value) },
		props: { decorations: (state) => plugin.getState(state) },
	});
	return plugin;
});

export const citePlugins: MilkdownPlugin[] = [
	$remark('note-cites', () => remarkNoteCites as unknown as ReturnType<Parameters<typeof $remark>[1]>),
	citeSchema,
	citeNumbers,
].flat();
