/**
 * 写笔记的框。编辑器按需下载：没下好（或下载失败）时是一个普通输入框，照样能写；下好了接着用已经写的字换上，
 * 正在用输入法拼字就等拼完再换。值进出都是 Markdown，每改一下给一次 `onChange`。
 */
import { type ReactElement, type Ref } from 'react';
export type NoteEditorProps = {
    value: string;
    /** 念出来的名字。 */
    label: string;
    placeholder?: string;
    className?: string;
    /** 一出来就把焦点放进来；`{ x, y }` 是屏幕上点的那一点，光标落在那里。 */
    autoFocus?: boolean | {
        x: number;
        y: number;
    };
    /** 普通输入框的行数（编辑器下好之前）。 */
    rows?: number;
    /** `focus`：点进来才换成编辑器（面板底下那一行）。 */
    load?: 'now' | 'focus';
    katexStylesheetUrl?: string | undefined;
    ref?: Ref<HTMLDivElement>;
    onChange(markdown: string): void;
    onFocus?(): void;
    /** 焦点离开整个编辑框（公式源码、补全都算在里面）。 */
    onBlur?(): void;
    /** ⌘Enter。 */
    onSubmit?(): void;
    /** Esc；正写着公式、开着补全时先归它们。 */
    onEscape?(): void;
};
export declare function NoteEditor(props: NoteEditorProps): ReactElement;
