// 翻译过程直播画在书页上的一层（2026-11-30）：原文每一段一个状态框（排队、交给模型、出字、重交、审校、拿不准、保留原文、落定），
// 出字时译文在那一段上逐字打出来，审校改的字划掉换新；页角小环按「读版面 → 翻译 → 审校 → 排版」转；点框上的小签看「这一段的经历」。
import { useEffect, useRef, useState, type CSSProperties, type ReactElement } from "react";
import { Button } from "@retainpdf/ui";
import { CloseIcon, ITEM_ICON } from "@retainpdf/icons";

import type { ReaderLiveTranslationLayoutBlock, ReaderLiveTranslationLayoutPage } from "../contracts/live-translation.js";
import { pageProgress, TRACE_STEP_NAMES, type TraceItem, type TraceItemStatus } from "./trace-state.js";
import { useTracePage, type TraceStore } from "./use-translation-trace.js";
import { useTypewriter } from "./typewriter.js";

const TAG: Record<TraceItemStatus, string> = {
  queued: "",
  skipped: "不用翻",
  sent: "交给模型",
  drafting: "出字中",
  translated: "译好了",
  retry: "重交",
  reviewing: "审校中",
  done: "落定",
  kept: "保留原文",
};

/** 框里要不要盖上译文（出字、译好了、审校中都盖；重交时有字也盖着）。 */
function showsDraft(item: TraceItem): boolean {
  return Boolean(item.draft) && (item.status === "drafting" || item.status === "translated" || item.status === "reviewing" || item.status === "retry");
}

function Draft({ item, fontPx }: { item: TraceItem; fontPx: number }): ReactElement {
  const edit = item.edits[item.edits.length - 1];
  const typed = useTypewriter(item.draft, !edit);
  const style = { fontSize: `${fontPx}px` } as CSSProperties;
  if (edit && item.draft.includes(edit.after)) {
    const at = item.draft.indexOf(edit.after);
    return (
      <div className="reader-trace-draft" style={style}>
        {item.draft.slice(0, at)}
        <del>{edit.before}</del>
        <ins>{edit.after}</ins>
        {item.draft.slice(at + edit.after.length)}
        <span className="reader-trace-reason">{edit.reason}</span>
      </div>
    );
  }
  return <div className="reader-trace-draft" style={style}>{typed}{typed !== item.draft ? <span className="reader-trace-caret" aria-hidden /> : null}</div>;
}

