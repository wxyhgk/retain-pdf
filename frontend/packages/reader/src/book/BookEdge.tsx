// 指着书侧面那一叠书页时：切口上画一条线，旁边写从这儿翻开是哪一页、哪一节（量在 page-edge.ts，点和拖在 book-hand.ts）。
import { useEffect, useState, type ReactElement, type RefObject } from "react";

import { useReaderContext } from "../components/react-pdf/reader-context.js";
import { bookmarkLabelForPage } from "../shared/state/reader-bookmarks.js";
import type { BookStage } from "./book-stage.js";
import type { PageEdge } from "./page-edge.js";

export function BookEdge({ stage, onFrame }: { stage: RefObject<BookStage | null>; onFrame: (listener: () => void) => () => void }): ReactElement | null {
  const regions = useReaderContext()?.regions;
  const [edge, setEdge] = useState<PageEdge | null>(null);
  useEffect(() => onFrame(() => setEdge(stage.current?.edge ?? null)), [stage, onFrame]);
  if (!edge) return null;
  const [ax, ay, bx, by] = edge.line;
  const label = bookmarkLabelForPage(regions, edge.page);
  return (
    <div className="reader-book-edge" aria-hidden>
      <i className="reader-book-edge-line" style={{ height: Math.hypot(bx - ax, by - ay), transform: `translate(${ax}px, ${ay}px) rotate(${Math.atan2(ax - bx, by - ay)}rad)` }} />
      <p className="reader-book-edge-label" style={{ left: edge.x, top: edge.y }}>
        <b>{edge.to > edge.page ? `${edge.page}–${edge.to}` : edge.page}</b>
        {label ? <span>{label}</span> : null}
      </p>
    </div>
  );
}
