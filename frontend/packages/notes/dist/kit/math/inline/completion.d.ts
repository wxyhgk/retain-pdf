import type { EditorView } from '@milkdown/prose/view';
/** The LaTeX help of one editor's inline formulas: the commands offered for the one being typed, and its keys. */
export type LatexCompletion = {
    /** Offers the commands for what is typed where the caret is, or hides them. */
    offer(view: EditorView): void;
    /** Keys that help type LaTeX in a formula (the menu's, Tab to the next place, Backspace in `{}`). Whether this one was taken. */
    key(view: EditorView, event: KeyboardEvent): boolean;
    /** The editor lost focus: no commands offered. */
    blur(view: EditorView): void;
    /** The menu made for the editor's view. */
    mount(view: EditorView): void;
    destroy(): void;
};
/** The inline formulas' completions of one editor (`LatexCompletionMenu`, `latex-assist.ts`). */
export declare function latexCompletion(): LatexCompletion;
