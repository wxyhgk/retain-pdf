// 来自 RetainNote 用的 Milkdown fork（MIT，Copyright (c) 2020-present Mirone）：packages/plugins/preset-gfm/src/node/table/utils/types.ts @ e4ecfb6c
import type { Node, ResolvedPos } from '@milkdown/prose/model'

/// @internal
export interface CellPos {
  pos: number
  start: number
  node: Node
}

/// @internal
export type CellSelectionRange = {
  $anchor: ResolvedPos
  $head: ResolvedPos
  // an array of column/row indexes
  indexes: number[]
}
