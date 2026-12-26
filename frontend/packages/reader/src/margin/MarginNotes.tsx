// 页边的旁注（2026-12-25）：自己写的、问过的、做过的题，一页一起按高低编号，写在书页外侧的空白里。
// 每条露着头几行，一条细线牵到书上那一行（2026-12-25「学者版」，以前只有号码、鼠标过去才露字）；点开一条就地展开，别的让开。
// 外面放不下（对照、窄窗口）时号码退回书页边上，点了照旧弹出来；手机上书页从那一行裂开，写在缝里（PageSplit）。谁给的内容见 extensions/types.ts 的 ReaderMarginEntry。
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement, type RefObject } from "react";
import { flushSync } from "react-dom";
import { Button } from "@retainpdf/ui";

import type { ReaderContributions, ReaderPageLayer } from "../extensions/registry.js";
import type { ReaderMarginEntry } from "../extensions/types.js";
import { READER_PDF_PANE_CLASS } from "../pdf/reader-dom-contract.js";
import { isKept, marginEntries, marginOnPage } from "./margin-order.js";
import { inPlace, keepOnPage, marginSpace, measureMargin, placeAroundSplit, placeMargin, wirePath, type MarginSpace } from "./margin-place.js";
import { PageSplit, SPLIT_MS, type SplitGap } from "./PageSplit.js";

/** 号码那一行多高；中线对着书上那一行字。 */
const ROW = 22;
const ABOVE = 3;
/** 展开的一条下面空一点再排别的；收着的几条之间也空一点。 */
const AFTER_OPEN = 14;
const BETWEEN = 8;
/** 细线从书页的白边里起头，让开时在书页边上拐，到号码前停（两位数的号码早一点停）。 */
const WIRE = { start: -12, lane: 4, end: 21 };
const NONE = marginSpace(0);

function useMarginSpace(host: RefObject<HTMLElement | null>, width: number, names: boolean): MarginSpace {
  const [space, setSpace] = useState(NONE);
  useLayoutEffect(() => {
    const slot = host.current?.parentElement ?? null;
    const measure = () => setSpace((current) => {
      const next = measureMargin(slot, names);
      return next.room === current.room && next.side === current.side && next.width === current.width ? current : next;
    });
    measure();
    const pane = slot?.closest(`.${READER_PDF_PANE_CLASS}`);
    if (!pane || typeof ResizeObserver === "undefined") return undefined;
    // 当帧就改窄：晚一帧的话，栏变窄的那一下旁注把书页撑出横向滚动，底下的滚动条（ReaderPaneScrollbars）量到了就留在那里。
    const observer = new ResizeObserver(() => flushSync(measure));
    observer.observe(pane);
    return () => observer.disconnect();
  }, [host, width, names]);
  return space;
}

/** 展开的那条有多高：公式排好、写着字变高了，下面的跟着让。 */
function useHeight(open: string | null): [RefObject<HTMLDivElement | null>, number] {
  const body = useRef<HTMLDivElement | null>(null);
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    const element = body.current;
    if (!element) {
      setHeight(0);
      return undefined;
    }
    const read = () => setHeight(element.offsetHeight);
    read();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(read);
    observer.observe(element);
    return () => observer.disconnect();
  }, [open]);
  return [body, height];
}

/** 收着的每条有多高（露着头几行，长短不一）。 */
function useHeadHeights(host: RefObject<HTMLElement | null>, on: boolean): ReadonlyMap<string, number> {
  const [heights, setHeights] = useState<ReadonlyMap<string, number>>(() => new Map());
  const read = useRef(() => {});
  read.current = () => {
    if (!on) return;
    const next = new Map([...(host.current?.querySelectorAll<HTMLElement>("[data-margin-key] > .reader-margin-head") ?? [])].map((head) => [head.parentElement!.dataset.marginKey!, head.offsetHeight]));
    setHeights((current) => (current.size === next.size && [...next].every(([key, height]) => current.get(key) === height) ? current : next));
  };
  useLayoutEffect(() => { read.current(); });
  // 字体后来才到，行数会变。
  useEffect(() => { void document.fonts?.ready?.then(() => read.current()); }, []);
  return heights;
}

