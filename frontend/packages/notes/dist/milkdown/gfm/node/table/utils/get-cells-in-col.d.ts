import type { Selection } from '@milkdown/prose/state';
import type { CellPos } from './types.js';
export declare function getCellsInCol(columnIndexes: number | number[], selection: Selection): CellPos[] | undefined;
