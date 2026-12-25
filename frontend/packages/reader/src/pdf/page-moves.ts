// 窗口观察器一次回调里，哪几页进来了、哪几页出去了。
//
// 主线程一忙（切双页时整本书重新排版、滚动位置先错后对），浏览器会把同一页的「出去」「进来」攒在一次回调里。
// 每页只认最后一条：先算进来的、再算出去的，眼前的页会被当成已经走了，一直是灰的，再滚也不恢复。
import { getPageAttr } from "./reader-dom-contract.js";

type PageMove = Pick<IntersectionObserverEntry, "isIntersecting"> & { target: Element };

/** `current` 给出这一页眼下的页槽：换过页槽的（占位换成真页），旧页槽迟到的那条不算。 */
export function latestPageMoves(entries: readonly PageMove[], current: (page: number) => Element | undefined) {
  const inside = new Map<number, boolean>();
  for (const entry of entries) {
    const page = getPageAttr(entry.target);
    if (!Number.isInteger(page) || page < 1) continue;
    const slot = current(page);
    if (slot && slot !== entry.target) continue;
    inside.set(page, entry.isIntersecting);
  }
  const entering: number[] = [];
  const leaving: number[] = [];
  for (const [page, isInside] of inside) (isInside ? entering : leaving).push(page);
  return { entering, leaving };
}
