// 来自 RetainNote（MIT）：packages/editor-kit/blocks/table-breaks.ts @ 6f88550e
import { keymap } from '@milkdown/prose/keymap';
import type { EditorState, Transaction } from '@milkdown/prose/state';
import { $prose } from '@milkdown/utils';

/** Whether the caret (or what is selected, in one paragraph) is in a table's cell. */
function inCell(state: EditorState): boolean {
	const { $from, $to } = state.selection;
	if (!$from.sameParent($to) || $from.parent.type.name !== 'paragraph') return false;
	for (let depth = $from.depth; depth > 0; depth -= 1) {
		const name = $from.node(depth).type.name;
		if (name === 'table_cell' || name === 'table_header') return true;
	}
	return false;
}

/**
 * ↩ and ⇧↩ in a table's cell: another line in the cell (a line break, written `<br>`), as Notion's table has it —
 * not out of the table (⌘↩ does that, Tab goes to the next cell). Milkdown's own ⇧↩ turns two breaks in a row into
 * a paragraph, which a cell cannot hold: here a break is a break.
 */
function lineInCell(state: EditorState, dispatch?: (tr: Transaction) => void): boolean {
	if (!inCell(state)) return false;
	const hardbreak = state.schema.nodes.hardbreak;
	if (!hardbreak) return false;
	dispatch?.(state.tr.replaceSelectionWith(hardbreak.create()).scrollIntoView());
	return true;
}

export const tableCellBreaks = $prose(() => keymap({ Enter: lineInCell, 'Shift-Enter': lineInCell }));
