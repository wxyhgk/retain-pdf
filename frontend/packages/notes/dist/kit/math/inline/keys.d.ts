import type { EditorView } from '@milkdown/prose/view';
/** What typing and keys do to inline formulas (the plans are in `typing.ts`). */
/** Text typed into the editor: `$` closing or opening a formula, braces paired in one, text typed into an open source. Whether it was taken. */
export declare function inlineMathTextInput(view: EditorView, from: number, to: number, text: string): boolean;
/**
 * A key without modifiers: the LaTeX help's first (`latexKey`), then Esc and Enter finishing a formula or making a
 * formula block, and arrows or deleting into a formula opening its source. Whether it was taken.
 */
export declare function inlineMathKeyDown(view: EditorView, event: KeyboardEvent, latexKey: (view: EditorView, event: KeyboardEvent) => boolean): boolean;
/** ⌘⇧E (Ctrl elsewhere): an inline formula where the caret is. Listed in 设置 › 快捷键 from here. */
export declare const INLINE_FORMULA_KEY = "Mod-Shift-e";
export declare const inlineMathKeys: import("@milkdown/utils").$Prose;
