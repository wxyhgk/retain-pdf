// 底栏一行放不放得下（2026-12-25：手机上书签压着页码、加号压着画笔）。按真量出来的宽度分三档，不按屏幕宽度猜：
// 停靠栏、左栏开着时书页区会变窄，触屏上按钮大一圈，「书本」开着时中间还多一排工具。
// 「书本」的底栏（ReaderZoomHud）三档：0 都摆出来；1 排版和显示的开关、截图、快捷键收进「更多」；2 缩放也收进去（手机竖着）。
// 底下那条线（ReaderLine）四档：0 都摆出来；1 双页、书本、深色、截图、下载、快捷键收进「更多」；2 缩放也收进去、三种看法只写当前那个；
// 3 手机：只剩返回、当前看法、页码、画笔、「更多」。
import { useLayoutEffect, useRef, useState, type RefObject } from "react";

export type BarFit = 0 | 1 | 2 | 3;

/** 三组之间至少空这么多。 */
const GAP = 14;

/** 中间那组要在正中，所以两边都按宽的那边算。 */
export function barNeed(start: number, center: number, end: number): number {
  return center + 2 * (Math.max(start, end) + GAP);
}

/** 眼下这一档放不下就再收一档；更松的某一档（以前量过）又放得下了就回去。 */
export function nextBarFit(fit: BarFit, needs: readonly (number | undefined)[], room: number, last: BarFit = 2): BarFit {
  if (fit < last && (needs[fit] ?? 0) > room) return (fit + 1) as BarFit;
  for (let loose = 0; loose < fit; loose += 1) {
    const need = needs[loose];
    if (need !== undefined && need <= room) return loose as BarFit;
  }
  return fit;
}

/** contents：栏里的东西换了一批（开合「书本」、拿起放下笔）时变，从头量起。name：三组的类名前半截；last：最多收到第几档。 */
export function useBarFit(bar: RefObject<HTMLElement | null>, contents: string, name = "reader-bottombar", last: BarFit = 2): BarFit {
  const [fit, setFit] = useState<BarFit>(0);
  const needs = useRef<(number | undefined)[]>([]);
  useLayoutEffect(() => {
    needs.current = [];
    setFit(0);
  }, [contents]);
  const measure = () => {
    const host = bar.current;
    if (!host) return;
    const width = (part: string) => host.querySelector<HTMLElement>(`:scope > .${name}-${part}`)?.offsetWidth ?? 0;
    needs.current[fit] = barNeed(width("start"), width("center"), width("end"));
    setFit(nextBarFit(fit, needs.current, host.clientWidth, last));
  };
  const latest = useRef(measure);
  latest.current = measure;
  // 换了档、栏里的东西变了都在画出来之前量完，看不到中间那一下。
  useLayoutEffect(() => { latest.current(); });
  useLayoutEffect(() => {
    const host = bar.current;
    if (!host || typeof ResizeObserver === "undefined") return undefined;
    const watch = new ResizeObserver(() => latest.current());
    for (const element of [host, ...host.children]) watch.observe(element);
    return () => watch.disconnect();
  }, [bar]);
  return fit;
}
