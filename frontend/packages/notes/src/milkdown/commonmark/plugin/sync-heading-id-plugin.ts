// 来自 RetainNote 用的 Milkdown fork（MIT，Copyright (c) 2020-present Mirone）：packages/plugins/preset-commonmark/src/plugin/sync-heading-id-plugin.ts @ e4ecfb6c
import type { Ctx } from '@milkdown/ctx'
import type { Transaction } from '@milkdown/prose/state'
import type { EditorView } from '@milkdown/prose/view'

import { Plugin, PluginKey } from '@milkdown/prose/state'
import { $prose } from '@milkdown/utils'

import { withMeta } from '../internal/index.js'
import { headingIdGenerator, headingSchema } from '../node/heading.js'

const headingIdPluginKey = new PluginKey('MILKDOWN_HEADING_ID')

/// Gives the headings of `tr.doc` the ids the plugin below gives them, in `tr`:
/// whatever puts many headings in at once can give them their ids in its own
/// transaction, and the plugin then has none to give in one of its own after.
/// Whether any id changed.
export const syncHeadingIds = (ctx: Ctx, tr: Transaction): boolean => {
  const getId = ctx.get(headingIdGenerator.key)

  let found = false
  const idMap: Record<string, number> = {}

  const heading = headingSchema.type(ctx)
  tr.doc.descendants((node, pos) => {
    // A heading is a block: what is inside a paragraph or a heading (its text, every
    // character of a long document) is not looked through.
    if (node.isInline) return false
    if (node.type === heading) {
      if (node.textContent.trim().length === 0) return false

      const attrs = node.attrs
      let id = getId(node)
      if (idMap[id]) {
        idMap[id]! += 1
        id += `-#${idMap[id]}`
      } else {
        idMap[id] = 1
      }

      if (attrs.id !== id) {
        found = true
        tr.setMeta(headingIdPluginKey, true).setNodeMarkup(pos, undefined, {
          ...attrs,
          id,
        })
      }
      return false
    }
    return !node.isTextblock
  })

  return found
}

/// This plugin is used to sync the heading id when the heading content changes.
/// It will use the `headingIdGenerator` to generate the id.
export const syncHeadingIdPlugin = $prose((ctx) => {
  const updateId = (view: EditorView) => {
    if (view.composing) return

    const tr = view.state.tr.setMeta('addToHistory', false)
    if (syncHeadingIds(ctx, tr)) view.dispatch(tr)
  }

  return new Plugin({
    key: headingIdPluginKey,
    view: (view) => {
      updateId(view)

      return {
        update: (view, prevState) => {
          if (view.state.doc.eq(prevState.doc)) return
          updateId(view)
        },
      }
    },
  })
})

withMeta(syncHeadingIdPlugin, {
  displayName: 'Prose<syncHeadingIdPlugin>',
  group: 'Prose',
})
