// 鼠标停在尺子某一段时出的小卡片：那几页记了什么，最多几条，多出来的只说个数。
import type { CSSProperties, ReactElement } from "react";
import { ITEM_ICON, PinIcon, PinnedIcon } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";

import { sectionAt, spotEntries, type RulerEntry, type RulerSpot } from "../shared/content/reader-ruler.js";
import type { ReaderTocChapter } from "../shared/content/reader-toc.js";
import { RulerRow } from "./RulerRow.js";

export function RulerSpotCard({ entries, spot, at, chapters, onOpen, onFind, pinned = false, onPin }: {
  entries: readonly RulerEntry[];
  spot: RulerSpot;
  /** 停在多高（0–1）：卡片跟着，头尾都不出尺子。 */
  at: number;
  chapters: readonly ReaderTocChapter[];
  onOpen: (entry: RulerEntry) => void;
  onFind: () => void;
  /** 旁注钉在右边没有；onPin 钉上或取消，窗口放不下时不给。 */
  pinned?: boolean;
  onPin?: () => void;
}): ReactElement {
  const { shown, more } = spotEntries(entries, spot);
  const pages = spot.from === spot.to ? `第 ${spot.from} 页` : `第 ${spot.from}–${spot.to} 页`;
  const section = sectionAt(chapters, shown[0]?.page ?? spot.from);
  return (
    <div className="reader-ruler-card" style={{ "--at": at } as CSSProperties} role="group" aria-label={`${pages}的笔记`}>
      <div className="reader-ruler-head">
        <span className="reader-ruler-section">{section || pages}</span>
        {section ? <span className="reader-ruler-page">{pages}</span> : null}
        {onPin ? <Button className="reader-side-pin" aria-label={pinned ? "取消固定" : "固定在右边"} title={pinned ? "取消固定" : "固定在右边"} aria-pressed={pinned} onClick={onPin}>{pinned ? <PinnedIcon {...ITEM_ICON} aria-hidden /> : <PinIcon {...ITEM_ICON} aria-hidden />}</Button> : null}
      </div>
      {shown.map((entry) => <RulerRow key={entry.key} kind={entry.kind} title={entry.title} page={entry.page} important={entry.important} onOpen={() => onOpen(entry)} />)}
      <div className="reader-ruler-foot">
        <span>{more ? `这几页还有 ${more} 条` : shown.length ? "" : "这里没记过"}</span>
        <Button className="reader-ruler-find" onClick={onFind}>找笔记</Button>
      </div>
    </div>
  );
}
