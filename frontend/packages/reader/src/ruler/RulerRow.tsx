// 尺子卡片里的一条：前面一个记号说是哪一种（黑点是写的、黄点是划的、空心圈是问过的），一行字，后面是页码。
import type { ReactElement, ReactNode } from "react";
import { Button } from "@retainpdf/ui";

import type { RulerKind } from "../shared/content/reader-ruler.js";

const NAMES: Record<RulerKind, string> = { note: "批注", highlight: "高亮", ask: "问过" };

export function RulerRow({ kind, title, page, onOpen, children }: {
  /** 最近复制的没有记号。 */
  kind?: RulerKind;
  title: string;
  page: number;
  onOpen: () => void;
  /** 跟在后面的按钮（再复制一次）。 */
  children?: ReactNode;
}): ReactElement {
  return (
    <div className="reader-ruler-row" data-page={page}>
      <Button className="reader-ruler-entry" title={title} aria-label={`${kind ? `${NAMES[kind]}：` : ""}${title}，第 ${page} 页`} onClick={onOpen}>
        {kind ? <span className="reader-ruler-mark" data-kind={kind} aria-hidden /> : null}
        <span className="reader-ruler-title">{title}</span>
        <span className="reader-ruler-page">{page}</span>
      </Button>
      {children}
    </div>
  );
}
