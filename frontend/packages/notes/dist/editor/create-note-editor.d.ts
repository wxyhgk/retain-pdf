import type { EditorView } from '@milkdown/prose/view';
export type NoteEditorOptions = {
    host: HTMLElement;
    value: string;
    label: string;
    placeholder?: string;
    /** 每改一下给一次现在该存的正文。 */
    onChange?: (markdown: string) => void;
    /** ⌘Enter（Ctrl+Enter）。 */
    onSubmit?: () => void;
    /** Esc（正在写公式、开着补全、整块选中时先归它们）。 */
    onEscape?: () => void;
};
export type NoteEditorHandle = {
    /** 现在该存的正文：没改过就是打开时的原文。 */
    markdown(): string;
    /** 焦点放进来；`at` 是屏幕上的一点（点哪里光标落哪里），不给就在末尾。 */
    focus(at?: {
        x: number;
        y: number;
    } | null): void;
    hasFocus(): boolean;
    /** 正在用输入法拼字。 */
    composing(): boolean;
    /** 外面换了内容（存完清空、换成别的一条）：重新打开这份，撤销记录也从头来。 */
    replace(value: string): void;
    destroy(): void;
    /** 测试里模拟打字用；页面上不用它。 */
    view: EditorView;
};
export declare function createNoteEditor(options: NoteEditorOptions): Promise<NoteEditorHandle>;
