// 来自 RetainNote 用的 Milkdown fork（MIT，Copyright (c) 2020-present Mirone）：packages/plugins/preset-commonmark/src/composed/plugins.ts @ e4ecfb6c
import type { MilkdownPlugin } from '@milkdown/ctx'

import {
  fencedBlockSyncPlugin,
  hardbreakClearMarkPlugin,
  hardbreakFilterNodes,
  hardbreakFilterPlugin,
  inlineNodesCursorPlugin,
  remarkAddOrderInListPlugin,
  remarkHtmlTransformer,
  remarkInlineLinkPlugin,
  remarkLineBreak,
  remarkMarker,
  remarkMinimalEscape,
  remarkPreserveEmptyLinePlugin,
  remarkPreserveSyntax,
  syncHeadingIdPlugin,
  syncListOrderPlugin,
} from '../plugin/index.js'

/// @internal
export const plugins: MilkdownPlugin[] = [
  hardbreakClearMarkPlugin,
  hardbreakFilterNodes,
  hardbreakFilterPlugin,

  inlineNodesCursorPlugin,

  remarkAddOrderInListPlugin,
  remarkInlineLinkPlugin,
  remarkLineBreak,
  remarkHtmlTransformer,
  remarkMarker,
  remarkPreserveEmptyLinePlugin,
  remarkPreserveSyntax,
  remarkMinimalEscape,

  syncHeadingIdPlugin,
  syncListOrderPlugin,
  fencedBlockSyncPlugin,
].flat()
