// 书页不是平铺在屏幕上的时候（「书本」，book/）：平铺的那份藏在旁边（文字层照旧，选字、出处都从它取），屏幕上看到的是另一块画布。
// 这里把两边对上：屏幕上的一点落在平铺的哪一页哪一处，平铺的一块在屏幕上占哪儿。平常的书页没有登记，一切照旧。
import type { SelectionRect } from "../shared/content/selection-text.js";

export type PagePoint = { target: Element; clientX: number; clientY: number };

export type PageSurface = {
  /** 屏幕上的一点 → 平铺的书页上的同一处；不在书页上是 null。 */
  flatten: (clientX: number, clientY: number) => PagePoint | null;
  /** 平铺的书页上的一块 → 屏幕上框住它的方框；这一页没摊在眼前是 null。 */
  project: (rect: SelectionRect) => SelectionRect | null;
};

export const PAGE_SURFACE_ATTR = "data-page-surface";
const surfaces = new WeakMap<Element, PageSurface>();

/** 登记一块（元素里既有画布，也有平铺的那份）；返回取消登记。 */
export function registerPageSurface(element: Element, surface: PageSurface): () => void {
  surfaces.set(element, surface);
  element.setAttribute(PAGE_SURFACE_ATTR, "");
  return () => {
    surfaces.delete(element);
    element.removeAttribute(PAGE_SURFACE_ATTR);
  };
}

export function pageSurfaceOf(element: Element | null | undefined): PageSurface | null {
  const host = element?.closest?.(`[${PAGE_SURFACE_ATTR}]`);
  return host ? surfaces.get(host) ?? null : null;
}

/** 点在画布上的，换成平铺的书页上的同一处（没点在书页上 target 是原来的元素）；别的地方照原样。 */
export function pagePointOf(event: { target: EventTarget | null; clientX: number; clientY: number }): { target: Element | null; clientX: number; clientY: number } {
  const target = event.target instanceof Element ? event.target : null;
  return pageSurfaceOf(target)?.flatten(event.clientX, event.clientY) ?? { target, clientX: event.clientX, clientY: event.clientY };
}
