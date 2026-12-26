/**
 * The source of a display formula, edited under its drawing (RetainNote floats it over the page; here it is part of
 * the block, 不用浮窗). The node view owns the document; this only owns the textarea, an optional line under the
 * drawing (what is wrong) and the finish/remove keys.
 */
export type SourcePopupOptions = {
    label: string;
    placeholder: string;
    value: string;
    rows: number;
    /** Extra class for per-block styling, e.g. `is-molecule`. */
    variant?: string;
    /** The block the popup belongs to: it is put in it, under what it shows. */
    owner: HTMLElement;
    maxInputHeight: () => number;
    preview?: (host: HTMLElement, value: string) => void;
    /** The source is LaTeX: complete commands, pair braces, Tab to the next `{}`. */
    latex?: boolean;
    onInput: (value: string) => void;
    /** Escape or Mod-Enter. */
    onFinish: () => void;
    /** Backspace in an empty input. */
    onRemove: () => void;
    /** An arrow key at the source's edge (↑ on its first line, ← at its start; ↓, → at its end): out, before (-1) or after (1) the block. */
    onExit?: (side: -1 | 1) => void;
    /** Tab where there is no next `{}` to go to (with `latex`). */
    onTabOut?: () => void;
    /** A key before the popup's own (Esc, Backspace, the arrows), after the LaTeX help's: whether it was taken. */
    onKey?: (event: KeyboardEvent) => boolean;
};
export declare class SourcePopup {
    readonly root: HTMLElement;
    readonly input: HTMLTextAreaElement;
    private readonly preview;
    private readonly options;
    private readonly completion;
    /** An edit of its own is being typed in: not something to complete. */
    private applying;
    constructor(options: SourcePopupOptions);
    get value(): string;
    focus(): void;
    /** Follow a document change made elsewhere, such as undo. */
    setValue(value: string): void;
    contains(target: Node): boolean;
    destroy(): void;
    private renderPreview;
    private fitInput;
    private onInput;
    /** Offers the commands that complete the one at the caret, under the field. */
    private offerCompletion;
    private onCaretMoved;
    private onBlur;
    /** Types an edit in, as typing would: it can be undone. */
    private apply;
    private complete;
    /** The keys of LaTeX typing help. Whether this one was taken. */
    private latexKey;
    private onKeyDown;
}
