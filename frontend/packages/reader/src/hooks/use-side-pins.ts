// 左右两边钉没钉住（2026-12-26 用户：「最好可以钉住左右侧边栏，方便学术用户」「类似之前的学术版，不是有浮窗」）。
// 是这个人的习惯，不分书，记在本机：钉住以后每次打开都在。左边是目录，右边是旁注。
// 窄屏的目录钉住只是卡片一直开着、盖着书页，那一种照旧只管这一次。
import { useCallback, useEffect, useState } from "react";

const KEY = "retainpdf:reader:side-pins:v1";

export type SidePins = { toc: boolean; notes: boolean };

export function loadSidePins(): SidePins {
  try {
    const raw = JSON.parse(globalThis.localStorage?.getItem(KEY) || "{}");
    return { toc: raw?.toc === true, notes: raw?.notes === true };
  } catch {
    return { toc: false, notes: false };
  }
}

export function useSidePins() {
  const [pins, setPins] = useState(loadSidePins);
  const [tocFloating, setTocFloating] = useState(false);
  useEffect(() => {
    try {
      globalThis.localStorage?.setItem(KEY, JSON.stringify(pins));
    } catch {
      // 存不下就只在这次打开里有效。
    }
  }, [pins]);
  const setToc = useCallback((toc: boolean) => setPins((now) => ({ ...now, toc })), []);
  const setNotes = useCallback((notes: boolean) => setPins((now) => ({ ...now, notes })), []);
  /** 目录钉没钉住、怎么改：屏够宽（能占一栏）用记着的，窄屏用这一次的。 */
  const tocAt = (wide: boolean) => (wide ? { pinned: pins.toc, set: setToc } : { pinned: tocFloating, set: setTocFloating });
  return { notes: pins.notes, setNotes, tocAt };
}
