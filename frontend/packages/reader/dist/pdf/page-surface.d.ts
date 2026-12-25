import type { SelectionRect } from "../shared/content/selection-text.js";
export type PagePoint = {
    target: Element;
    clientX: number;
    clientY: number;
};
export type PageSurface = {
    /** 屏幕上的一点 → 平铺的书页上的同一处；不在书页上是 null。 */
    flatten: (clientX: number, clientY: number) => PagePoint | null;
    /** 平铺的书页上的一块 → 屏幕上框住它的方框；这一页没摊在眼前是 null。 */
    project: (rect: SelectionRect) => SelectionRect | null;
};
export declare const PAGE_SURFACE_ATTR = "data-page-surface";
/** 登记一块（元素里既有画布，也有平铺的那份）；返回取消登记。 */
export declare function registerPageSurface(element: Element, surface: PageSurface): () => void;
export declare function pageSurfaceOf(element: Element | null | undefined): PageSurface | null;
/** 点在画布上的，换成平铺的书页上的同一处（没点在书页上 target 是原来的元素）；别的地方照原样。 */
export declare function pagePointOf(event: {
    target: EventTarget | null;
    clientX: number;
    clientY: number;
}): {
    target: Element | null;
    clientX: number;
    clientY: number;
};
//# sourceMappingURL=page-surface.d.ts.map