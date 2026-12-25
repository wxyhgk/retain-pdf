// 书架工具栏(照搬 PDF_MD_lib 的 LibraryCollectionContextBar):左侧上下文标签 +
// 数量;右侧批量开关、筛选、排序下拉、网格/列表切换。按钮、下拉、切换都是 @retainpdf/ui 的 sm 尺寸，一样高。

import type { ReactNode } from "react";
import { Button, SegmentedControl, Select } from "@retainpdf/ui";
import { BatchIcon, GridIcon, ITEM_ICON, ListIcon } from "@retainpdf/icons";

type LibraryToolbarProps = {
  count: number;
  viewMode: string;
  setViewMode: (mode: string) => void;
  sortMode: string;
  setSortMode: (mode: string) => void;
  filterSlot?: ReactNode;
  batchMode?: boolean;
  onToggleBatchMode?: ((next: boolean) => void) | null;
};

const SORT_OPTIONS = [
  { value: "updated", label: "最近更新" },
  { value: "created", label: "最近上传" },
  { value: "opened", label: "最近阅读" },
  { value: "title", label: "标题" },
];

const VIEW_OPTIONS = [
  { value: "grid", label: <GridIcon {...ITEM_ICON} />, props: { "aria-label": "网格视图", title: "网格" } },
  { value: "list", label: <ListIcon {...ITEM_ICON} />, props: { "aria-label": "列表视图", title: "列表" } },
] as const;

export function LibraryToolbar({
  count, viewMode, setViewMode, sortMode, setSortMode, filterSlot = null,
  batchMode = false, onToggleBatchMode = null,
}: LibraryToolbarProps) {
  return (
    <div className="mb-4 border-b border-border/10 pb-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="library-toolbar-heading flex min-w-0 items-baseline gap-2">
          <span className="library-toolbar-title">全部书库</span>
          {/* 装饰位钩子：标题旁的印章（装饰包 ornaments.library-title） */}
          <span className="theme-ornament" data-ornament="library-title" aria-hidden="true" />
          {Number.isFinite(count) ? (
            <span className="library-toolbar-count">{count}</span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          {onToggleBatchMode ? (
            <Button
              variant="secondary" size="sm"
              title="批量操作" aria-label="批量操作" aria-pressed={batchMode}
              onClick={() => onToggleBatchMode(!batchMode)}
            ><BatchIcon {...ITEM_ICON} className="opacity-70" />批量</Button>
          ) : null}

          {filterSlot}

          <Select size="sm" value={sortMode} onChange={(e) => setSortMode(e.target.value)} aria-label="排序方式">
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>

          <div className="hidden h-5 w-px bg-border/15 sm:block" aria-hidden />

          <SegmentedControl
            size="sm"
            label="视图"
            value={viewMode === "list" ? "list" : "grid"}
            onChange={setViewMode}
            options={VIEW_OPTIONS}
          />
        </div>
      </div>
    </div>
  );
}
