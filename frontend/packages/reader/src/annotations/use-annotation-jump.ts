// 从批注单子、右边的尺子跳到书上的一处：那一处在没显示的一栏上时先切过去。
import { useCallback } from "react";

import { useReaderApi } from "../extensions/registry.js";
import type { JumpSource } from "../shared/types/reader-jump.js";

/** 窄屏上单子盖着书页：跳过去就要收起，不然看不到（和 assistant-dock.css 的断点一致）。 */
const COVERS_PAGE = "(max-width: 899px)";
export const listCoversPage = (): boolean => Boolean(globalThis.matchMedia?.(COVERS_PAGE).matches);

export function useAnnotationJump(): (page: number, pane?: "source" | "translated", source?: JumpSource) => void {
  const { visibleMode, setWorkspace, goToPage } = useReaderApi();
  return useCallback((page, pane, source = "批注") => {
    if (pane && visibleMode !== "compare" && visibleMode !== pane) setWorkspace(pane);
    goToPage(page, pane, source);
  }, [visibleMode, setWorkspace, goToPage]);
}
