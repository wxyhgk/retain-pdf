import { type ComponentProps, type ReactElement } from "react";
type Press = Pick<ComponentProps<"button">, "onPointerDown" | "onPointerMove" | "onPointerUp" | "onPointerCancel">;
export declare function ReaderPageNumber({ currentPage, pageTo, numPages, onGoToPage, onPress, title, ...press }: Press & {
    currentPage: number;
    /** 书本摊开两页时右边那一页。 */
    pageTo?: number;
    numPages: number;
    onGoToPage?: (page: number) => void;
    /** 点下去先问这里：返回 true 就不变输入框（那条线收着时先展开、刚拖完尺子）。 */
    onPress?: () => boolean;
    title?: string;
}): ReactElement;
export {};
//# sourceMappingURL=ReaderPageNumber.d.ts.map