/** 「这一段的经历」：一条竖的时间线。 */
function ItemCard({ item, onClose }: { item: TraceItem; onClose: () => void }): ReactElement {
  const start = item.history[0]?.ts ?? 0;
  return (
    <div className="reader-trace-card reader-floating-surface" role="dialog" aria-label="这一段的经历" onPointerDown={(event) => event.stopPropagation()}>
      <div className="reader-trace-card-head">
        <span>这一段的经历</span>
        <Button className="reader-trace-icon" aria-label="收起" title="收起" onClick={onClose}><CloseIcon {...ITEM_ICON} aria-hidden /></Button>
      </div>
      <ol className="reader-trace-timeline">
        {item.history.map((entry, index) => (
          <li key={index} data-tone={entry.tone}>
            <span className="reader-trace-when">{`${((entry.ts - start) / 1000).toFixed(1)}s`}</span>
            <span>{entry.text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Ring({ store, pageIdx }: { store: TraceStore; pageIdx: number }): ReactElement | null {
  const page = useTracePage(store, pageIdx);
  if (!page) return null;
  const { done, active } = pageProgress(page);
  const steps = ["ocr", "translate", "review", "render"] as const;
  const label = done === 4 ? "这一页翻完了" : active ? `这一页正在${TRACE_STEP_NAMES[active]}` : `这一页走完 ${done} 步`;
  return (
    <div className="reader-trace-ring" title={label} aria-label={label} data-complete={done === 4 ? "true" : undefined}>
      <svg viewBox="0 0 24 24" aria-hidden>
        {steps.map((step, index) => {
          const state = page.steps[step];
          // 四段弧，每段 90° 留 12° 空。
          const from = (index * 90 + 6 - 90) * (Math.PI / 180);
          const to = (index * 90 + 84 - 90) * (Math.PI / 180);
          const d = `M ${12 + 9 * Math.cos(from)} ${12 + 9 * Math.sin(from)} A 9 9 0 0 1 ${12 + 9 * Math.cos(to)} ${12 + 9 * Math.sin(to)}`;
          return <path key={step} d={d} data-step={state ?? "idle"} />;
        })}
      </svg>
      <span>{done === 4 ? "✓" : pageIdx + 1}</span>
    </div>
  );
}

function Block({ block, item, scale, open, onOpen }: {
  block: ReaderLiveTranslationLayoutBlock;
  item: TraceItem | undefined;
  scale: number;
  open: boolean;
  onOpen: (id: string | null) => void;
}): ReactElement {
  const [x0, y0, x1, y1] = block.bbox;
  const status = item?.status ?? "queued";
  const style = { left: x0 * scale, top: y0 * scale, width: (x1 - x0) * scale, height: (y1 - y0) * scale } as CSSProperties;
  const fontPx = Math.max(8, (block.typography?.font_size_pt ?? 10) * scale * 0.92);
  return (
    <div className="reader-trace-block" data-state={status} data-batch={item?.batch ?? undefined} style={style}>
      {item && showsDraft(item) ? <Draft item={item} fontPx={fontPx} /> : null}
      {item && status !== "queued" ? (
        <Button className="reader-trace-tag" data-state={status} aria-expanded={open} onClick={() => onOpen(open ? null : item.id)} title="看这一段的经历">
          {status === "skipped" && item.note ? `${TAG.skipped} · ${item.note}` : TAG[status]}
        </Button>
      ) : null}
      {item?.doubt ? <span className="reader-trace-doubt" title={`拿不准：${item.doubt}`} aria-label={`拿不准：${item.doubt}`} /> : null}
      {open && item ? <ItemCard item={item} onClose={() => onOpen(null)} /> : null}
    </div>
  );
}

/** 一页上的过程层。layoutPage 是这一页的版面（段的位置，PDF 点、左上角起）。 */
export function TracePageLayer({ store, layoutPage, page, width }: {
  store: TraceStore;
  layoutPage: ReaderLiveTranslationLayoutPage | undefined;
  page: number;
  width: number;
}): ReactElement | null {
  const pageIdx = page - 1;
  const tracePage = useTracePage(store, pageIdx);
  const [open, setOpen] = useState<string | null>(null);
  // 挂上以前就有的效果不再放（翻回这一页时不重放一遍）。
  const shownFx = useRef(store.get().fxSeq);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(null); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  if (!layoutPage) return null;
  const scale = width / layoutPage.width;
  const blocks = new Map(layoutPage.blocks.map((block) => [block.item_id, block]));
  return (
    <div className="reader-trace-layer" data-page={page}>
      {layoutPage.blocks.map((block) => (
        <Block key={block.item_id} block={block} item={tracePage?.items[block.item_id]} scale={scale} open={open === block.item_id} onOpen={setOpen} />
      ))}
      {(tracePage?.fx ?? []).filter((fx) => fx.id > shownFx.current).map((fx) => {
        const block = blocks.get(fx.itemId);
        if (!block) return null;
        return (
          <span key={fx.id} className="reader-trace-fx" data-kind={fx.kind} style={{ left: block.bbox[2] * scale, top: block.bbox[1] * scale }}>
            {fx.kind === "term" ? `+ ${fx.text}` : `改：${fx.text}`}
          </span>
        );
      })}
      <Ring store={store} pageIdx={pageIdx} />
    </div>
  );
}
