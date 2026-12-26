// 鼠标停在尺子某一段时出的小卡片：那几页记了什么，最多几条，多出来的说个数，点了在单子里看。
import type { CSSProperties, ReactElement } from "react";
import { Button } from "@retainpdf/ui";

import { sectionAt, spotEntries, type RulerEntry, type RulerSpot } from "../shared/content/reader-ruler.js";
import type { ReaderTocChapter } from "../shared/content/reader-toc.js";
import { RulerRow } from "./RulerRow.js";

export function RulerSpotCard({ entries, spot, at, chapters, onOpen, onList }: {
  entries: readonly RulerEntry[];
  spot: RulerSpot;
  /** 停在多高（0–1）：卡片跟着，头尾都不出尺子。 */
  at: number;
  chapters: readonly ReaderTocChapter[];
  onOpen: (entry: RulerEntry) => void;
  /** 打开笔记单子，停在这一条。 */
  onList: (entry: RulerEntry | undefined) => void;
}): ReactElement {
  const { shown, more } = spotEntries(entries, spot);
  const pages = spot.from === spot.to ? `第 ${spot.from} 页` : `第 ${spot.from}–${spot.to} 页`;
  const section = sectionAt(chapters, shown[0]?.page ?? spot.from);
  return (
    <div className="reader-ruler-card" style={{ "--at": at } as CSSProperties} role="group" aria-label={`${pages}的笔记`}>
      <div className="reader-ruler-head">
        <span className="reader-ruler-section">{section || pages}</span>
        {section ? <span className="reader-ruler-page">{pages}</span> : null}
      </div>
      {shown.map((entry) => <RulerRow key={entry.key} kind={entry.kind} title={entry.title} page={entry.page} important={entry.important} onOpen={() => onOpen(entry)} />)}
      {more ? (
        <Button className="reader-ruler-more" onClick={() => onList(entries.find((entry) => entry.page >= spot.from && entry.page <= spot.to && !shown.includes(entry)))}>这几页还有 {more} 条</Button>
      ) : shown.length ? null : <div className="reader-ruler-foot">这里没记过</div>}
    </div>
  );
}
