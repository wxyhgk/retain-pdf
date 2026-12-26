import type { Node as ProseMirrorNode } from '@milkdown/prose/model';
import { Selection } from '@milkdown/prose/state';
import type { Decoration, EditorView, NodeView } from '@milkdown/prose/view';
/** 正在写源码的公式。 */
export declare const openBlocks: Set<DisplayMathView>;
/** Each formula's view, by its element: ↩ or a key typed on one selected opens it. */
export declare const formulaViews: WeakMap<Node, DisplayMathView>;
export declare class DisplayMathView implements NodeView {
    readonly dom: HTMLElement;
    private node;
    private readonly view;
    private readonly getPos;
    private readonly formula;
    private popup;
    private writing;
    /** The source with its number, as drawn. */
    private numbered;
    /** What the references it shows stand for. */
    private references;
    private drawn;
    /** The last good drawing while the source is being typed. */
    private lastGood;
    constructor(node: ProseMirrorNode, view: EditorView, getPos: () => number | undefined, decorations: readonly Decoration[]);
    update(node: ProseMirrorNode, decorations: readonly Decoration[]): boolean;
    selectNode(): void;
    deselectNode(): void;
    /** Opened from the keyboard: ↩, or a key typed (put at the end of its source). */
    edit(typed?: string): void;
    setSelection(): void;
    ignoreMutation(): boolean;
    /** 源码框就长在公式下面（不是浮窗）：里面的键盘、输入、点按归它自己，不归编辑器。 */
    stopEvent(event: Event): boolean;
    destroy(): void;
    holds(selection: Selection): boolean;
    private renderFormula;
    private onMouseDown;
    private open;
    private onCaretMoved;
    private teardown;
    private writeSource;
    private finish;
    /**
     * Behaviour after ArcMD (https://github.com/Ciao1019/ArcMD), internal/document/mathinput.go `enterMath` and
     * internal/editor/livecompile.go, MIT License. The keys that leave a formula being written: Enter at the end of
     * its source when its last line is empty (that line goes), `$` typed after a `$` at its end (the closing `$$`
     * goes); and right after a paragraph became this formula, Enter at its end goes on in a new paragraph under it,
     * Backspace or Esc give the paragraph back as it was written. Whether the key was taken.
     */
    private key;
    /**
     * Out of the formula, its source now `value` (null: as it is): into a new paragraph under it (`below`), or into the
     * block after it (`next`; a new paragraph when that is not text).
     */
    private leave;
    /** Out by an arrow key at the source's edge: the caret before or after the formula. */
    private exit;
    private removeBlock;
}
