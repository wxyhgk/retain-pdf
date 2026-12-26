import type { EditorState, Transaction } from '@milkdown/prose/state';
/**
 * `tr` is a step of its own to undo, not joined to what was typed just before it: ProseMirror's history told so
 * (closeHistory), and, on a page of 实时协同, Yjs's undo manager (y-prosemirror's yUndoPlugin, found by its key's
 * name: this package does not load Yjs) stops gathering, so that what `tr` does is undone on its own. Call it before
 * `tr` is dispatched (Yjs gathers as the shared document changes, which is as the view takes `tr`).
 */
export declare function undoBoundary(state: EditorState, tr: Transaction): Transaction;
