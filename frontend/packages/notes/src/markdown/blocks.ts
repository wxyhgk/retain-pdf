// 来自 RetainNote（MIT）：packages/document/parse.ts @ 6f88550e
import { parseArticle } from './syntax.js';

/** One block of a body as it was written: its bytes and where they are. (原在 packages/document/types.ts。) */
export type MarkdownBlockSlice = {
	readonly kind: string;
	readonly raw: string;
	readonly start: number;
	readonly end: number;
};

type PositionedNode = {
	type?: unknown;
	position?: {
		start?: { offset?: number };
		end?: { offset?: number };
	};
};

function fallbackBlock(bodyRaw: string, bodyStart: number): MarkdownBlockSlice[] {
	if (bodyRaw.length === 0) return [];
	return [{
		kind: /^\s*$/u.test(bodyRaw) ? 'whitespace' : 'unknown',
		start: bodyStart,
		end: bodyStart + bodyRaw.length,
		raw: bodyRaw,
	}];
}

function sliceBody(bodyRaw: string, bodyStart: number): MarkdownBlockSlice[] {
	if (bodyRaw.length === 0) return [];

	let root: { children?: PositionedNode[] };
	try {
		// Run the parser's transforms too: a display formula on its own lines is a block of its own.
		root = parseArticle(bodyRaw) as { children?: PositionedNode[] };
	} catch {
		return fallbackBlock(bodyRaw, bodyStart);
	}

	const nodes = (root.children ?? []).filter((node) => (
		typeof node.position?.start?.offset === 'number'
		&& typeof node.position?.end?.offset === 'number'
	));
	if (nodes.length === 0) return fallbackBlock(bodyRaw, bodyStart);

	return nodes.map((node, index) => {
		const start = index === 0 ? 0 : node.position!.start!.offset!;
		const next = nodes[index + 1];
		const end = next ? next.position!.start!.offset! : bodyRaw.length;

		return {
			kind: typeof node.type === 'string' ? node.type : 'unknown',
			start: bodyStart + start,
			end: bodyStart + end,
			raw: bodyRaw.slice(start, end),
		};
	});
}

/** The body last cut whole, and its blocks: a long body is cut once for all who ask (the merge, the file panel). */
let lastCut: { body: string; blocks: readonly MarkdownBlockSlice[] } | null = null;

/** Parses a body without treating a leading thematic break as frontmatter. */
export function parseMarkdownBodyBlocks(body: string): MarkdownBlockSlice[] {
	if (lastCut?.body !== body) lastCut = { body, blocks: sliceBody(body, 0) };
	return [...lastCut.blocks];
}

/** The first index in `blocks` whose block ends past `offset` (or at it, with `orAt`). */
function blockAt(blocks: readonly MarkdownBlockSlice[], offset: number, orAt: boolean): number {
	let low = 0;
	let high = blocks.length - 1;
	while (low < high) {
		const middle = (low + high) >> 1;
		if (orAt ? blocks[middle]!.end >= offset : blocks[middle]!.end > offset) high = middle;
		else low = middle + 1;
	}
	return low;
}

/**
 * A body's blocks, from those of the body before an edit to it: only from
 * the block before the change to the block after it is cut again; the rest
 * are the ones before, moved by what the edit added or took away. The block
 * after the change has to come out as it was, or the change reaches further
 * (a fence opened, say) and the whole is cut again. As parseMarkdownBodyBlocks.
 */
export function reparseBodyBlocks(before: { body: string; blocks: readonly MarkdownBlockSlice[] }, body: string): MarkdownBlockSlice[] {
	const old = before.body;
	const blocks = before.blocks;
	if (old === body) return [...blocks];
	if (lastCut?.body === body) return [...lastCut.blocks];
	if (!blocks.length || !body.length) return parseMarkdownBodyBlocks(body);
	let head = 0;
	const shorter = Math.min(old.length, body.length);
	while (head < shorter && old.charCodeAt(head) === body.charCodeAt(head)) head += 1;
	let tail = 0;
	while (tail < shorter - head && old.charCodeAt(old.length - 1 - tail) === body.charCodeAt(body.length - 1 - tail)) tail += 1;
	const moved = body.length - old.length;
	const from = Math.max(0, blockAt(blocks, head, false) - 1);
	const until = Math.min(blocks.length - 1, blockAt(blocks, old.length - tail, true) + 1);
	const start = blocks[from]!.start;
	const lastBlock = blocks[until]!;
	const end = lastBlock.end + moved;
	const cut = sliceBody(body.slice(start, end), start);
	if (until < blocks.length - 1) {
		const last = cut.at(-1);
		if (!last || last.start !== lastBlock.start + moved || last.raw !== lastBlock.raw || last.kind !== lastBlock.kind) return parseMarkdownBodyBlocks(body);
	}
	const after = blocks.slice(until + 1).map((block) => ({ ...block, start: block.start + moved, end: block.end + moved }));
	return [...blocks.slice(0, from), ...cut, ...after];
}
