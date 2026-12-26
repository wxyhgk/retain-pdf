// 来自 RetainNote（MIT）：packages/editor-kit/blocks/containers.ts @ 6f88550e
/**
 * The blocks that hold other blocks, beyond Markdown's own (a quote, a list): a callout, a toggle, columns and each
 * column. Each registers itself here when its module is loaded (callout-block.ts, toggle-block.ts, columns-block.ts),
 * as a plugin's block may too; the selecting by dragging (block-range-drag.ts), the keys at the edges of blocks
 * (block-edges.ts) and the block menu's 转换成 (block-actions.ts) ask this rather than know their names.
 */
export type ContainerBlock = {
	/** The node's name in the schema. */
	name: string;
	/**
	 * How it holds its blocks. `stack`: one after another (a callout, a toggle, a column), which a drag inside it
	 * selects on their own. `side-by-side`: blocks that hold blocks, across the page (columns): what is under the
	 * pointer in it is the one across from it; itself it is a layout, not text being written (⌫ after it selects
	 * nothing of it, the caret goes into it rather than it being selected whole).
	 */
	holds: 'stack' | 'side-by-side';
	/** As a quote: ⌫ at the start of its first line takes that line out in front of it, not into the line above. */
	liftsAtStart?: boolean;
	/** As a quote: ↩ on an empty line in its middle is a new line there, not the block split in two. */
	keepsEmptyLines?: boolean;
	/**
	 * In the block menu's 转换成, under `label`: blocks turned into it are wrapped in a new one (with `attrs`) as they
	 * are; turned from it into another kind, what it held. In the order the containers are registered, after
	 * Markdown's own kinds.
	 */
	wraps?: { label: string; attrs: Record<string, unknown> };
};

const containers = new Map<string, ContainerBlock>();

/** Registers a block that holds blocks (again under the same name: the later one, in the first one's place). */
export function registerContainer(block: ContainerBlock): void {
	containers.set(block.name, block);
}

/** The container registered under `name`, if any. */
export function containerBlock(name: string): ContainerBlock | undefined {
	return containers.get(name);
}
