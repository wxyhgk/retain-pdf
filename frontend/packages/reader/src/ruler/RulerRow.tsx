// 尺子卡片、「复制过」里的一条：前面一个记号说是哪一种（黑点是写的、黄点是划的、空心圈是问过的，方的是做过的题），一行字，标成重点的跟一面小旗，后面是页码。
import type { ReactElement, ReactNode } from "react";
import { ImportantOnIcon, SMALL_ICON } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";

import type { RulerKind } from "../shared/content/reader-ruler.js";

const NAMES: Record<RulerKind, string> = { note: "批注", highlight: "高亮", ask: "问过", quiz: "做题" };

export function RulerRow({ kind, title, page, important = false, onOpen, children }: {
  /** 最近复制的没有记号。 */
  kind?: RulerKind;
  title: string;
  page: number;
  important?: boolean;
  onOpen: () => void;
  /** 跟在后面的按钮（再复制一次）。 */
  children?: ReactNode;
}): ReactElement {
  return (
    <div className="reader-ruler-row" data-page={page}>
      <Button className="reader-ruler-entry" title={title} aria-label={`${kind ? `${NAMES[kind]}：` : ""}${title}，第 ${page} 页${important ? "，重点" : ""}`} onClick={onOpen}>
        {kind ? <span className="reader-ruler-mark" data-kind={kind} aria-hidden /> : null}
        <span className="reader-ruler-title">{title}</span>
        {important ? <ImportantOnIcon {...SMALL_ICON} className="reader-ruler-flag" aria-hidden /> : null}
        <span className="reader-ruler-page">{page}</span>
      </Button>
      {children}
    </div>
  );
}
