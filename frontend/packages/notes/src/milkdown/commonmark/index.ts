// 来自 RetainNote 用的 Milkdown fork（MIT，Copyright (c) 2020-present Mirone）：packages/plugins/preset-commonmark/src/index.ts @ e4ecfb6c
import type { MilkdownPlugin } from '@milkdown/ctx'

import {
  commands,
  inputRules,
  keymap,
  markInputRules,
  plugins,
  schema,
} from './composed/index.js'

export * from './node/index.js'
export * from './mark/index.js'
export * from './plugin/index.js'
export * from './composed/index.js'
export * from './commands/index.js'

/// The commonmark preset, includes all the plugins.
export const commonmark: MilkdownPlugin[] = [
  schema,
  inputRules,
  markInputRules,
  commands,
  keymap,
  plugins,
].flat()
