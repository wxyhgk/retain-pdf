// 批注面板顶上那一行（2026-12-24）：条数（多了换成搜索框）、复制全部、下载 .md。条目多到要找的时候才出搜索和筛选。
import type { ReactElement } from "react";
import { CopyIcon, DoneIcon, DownloadIcon, FilterIcon, ITEM_ICON } from "@retainpdf/icons";
import { Button, Input } from "@retainpdf/ui";

import type { ReaderAnnotationFilter } from "../shared/content/reader-annotations.js";

/** 超过这么多条才出搜索和筛选。 */
export const SEARCH_FROM = 10;

export function AnnotationToolbar({ total, titled = false, query, onQuery, filter, onFilter, copied, onCopy, onDownload }: {
  total: number;
  /** 上面还有复习：这一行写明「批注」。 */
  titled?: boolean;
  query: string;
  onQuery: (query: string) => void;
  filter: ReaderAnnotationFilter;
  onFilter: (filter: ReaderAnnotationFilter) => void;
  copied: boolean;
  onCopy: () => void;
  onDownload: () => void;
}): ReactElement {
  const searchable = total > SEARCH_FROM;
  const empty = total ? "" : "：还没有批注";
  return (
    <div className="reader-annotation-toolbar">
      {searchable ? (
        <Input type="search" size="sm" value={query} placeholder={`在 ${total} 条里找`} aria-label="搜批注" onChange={(event) => onQuery(event.target.value)} />
      ) : <span className="reader-annotation-total">{titled ? <strong>批注</strong> : null}{total ? `${total} 条` : ""}</span>}
      {searchable ? (
        <Button className="reader-note-icon" aria-label="只看写了字的" title={filter === "written" ? "全部都看" : "只看写了字的"} aria-pressed={filter === "written"} onClick={() => onFilter(filter === "written" ? "all" : "written")}>
          <FilterIcon {...ITEM_ICON} aria-hidden />
        </Button>
      ) : null}
      <Button className="reader-note-icon" disabled={!total} aria-label="复制全部" title={copied ? "已复制" : `复制全部（Markdown）${empty}`} onClick={onCopy}>
        {copied ? <DoneIcon {...ITEM_ICON} aria-hidden /> : <CopyIcon {...ITEM_ICON} aria-hidden />}
      </Button>
      <Button className="reader-note-icon" disabled={!total} aria-label="下载" title={`下载成 Markdown 文件${empty}`} onClick={onDownload}>
        <DownloadIcon {...ITEM_ICON} aria-hidden />
      </Button>
    </div>
  );
}
