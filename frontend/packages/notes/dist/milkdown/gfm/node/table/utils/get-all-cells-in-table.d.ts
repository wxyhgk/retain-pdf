import type { Selection } from '@milkdown/prose/state';
export declare function getAllCellsInTable(selection: Selection): {
    pos: number;
    start: number;
    node: import("prosemirror-model").Node | null;
}[] | undefined;
