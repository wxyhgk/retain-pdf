// 夹了书签的页，页顶垂一条红丝带（2026-12-25「学者的边栏」）：翻着翻着就看得见。点它把书签抽走，和底下那条线的「书签」是同一份。
import { useMemo } from "react";
import { Button } from "@retainpdf/ui";

import type { ReaderPageLayer } from "../extensions/registry.js";
import { useReaderBookmarks } from "../hooks/use-reader-bookmarks.js";

export function PageRibbon({ page, onRemove }: { page: number; onRemove: (page: number) => void }) {
  return (
    <Button
      className="reader-ribbon"
      aria-label={`取消第 ${page} 页的书签`}
      title="取消这一页的书签"
      onClick={() => onRemove(page)}
    />
  );
}

/** `single`：眼前只有一栏；对照时只挂在译文那一栏，两边不各挂一条。 */
export function useRibbonLayer(scope: string, single: boolean): ReaderPageLayer | null {
  const { bookmarks, remove } = useReaderBookmarks(scope);
  return useMemo(() => {
    if (!scope || !bookmarks.length) return null;
    const marked = new Set(bookmarks.map(({ page }) => page));
    return {
      id: "ribbon",
      render: ({ page, pane }) => (marked.has(page) && (single || pane === "translated") ? <PageRibbon page={page} onRemove={remove} /> : null),
    };
  }, [bookmarks, remove, scope, single]);
}
