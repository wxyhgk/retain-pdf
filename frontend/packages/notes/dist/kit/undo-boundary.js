// 来自 RetainNote（MIT）：packages/editor-kit/undo-boundary.ts @ 6f88550e
import { closeHistory } from '@milkdown/prose/history';
/**
 * `tr` is a step of its own to undo, not joined to what was typed just before it: ProseMirror's history told so
 * (closeHistory), and, on a page of 实时协同, Yjs's undo manager (y-prosemirror's yUndoPlugin, found by its key's
 * name: this package does not load Yjs) stops gathering, so that what `tr` does is undone on its own. Call it before
 * `tr` is dispatched (Yjs gathers as the shared document changes, which is as the view takes `tr`).
 */
export function undoBoundary(state, tr) {
    closeHistory(tr);
    const shared = state.plugins.find((plugin) => plugin.spec.key?.key?.startsWith('y-undo$'));
    shared?.getState(state)?.undoManager?.stopCapturing();
    return tr;
}
