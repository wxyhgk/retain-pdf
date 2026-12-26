// 目录钉在左边（2026-12-26）：直接写在纸上的一栏，没有框、没有卡片。每章一行，只有正读的那一章展开，展开也只到节；
// 正读的那一节前面一道黑杠。点一条翻过去。没钉住时是书页区左缘的短横线和目录卡（ReaderToc）。
import { useEffect, useMemo, useRef, type ReactElement, type ReactNode } from "react";
import { ITEM_ICON, PinnedIcon } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";

import { tocColumn, type ReaderTocChapter, type ReaderTocNode } from "../../shared/content/reader-toc.js";

/** 章节号单独一列，标题折行时对齐自己；没有号的整条照写。 */
function numbered(title: string): ReactNode {
  const found = /^(\d{1,3}(?:[.．]\d{1,3})*)[.．、]?\s+(?=\S)/u.exec(title);
  return found ? <><span className="reader-toc-line-number">{found[1]}</span><span>{title.slice(found[0].length)}</span></> : title;
}

export function ReaderTocColumn({ chapters, page, onJump, onUnpin }: {
  chapters: readonly ReaderTocChapter[];
  page: number;
  onJump: (node: ReaderTocNode) => void;
  onUnpin: () => void;
}): ReactElement {
  const rows = useMemo(() => tocColumn(chapters, page), [chapters, page]);
  const current = rows.find((row) => row.current)?.node.id;
  const list = useRef<HTMLDivElement | null>(null);
  // 读到别的节：那一行不在眼前就挪过来，只滚这一栏。
  useEffect(() => {
    const box = list.current;
    const row = box?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!box || !row) return;
    const top = row.offsetTop - box.offsetTop;
    if (top < box.scrollTop || top + row.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = top - box.clientHeight / 3;
  }, [current]);
  return (
    <nav className="reader-toc-dock" aria-label="目录">
      <div className="reader-toc-dock-head">
        <span>目录</span>
        <Button className="reader-side-pin" aria-label="取消固定" title="取消固定" aria-pressed onClick={onUnpin}>
          <PinnedIcon {...ITEM_ICON} aria-hidden />
        </Button>
      </div>
      <div className="reader-toc-dock-list" ref={list}>
        {rows.map(({ node, section, open, current: here }) => (
          <Button
            key={node.id}
            className="reader-toc-line"
            data-reader-peek=""
            data-section={section ? "true" : undefined}
            data-open={open ? "true" : undefined}
            aria-current={here ? "location" : undefined}
            disabled={!node.itemId && node.page === null}
            title={node.page === null ? "这条书签没有指到页" : undefined}
            onClick={() => onJump(node)}
          >
            <span className="reader-toc-line-title">{numbered(node.title)}</span>
            {node.page !== null ? <span className="reader-toc-line-page">{node.page}</span> : null}
          </Button>
        ))}
      </div>
    </nav>
  );
}
