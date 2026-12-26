// 来自 RetainNote 用的 Milkdown fork（MIT，Copyright (c) 2020-present Mirone）：packages/plugins/preset-gfm/src/composed/keymap.ts @ e4ecfb6c
import type { MilkdownPlugin } from '@milkdown/ctx'

import { strikethroughKeymap } from '../mark/index.js'
import { tableKeymap } from '../node/index.js'

/// @internal
export const keymap: MilkdownPlugin[] = [
  strikethroughKeymap,
  tableKeymap,
].flat()
