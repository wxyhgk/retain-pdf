// 「找笔记」：写几个字、挑一种，按章列出来，尺子上同时只剩找到的那几处（ReaderRuler）。最近复制的不上尺子，单独一格。
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement } from "react";
import { CopyIcon, DoneIcon, ITEM_ICON } from "@retainpdf/icons";
import { Button, Input } from "@retainpdf/ui";

import { copyText } from "../annotations/copy-text.js";
import { groupByChapter, type RulerEntry, type RulerFilter } from "../shared/content/reader-ruler.js";
import type { ReaderTocChapter } from "../shared/content/reader-toc.js";
import type { ReaderCopy } from "../shared/state/reader-copies.js";
import { RulerRow } from "./RulerRow.js";

const FILTERS: readonly { value: RulerFilter; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "important", label: "重点" },
  { value: "note", label: "批注" },
  { value: "highlight", label: "高亮" },
  { value: "ask", label: "问过" },
  { value: "copied", label: "最近复制" },
];

function CopyAgain({ text }: { text: string }): ReactElement {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return undefined;
    const timer = setTimeout(() => setDone(false), 1200);
    return () => clearTimeout(timer);
  }, [done]);
  return (
    <Button className="reader-ruler-copy" aria-label={done ? "已复制" : "再复制一次"} title={done ? "已复制" : "再复制一次"} onClick={() => void copyText(text).then(setDone)}>
      {done ? <DoneIcon {...ITEM_ICON} aria-hidden /> : <CopyIcon {...ITEM_ICON} aria-hidden />}
    </Button>
  );
}

export function RulerFind({ found, copies, chapters, from, query, onQuery, filter, onFilter, onOpen, onOpenCopy, onClose }: {
  found: readonly RulerEntry[];
  copies: readonly ReaderCopy[];
  chapters: readonly ReaderTocChapter[];
  /** 从哪一页点进来的：单子先滚到那里。 */
  from: number;
  query: string;
  onQuery: (query: string) => void;
  filter: RulerFilter;
  onFilter: (filter: RulerFilter) => void;
  onOpen: (entry: RulerEntry) => void;
  onOpenCopy: (copy: ReaderCopy) => void;
  onClose: () => void;
}): ReactElement {
  const list = useRef<HTMLDivElement | null>(null);
  const copied = filter === "copied";
  const groups = useMemo(() => groupByChapter(found, chapters), [found, chapters]);
  const shownCopies = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return copies.filter(({ text }) => words.every((word) => text.toLowerCase().includes(word)));
  }, [copies, query]);
  const count = copied ? shownCopies.length : found.length;
  const plain = !query.trim() && filter === "all";
  useLayoutEffect(() => {
    const box = list.current;
    if (!box) return;
    const start = plain ? [...box.querySelectorAll<HTMLElement>("[data-page]")].find((row) => Number(row.dataset.page) >= from) : null;
    box.scrollTop = start ? start.offsetTop - box.offsetTop - 28 : 0;
  }, [plain, filter, from]);
  return (
    <div className="reader-ruler-card reader-ruler-finder" role="dialog" aria-label="找笔记">
      <div className="reader-ruler-search">
        <Input
          autoFocus
          size="sm"
          className="reader-ruler-input"
          value={query}
          placeholder="找笔记"
          aria-label="找笔记"
          onChange={(event) => onQuery(event.target.value)}
          onKeyDown={(event) => {
            // 别让阅读页的快捷键（翻页、缩放）吃掉打的字。
            event.stopPropagation();
            if (event.key === "Escape") onClose();
          }}
        />
        <span className="reader-ruler-page">{count} 处</span>
      </div>
      <div className="reader-ruler-filters" role="group" aria-label="看哪一种">
        {FILTERS.map(({ value, label }) => (
          <Button key={value} className="reader-ruler-filter" aria-pressed={filter === value} onClick={() => onFilter(value)}>{label}</Button>
        ))}
      </div>
      <div className="reader-ruler-list" ref={list}>
        {copied ? shownCopies.map((copy) => (
          <RulerRow key={`${copy.page}:${copy.text}`} title={copy.text.replace(/\s+/g, " ")} page={copy.page} onOpen={() => onOpenCopy(copy)}><CopyAgain text={copy.text} /></RulerRow>
        )) : groups.map((group) => (
          <section key={`${group.id}:${group.entries[0]!.key}`}>
            {group.title ? <h3 className="reader-ruler-chapter">{group.title}</h3> : null}
            {group.entries.map((entry) => <RulerRow key={entry.key} kind={entry.kind} title={entry.title} page={entry.page} important={entry.important && filter !== "important"} onOpen={() => onOpen(entry)} />)}
          </section>
        ))}
        {count ? null : <p className="reader-ruler-none">{query.trim() ? "没有对得上的。" : copied ? "从书上复制过的会留在这里，只存在这台电脑上。" : "还没有。"}</p>}
      </div>
    </div>
  );
}
