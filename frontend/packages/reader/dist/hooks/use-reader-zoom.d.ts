import type { RefObject } from "react";
export type ReaderZoomChangeOptions = {
    /** 默认 true：按比例把视口中心钉住。滚轮缩放自己按鼠标位置对齐，传 false。 */
    keepScroll?: boolean;
};
export type ReaderZoomChange = (zoom: number, options?: ReaderZoomChangeOptions) => void;
/** paired：两页并排（对照、双页）；zoom：这样排默认多大。 */
export type ReaderZoomFrame = {
    paired: boolean;
    zoom: number;
};
export type ReaderZoomApi = {
    userZoom: number;
    /** 没自己调过时的默认大小；调过是 null。 */
    autoZoom: number | null;
    onZoomChange: ReaderZoomChange;
    resetZoom: () => void;
    setZoomFrame: (frame: ReaderZoomFrame) => void;
};
export declare function useReaderZoom(initialMode?: string, shellRef?: RefObject<HTMLElement | null>, persistenceKey?: string): ReaderZoomApi;
//# sourceMappingURL=use-reader-zoom.d.ts.map