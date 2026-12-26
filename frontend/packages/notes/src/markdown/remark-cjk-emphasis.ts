// 来自 RetainNote（MIT）：packages/markdown/plugins/remark-cjk-emphasis.mjs @ 6f88550e
import remarkCjkFriendly from 'remark-cjk-friendly';

import { remarkData, type MdNode, type WriteInfo, type WriteState } from './mdast.js';

/**
 * `**粗体**` and `*斜体*` next to Chinese punctuation, as a writer means them: `**公制（mm）**微观` is bold, which
 * CommonMark's rule for where emphasis may end leaves as stars; and written back so, not as `**公制（mm）**&#x5FAE;观`
 * (remark-cjk-friendly, both ways).
 *
 * Its writing takes every paragraph and heading to have `children`; the editor's (Milkdown) gives an empty one none,
 * which it then could not write. Here one without is written as one with none.
 */
export default function remarkCjkEmphasis(this: unknown): void {
	(remarkCjkFriendly as (this: unknown) => void).call(this);
	const extensions = remarkData(this).toMarkdownExtensions ?? [];
	const added = extensions[extensions.length - 1];
	const root = added?.handlers?.root;
	if (!root) return;
	const paragraph = added.handlers.paragraph;
	if (paragraph) added.handlers.paragraph = withTaskBox(paragraph);
	added.handlers.root = (node: MdNode, parent: MdNode, state: WriteState, info: WriteInfo): string => {
		if (!guarded.has(state)) {
			guarded.add(state);
			let phrasing = state.containerPhrasing;
			Object.defineProperty(state, 'containerPhrasing', {
				configurable: true,
				get: () => phrasing,
				set: (given: (container: MdNode, at: unknown) => string) => {
					phrasing = (container: MdNode, at: unknown) => given(container.children ? container : { ...container, children: [] }, at);
				},
			});
		}
		return root(node, parent, state, info);
	};
}

type Write = (node: MdNode, parent: MdNode | undefined, state: WriteState, info: WriteInfo) => string;

/**
 * （这里加的，RetainNote 没有）待办前面的 `[ ]`：mdast-util-gfm-task-list-item 2.0.1 起把它写在 `paragraph` 上，会被
 * remark-cjk-friendly 的 `paragraph` 盖掉，改过的待办就丢了框。所以在盖住它的这个上面补写。
 */
const withTaskBox = (write: Write): Write => (node, parent, state, info) => {
	const first = parent?.children?.find((child) => child.type !== 'definition');
	if (parent?.type !== 'listItem' || typeof parent.checked !== 'boolean' || first !== node) return write(node, parent, state, info);
	const box = parent.checked ? '[x] ' : '[ ] ';
	const tracker = state.createTracker(info);
	tracker.move(box);
	// 框后面要有东西才算待办：空的放一个写成实体的空格。
	const words = node.children?.length ? node : { type: 'paragraph', children: [{ type: 'text', value: ' ' }] };
	return box + write(words, parent, state, { ...info, ...tracker.current() });
};

const guarded = new WeakSet<object>();
