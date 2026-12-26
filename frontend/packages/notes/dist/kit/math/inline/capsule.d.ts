import type { Mark } from '@milkdown/prose/model';
import { type EditorState } from '@milkdown/prose/state';
import { DecorationSet, type EditorView, type MarkView } from '@milkdown/prose/view';
export type CapsuleState = 'ok' | 'typing' | 'stale' | 'error' | 'empty';
/** What KaTeX says is wrong, short enough for the bar: without its prefix and the copy of the source it ends with. */
export declare function shortError(message: string): string;
/** The open formula's decorations: its source marked as source in the bar (the dollars quiet), and its drawing in the line. */
export declare function capsuleDecorations(state: EditorState, from: number, to: number): DecorationSet;
/** A `$…$` the caret is in that is not open as a formula (one given back as text by undo): its source marked, no drawing. */
export declare function sourceDecorations(state: EditorState, from: number, to: number): DecorationSet;
/**
 * The bar: the element of the `math_pending` mark (the source of the formula being written), with the parts that
 * are not text (the hint of an empty one, what is wrong) beside its text.
 */
export declare function capsuleBarView(_mark: Mark, view: EditorView): MarkView;
/**
 * Puts the bar of the formula being written under its drawing (6px below the frame, left with it, kept inside the
 * editor), and says on it what the drawing found: empty, a mistake. Called after each update of the editor.
 */
export declare function placeCapsule(view: EditorView): void;
