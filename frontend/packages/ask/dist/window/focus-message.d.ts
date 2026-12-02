import { type RefObject } from "react";
/** 找到就滚过去、闪一下，返回 true；还没画出来返回 false。 */
export declare function scrollToMessage(root: HTMLElement | null, id: string): boolean;
export declare function useFocusMessage(root: RefObject<HTMLElement | null>, focus: {
    id: string;
    serial: number;
} | null | undefined): void;
