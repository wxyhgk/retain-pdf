// 笔记单子里问过的、做过题的一条（2026-12-26）：收着是问的那句、题干，点了翻过去、就在单子里展开；回答和按钮是页边那一条自己画的。
import type { ReactElement } from "react";
import { Button } from "@retainpdf/ui";

import type { ReaderMarginEntry } from "../extensions/types.js";
import { noteDate, type RulerEntry } from "../shared/content/reader-ruler.js";

export function AskedItem({ entry, margin, number, active, onOpen }: {
  entry: RulerEntry;
  margin: ReaderMarginEntry;
  number: number | undefined;
  active: boolean;
  onOpen: (entry: RulerEntry) => void;
}): ReactElement {
  // 正在问的写在页边，这里只有它的名字。
  const open = margin.open && !margin.stays;
  return (
    <li className="reader-annotation" data-kind={entry.kind} data-annotation={entry.key} data-active={active ? "true" : undefined} data-open={open ? "true" : undefined}>
      {number ? <span className="reader-annotation-number" aria-hidden>{number}</span> : null}
      {/* 展开的里头自己写着问的那句、题干，不写两遍。 */}
      {open ? <div className="reader-annotation-answer">{margin.body(false)}</div> : <Button className="reader-annotation-asked" title="翻到这一处" onClick={() => onOpen(entry)}>{entry.title}</Button>}
      <div className="reader-annotation-foot">
        <span className="reader-annotation-pane">{entry.kind === "ask" ? "问过" : "做题"}{margin.meta ? ` · ${margin.meta}` : ""}</span>
        <NoteDate at={entry.at} />
        {open ? <Button className="reader-annotation-fold" onClick={() => margin.toggle(false)}>收起</Button> : null}
      </div>
    </li>
  );
}

/** 哪天记的；几点在悬停里。 */
export function NoteDate({ at }: { at: string }): ReactElement | null {
  const date = noteDate(at);
  return date ? <time className="reader-annotation-date" dateTime={at} title={new Date(at).toLocaleString("zh-CN")}>{date}</time> : null;
}
