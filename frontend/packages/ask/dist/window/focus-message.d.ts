import { type RefObject } from "react";
/** 找到就滚过去、闪一下，返回 true；还没画出来返回 false。给了 text（在对话里找的字）就滚到写着它的那一段。 */
export declare function scrollToMessage(root: HTMLElement | null, id: string, text?: string): boolean;
export declare function useFocusMessage(root: RefObject<HTMLElement | null>, focus: {
    id: string;
    serial: number;
} | null | undefined): void;
