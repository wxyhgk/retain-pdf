// 笔记面板顶上那两行（2026-12-24；2026-12-26 起搜索一直在，尺子上的「找笔记」并进来）：搜、复制全部、下载 .md、固定在右边；底下挑看哪一种。
import type { ReactElement } from "react";
import { CopyIcon, DoneIcon, DownloadIcon, ITEM_ICON, PinIcon, PinnedIcon } from "@retainpdf/icons";
import { Button, Input } from "@retainpdf/ui";

import type { RulerFilter } from "../shared/content/reader-ruler.js";

export const FILTER_NAMES: Record<RulerFilter, string> = { all: "全部", important: "重点", note: "批注", highlight: "高亮", ask: "问过", quiz: "做题", copied: "复制过" };

export function AnnotationToolbar({ total, empty, filters, query, onQuery, filter, onFilter, copied, onCopy, onDownload, pinned = false, onPin }: {
  total: number;
  /** 眼前一条都没有：没东西可复制、下载。 */
  empty: boolean;
  /** 有哪几种可挑；只有一种就不列。 */
  filters: readonly RulerFilter[];
  query: string;
  onQuery: (query: string) => void;
  filter: RulerFilter;
  onFilter: (filter: RulerFilter) => void;
  copied: boolean;
  onCopy: () => void;
  onDownload: () => void;
  /** 笔记固定在书页右边没有；onPin 固定上或取消，窗口放不下时不给。 */
  pinned?: boolean;
  onPin?: () => void;
}): ReactElement {
  const pin = pinned ? "取消固定" : "固定在右边：一直写在书页旁边";
  return (
    <div className="reader-annotation-toolbar">
      <div className="reader-annotation-tools">
        <Input type="search" size="sm" value={query} placeholder={filter === "copied" ? "在复制过的里找" : `在 ${total} 条里找`} aria-label="找笔记" onChange={(event) => onQuery(event.target.value)} />
        <Button className="reader-note-icon" disabled={empty} aria-label="复制全部" title={copied ? "已复制" : "复制全部（Markdown）"} onClick={onCopy}>
          {copied ? <DoneIcon {...ITEM_ICON} aria-hidden /> : <CopyIcon {...ITEM_ICON} aria-hidden />}
        </Button>
        <Button className="reader-note-icon" disabled={empty} aria-label="下载" title="下载成 Markdown 文件" onClick={onDownload}>
          <DownloadIcon {...ITEM_ICON} aria-hidden />
        </Button>
        {onPin ? (
          <Button className="reader-note-icon" aria-label={pinned ? "取消固定" : "固定在右边"} title={pin} aria-pressed={pinned} onClick={onPin}>
            {pinned ? <PinnedIcon {...ITEM_ICON} aria-hidden /> : <PinIcon {...ITEM_ICON} aria-hidden />}
          </Button>
        ) : null}
      </div>
      {filters.length > 2 ? (
        <div className="reader-annotation-filters" role="group" aria-label="看哪一种">
          {filters.map((value) => (
            <Button key={value} className="reader-annotation-filter" aria-pressed={filter === value} onClick={() => onFilter(value)}>{FILTER_NAMES[value]}</Button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
