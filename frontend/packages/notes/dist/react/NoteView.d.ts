/** 一条笔记，画出来看的：和编辑器同一套写法、同一份样式。没下好、画不出来时是原文。 */
import { type ReactElement } from 'react';
export type NoteViewProps = {
    markdown: string;
    className?: string;
    /** KaTeX 样式表的地址（宿主自己托管字体）。 */
    katexStylesheetUrl?: string | undefined;
    /** 点了出处角标。 */
    onCite?: ((ref: string) => void) | undefined;
};
export declare function NoteView({ markdown, className, katexStylesheetUrl, onCite }: NoteViewProps): ReactElement;
