// 只看译文时点一段旁边的「原文」：这一段就地换成原文页上的同一块，再点「译文」换回来（2026-12-26）。
// 画的是原文页那一块的图，不是把英文塞进中文的框：大小、换行和原来一样，盖不到下一段。
import { useCallback, useEffect, useState, type ReactElement } from "react";

import { useReaderContext } from "../components/react-pdf/reader-context.js";
import { projectReaderRegion, readerRegionKindForRegion, resolveReaderRegionHighlight, type ReaderMetadata, type ReaderRegion, type ReaderRegionRect } from "../shared/data/reader-regions.js";
import { RegionCanvas, type RegionPdfDocument } from "./RegionCanvas.js";
import type { ReaderTextHoverTarget } from "./ReaderTextHoverLayer.js";

/** 译文的首行、末行有时比框多出一点：四边多盖几像素，底下的中文不露头。 */
const SPILL = 4;

/** 这一段的原文画在这一页哪儿：译文的框和原文的框合起来。原文在别的页、图和公式（两边一样）不换。 */
export function sourceBlockRect(target: ReaderTextHoverTarget, metadata: ReaderMetadata | null, page: { number: number; width: number; height: number }): ReaderRegionRect | null {
  const { region } = target.highlight;
  const kind = readerRegionKindForRegion(region);
  if (kind !== "text" && kind !== "table") return null;
  const source = resolveReaderRegionHighlight(region, metadata, "source");
  const rect = source && source.box.page === page.number ? projectReaderRegion(source, page.width, page.height) : null;
  if (!rect) return null;
  const left = Math.max(0, Math.min(rect.left, target.rect.left) - SPILL);
  const top = Math.max(0, Math.min(rect.top, target.rect.top) - SPILL);
  const right = Math.min(page.width, Math.max(rect.left + rect.width, target.rect.left + target.rect.width) + SPILL);
  const bottom = Math.min(page.height, Math.max(rect.top + rect.height, target.rect.top + target.rect.height) + SPILL);
  return { left, top, width: right - left, height: bottom - top };
}

export type SourceBlocks = {
  /** 换成了原文的那几段。 */
  shown: ReadonlySet<string>;
  can: (target: ReaderTextHoverTarget | null) => boolean;
  toggle: (itemId: string) => void;
};

/** 一页记一份：翻远了这一页卸掉，回来又是译文。 */
export function useSourceBlocks(on: boolean, page: { number: number; width: number; height: number }): SourceBlocks {
  const ctx = useReaderContext();
  const [shown, setShown] = useState<ReadonlySet<string>>(() => new Set());
  // 开着左边那一栏原文、只有原文时用不着。
  const usable = on && Boolean(ctx?.loadSourcePdf) && ctx?.editShowsSource === true;
  const metadata = ctx?.readerMetadata ?? null;
  const toggle = useCallback((itemId: string) => setShown((now) => {
    const next = new Set(now);
    if (!next.delete(itemId)) next.add(itemId);
    return next;
  }), []);
  const can = (target: ReaderTextHoverTarget | null) => usable && Boolean(target && sourceBlockRect(target, metadata, page));
  return { shown: usable ? shown : EMPTY, can, toggle };
}

const EMPTY: ReadonlySet<string> = new Set();

export function SourceBlocksLayer({ blocks, targets, page }: {
  blocks: SourceBlocks;
  targets: readonly ReaderTextHoverTarget[];
  page: { number: number; width: number; height: number };
}): ReactElement | null {
  const ctx = useReaderContext();
  const load = ctx?.loadSourcePdf;
  const any = blocks.shown.size > 0;
  const [pdf, setPdf] = useState<RegionPdfDocument | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!any || !load) return undefined;
    let alive = true;
    setFailed(false);
    void load().then((document) => {
      if (!alive) return;
      setPdf(document);
      setFailed(!document);
    });
    return () => { alive = false; };
  }, [any, load]);
  if (!any) return null;
  return (
    <div className="reader-source-blocks">
      {targets.filter(({ itemId }) => blocks.shown.has(itemId)).map((target) => {
        const rect = sourceBlockRect(target, ctx?.readerMetadata ?? null, page);
        if (!rect) return null;
        const region: Pick<ReaderRegion, "source"> = target.highlight.region;
        return (
          <div key={target.itemId} className="reader-source-block" data-reader-source-id={target.itemId} style={rect}>
            {pdf ? (
              <RegionCanvas
                pdf={pdf}
                page={page.number}
                region={{ left: rect.left / page.width, top: rect.top / page.height, width: rect.width / page.width, height: rect.height / page.height }}
                cssWidth={rect.width}
                label={region.source.text || "这一段的原文"}
              />
            ) : failed ? <p className="reader-region-canvas-error">原文没读出来，再点一次试试。</p> : null}
          </div>
        );
      })}
    </div>
  );
}
