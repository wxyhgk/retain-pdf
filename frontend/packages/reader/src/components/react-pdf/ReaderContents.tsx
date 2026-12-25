// 书页左边空白里的目录（2026-12-25「学者版」）：一直在。书名，每一章一行，眼下这一章展开它的节，正读的那一节前面一道黑杠。
// 左边没有空白时（对照、放大、窄窗口）换成贴边的章节书签（ReaderChapterTabs）和目录卡（ReaderToc）。
import { useEffect, useMemo, useRef, type ReactElement } from "react";
import { Button } from "@retainpdf/ui";

import { chapterLabels } from "../../shared/content/chapter-label.js";
import { tocCurrent, type ReaderTocChapter, type ReaderTocNode } from "../../shared/content/reader-toc.js";

/** 节的编号（3.2）单独一列；没有编号的不占那一列。 */
export function splitSection(title: string): { mark: string; name: string } {
  const found = /^(\d{1,3}(?:[.．]\d{1,3})+)[.．]?\s*(?=\S)/u.exec(title.trim());
  return found ? { mark: found[1]!, name: title.trim().slice(found[0].length) } : { mark: "", name: title.trim() };
}

export function ReaderContents({ title, chapters, page, onJump }: {
  title: string;
  chapters: readonly ReaderTocChapter[];
  /** 眼下第几页。 */
  page: number;
  onJump: (node: ReaderTocNode) => void;
}): ReactElement | null {
  const current = useMemo(() => tocCurrent(chapters, page), [chapters, page]);
  const labels = useMemo(() => chapterLabels(chapters.map((chapter) => chapter.title)), [chapters]);
  const list = useRef<HTMLElement | null>(null);
  // 读到别的节：那一行不在眼前就挪过来；只滚这一列，不带着书页动。
  useEffect(() => {
    const box = list.current;
    const row = box?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!box || !row) return;
    const top = row.offsetTop;
    if (top < box.scrollTop || top + row.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = top - box.clientHeight / 3;
  }, [current.nodeId, chapters]);
  if (!title && !chapters.length) return null;
  const row = (node: ReaderTocNode, mark: string, name: string, className: string) => (
    <Button
      key={node.id}
      className={className}
      data-reader-peek=""
      data-depth={Math.min(node.depth, 3)}
      aria-current={node.id === current.nodeId ? "location" : undefined}
      disabled={!node.itemId && node.page === null}
      onClick={() => onJump(node)}
    >
      <span className="reader-contents-mark">{mark}</span>
      <span className="reader-contents-name">{name}</span>
      <span className="reader-contents-page">{node.page}</span>
    </Button>
  );
  return (
    <nav className="reader-contents" aria-label="目录" ref={list}>
      {title ? <h2 className="reader-contents-title">{title}</h2> : null}
      {chapters.map((chapter, index) => (
        <div key={chapter.id} className="reader-contents-chapter" data-current={chapter.id === current.chapterId ? "true" : undefined}>
          {row(chapter, labels[index]!.mark, labels[index]!.name, "reader-contents-row")}
          {chapter.id === current.chapterId ? chapter.children.map((child) => {
            const { mark, name } = splitSection(child.title);
            return row(child, mark, name, "reader-contents-row is-section");
          }) : null}
        </div>
      ))}
    </nav>
  );
}
