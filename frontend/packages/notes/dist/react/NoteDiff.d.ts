/** 一条笔记那时和现在差在哪：现在有、那时没有的划掉，那时有、现在没有的灰底。没下好、画不出来时是那时的原文。 */
import { type ReactElement } from 'react';
export type NoteDiffProps = {
    old: string;
    now: string;
    className?: string;
    katexStylesheetUrl?: string | undefined;
};
export declare function NoteDiff({ old, now, className, katexStylesheetUrl }: NoteDiffProps): ReactElement;
