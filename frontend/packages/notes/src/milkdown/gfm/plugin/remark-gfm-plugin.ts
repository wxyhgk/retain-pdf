// 来自 RetainNote 用的 Milkdown fork（MIT，Copyright (c) 2020-present Mirone）：packages/plugins/preset-gfm/src/plugin/remark-gfm-plugin.ts @ e4ecfb6c
import type { $Remark } from '@milkdown/utils'
import type { Options } from 'remark-gfm'

import { $remark } from '@milkdown/utils'
import remarkGFM from 'remark-gfm'

import { withMeta } from '../internal/index.js'

/// This plugin is wrapping the [remark-gfm](https://github.com/remarkjs/remark-gfm).
export const remarkGFMPlugin: $Remark<'remarkGFM', Options | null | undefined> =
  $remark('remarkGFM', () => remarkGFM)

withMeta(remarkGFMPlugin.plugin, {
  displayName: 'Remark<remarkGFMPlugin>',
  group: 'Remark',
})

withMeta(remarkGFMPlugin.options, {
  displayName: 'RemarkConfig<remarkGFMPlugin>',
  group: 'Remark',
})