/** 合上时缝还要收一会儿：这一会儿照旧画着刚才那条。换开另一条不等。 */
function useLingering(open: ReaderMarginEntry | null): ReaderMarginEntry | null {
  const last = useRef<ReaderMarginEntry | null>(null);
  const [, redraw] = useState(0);
  if (open) last.current = open;
  const closing = !open && last.current !== null;
  useEffect(() => {
    if (!closing) return undefined;
    const timer = setTimeout(() => {
      last.current = null;
      redraw((count) => count + 1);
    }, SPLIT_MS + 20);
    return () => clearTimeout(timer);
  }, [closing]);
  return last.current;
}

/** 点在有旁注的那一行上：手机上号码小，点那一行也算。涂了黄的整段都算，别的只认头一行。 */
const TAP_LINE = 18;
function useLineTap(host: RefObject<HTMLElement | null>, on: boolean, entries: readonly ReaderMarginEntry[], height: number) {
  const now = useRef({ entries, height });
  now.current = { entries, height };
  useEffect(() => {
    const slot = host.current?.parentElement;
    if (!on || !slot) return undefined;
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element;
      if (target.closest("a, button, input, textarea, .reader-margin, .reader-split") || globalThis.getSelection?.()?.isCollapsed === false) return;
      const at = event.clientY - slot.getBoundingClientRect().top;
      const hit = now.current.entries.find(({ y, foot }) => at >= y * now.current.height - 2 && at <= Math.max(y * now.current.height + TAP_LINE, (foot?.y ?? 0) * now.current.height + 2));
      const open = now.current.entries.find((entry) => entry.open);
      if (!hit && !open) return;
      event.stopPropagation();
      if (hit && hit !== open) hit.toggle(true);
      else open?.toggle(false);
    };
    slot.addEventListener("click", onClick);
    return () => slot.removeEventListener("click", onClick);
  }, [host, on]);
}

