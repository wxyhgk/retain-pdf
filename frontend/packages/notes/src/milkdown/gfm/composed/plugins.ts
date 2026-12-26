// 来自 RetainNote 用的 Milkdown fork（MIT，Copyright (c) 2020-present Mirone）：packages/plugins/preset-gfm/src/composed/plugins.ts @ e4ecfb6c
import type { MilkdownPlugin } from '@milkdown/ctx'

import {
  autoInsertSpanPlugin,
  keepTableAlignPlugin,
  remarkGFMPlugin,
  remarkPreserveTable,
  tableEditingPlugin,
} from '../plugin/index.js'

/// @internal
export const plugins: MilkdownPlugin[] = [
  keepTableAlignPlugin,
  autoInsertSpanPlugin,
  remarkGFMPlugin,
  remarkPreserveTable,
  tableEditingPlugin,
].flat()
