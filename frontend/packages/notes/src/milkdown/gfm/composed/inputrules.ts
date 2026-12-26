// 来自 RetainNote 用的 Milkdown fork（MIT，Copyright (c) 2020-present Mirone）：packages/plugins/preset-gfm/src/composed/inputrules.ts @ e4ecfb6c
import type { MilkdownPlugin } from '@milkdown/ctx'

import { strikethroughInputRule } from '../mark/index.js'
import { insertTableInputRule, wrapInTaskListInputRule } from '../node/index.js'

/// @internal
export const inputRules: MilkdownPlugin[] = [
  insertTableInputRule,
  wrapInTaskListInputRule,
]

export const markInputRules: MilkdownPlugin[] = [strikethroughInputRule]