export function MarginNotes({ entries, height, width, names = false, onListed }: {
  entries: readonly ReaderMarginEntry[];
  width: number;
  height: number;
  /** 右边尺子旁边写着重点的名字：让出一条。 */
  names?: boolean;
  /** 笔记单子开着：字都在单子里，页边只留号码，点号码在单子里指给你看。 */
  onListed?: (key: string) => void;
}): ReactElement {
  const host = useRef<HTMLDivElement | null>(null);
  const { room, side, width: wide } = useMarginSpace(host, width, names);
  const numbers = new Map(entries.filter(isKept).map(({ key }, index) => [key, index + 1]));
  const open = entries.find((entry) => entry.open) ?? null;
  const spread = room === "wide" ? open?.key ?? null : null;
  const [body, tall] = useHeight(spread);
  const heads = useHeadHeights(host, room === "wide");
  const split = room === "split";
  /** 鼠标停在哪一条上：钉在右边时只有它的线出来。 */
  const [over, setOver] = useState<string | null>(null);
  const written = useLingering(split ? open : null);
  const [gap, setGap] = useState<SplitGap | null>(null);
  useLineTap(host, split, entries, height);
  const tops = useMemo(() => {
    const boxes = entries.map(({ key, y }) => ({
      key,
      at: Math.max(0, Math.round(y * height) - ABOVE),
      height: key === spread ? Math.max(ROW, tall) + AFTER_OPEN : room === "wide" ? Math.max(ROW, heads.get(key) ?? ROW) + BETWEEN : ROW,
    }));
    const at = split && gap ? boxes.findIndex(({ key }) => key === written?.key) : -1;
    return gap && at >= 0 ? placeAroundSplit(boxes, { at: gap.at, gap: gap.height, open: at }) : spread ? placeMargin(boxes, spread) : keepOnPage(placeMargin(boxes), boxes, height);
  }, [entries, height, spread, tall, split, gap, written?.key, room, heads]);
  return (
    <>
    <div
      ref={host}
      className="reader-margin"
      role="group"
      aria-label="这一页的旁注"
      data-room={room}
      data-side={side}
      data-open={spread ? "true" : undefined}
      style={room === "wide" ? { width: wide } as CSSProperties : undefined}
    >
      {room === "wide" ? (
        <svg className="reader-margin-wires" aria-hidden>
          {entries.map(({ key, y }) => (
            <path key={key} data-open={key === spread ? "true" : undefined} data-over={key === over ? "true" : undefined} d={wirePath(y * height + ROW / 2 - ABOVE, (tops.get(key) ?? 0) + ROW / 2, { ...WIRE, end: WIRE.end - ((numbers.get(key) ?? 0) > 9 ? 7 : 0) })} />
          ))}
        </svg>
      ) : null}
      {entries.map((entry) => {
        const { key, kind, title, meta, label, away, toggle } = entry;
        // 单子里有的不在这里再写一遍，只留号码；刚起头的、正在问的、临时写出来的文献照旧写在页边。
        const listed = Boolean(onListed) && room !== "split" && isKept(entry) && !entry.fresh && !entry.stays;
        const expanded = entry.open && !listed && (inPlace(room) || !away);
        return (
          <div key={key} className="reader-margin-item" data-margin-key={key} data-kind={kind} data-open={expanded ? "true" : undefined} style={{ top: tops.get(key) }} onPointerEnter={() => setOver(key)} onPointerLeave={() => setOver(null)}>
            {isKept(entry) ? <Button
              className="reader-margin-head"
              aria-expanded={expanded}
              aria-label={label}
              title={room === "wide" ? undefined : label}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => (listed ? onListed!(key) : !inPlace(room) && away ? away() : toggle(!expanded))}
            >
              <span className="reader-margin-number">{numbers.get(key)}</span>
              {room === "wide" && !expanded && !listed ? <span className="reader-margin-line">{title}{meta ? <span className="reader-margin-meta">{meta}</span> : null}</span> : null}
            </Button> : null}
            {expanded && !split ? (
              <div
                ref={room === "wide" ? body : undefined}
                className="reader-margin-body"
                onPointerDown={(event) => event.stopPropagation()}
                onKeyDown={(event) => {
                  if (event.key !== "Escape") return;
                  event.stopPropagation();
                  toggle(false);
                }}
              >
                {entry.body(room !== "wide")}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
    {split && written ? (
      <PageSplit
        key={written.key}
        y={written.y}
        foot={written.foot}
        height={height}
        kind={written.kind}
        closing={!open}
        onClose={() => written.toggle(false)}
        onGap={setGap}
      >
        {written.body(false)}
      </PageSplit>
    ) : null}
    </>
  );
}

/** 几个扩展给的旁注合成一层；谁都没给就没有这一层。pinned：钉在右边，对照时两栏的都写在译文那一栏外面。 */
export function marginLayer(contributions: ReaderContributions, single: boolean, pinned = false): ReaderPageLayer[] {
  const all = marginEntries(contributions);
  if (!all.length) return [];
  const onListed = contributions.find(({ contribution }) => contribution.noteList?.open)?.contribution.noteList?.point;
  const names = !pinned && contributions.some(({ contribution }) => contribution.rulerNames);
  return [{
    id: "margin",
    render: ({ page, pane, width, height }) => {
      if (pinned && !single && pane === "source") return null;
      const here = marginOnPage(all, page, pane, single || pinned);
      return here.length ? <MarginNotes entries={here} width={width} height={height} names={names} onListed={onListed} /> : null;
    },
  }];
}
