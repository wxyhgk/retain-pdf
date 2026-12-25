// 手机上的旁注（2026-12-25「学者的边栏」第三步）：书页从说的那一行裂开，旁注写在缝里，点「合上」或点书页合回去。
//
// 书页是一整张画布加几层字，切不开：把这一页再抄一份，只露出缝下面的那一截，盖在原来的上面、往下挪一条缝的高度；
// 后面的页靠这一页的下边距让开。抄的那份只是看的（inert），点它就是合上，合上了再选字、点链接。
// 原来那页变了（画布画好、涂了黄、改了译文）跟着重抄。
import { useEffect, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { Button } from "@retainpdf/ui";

import { splitAt, textRows } from "./split-place.js";

/** 裂开、合上多久。和 page-split.css 里的一样。 */
export const SPLIT_MS = 240;
/** 号码那一行的字大约这么高：从它下面开始找缝。 */
const LINE = 9;
/** 裂开以后，上面的字至少留这么多、缝离底下那条线至少这么远。 */
const KEEP_ABOVE = 96;
const KEEP_BELOW = 84;

/** 自己画的、跟着手指走的几层不抄。 */
const SKIP = ".reader-margin, .reader-split, .reader-text-hover-layer";

function free(host: Element) {
  for (const canvas of host.querySelectorAll("canvas")) {
    // 宽高置 0，手机上马上还掉这块显存。
    canvas.width = 0;
    canvas.height = 0;
  }
  host.replaceChildren();
}

function copyPage(slot: Element, host: Element) {
  free(host);
  for (const child of slot.children) {
    if (child.matches(SKIP)) continue;
    const copy = child.cloneNode(true) as Element;
    const from = [child, ...child.querySelectorAll("canvas")].filter((element) => element instanceof HTMLCanvasElement);
    const to = [copy, ...copy.querySelectorAll("canvas")].filter((element) => element instanceof HTMLCanvasElement);
    to.forEach((canvas, index) => {
      if (from[index]?.width && from[index].height) canvas.getContext("2d")?.drawImage(from[index], 0, 0);
    });
    host.append(copy);
  }
}

export type SplitGap = { at: number; height: number };

export function PageSplit({ y, foot, height, kind, closing, children, onClose, onGap }: {
  /** 说的那一行多高、那一段到哪为止（0–1）；foot 的 x 是最后一行从哪开始。 */
  y: number;
  foot?: { x: number; y: number };
  /** 这一页多高（像素）。 */
  height: number;
  kind: string;
  closing: boolean;
  children: ReactNode;
  onClose: () => void;
  /** 缝在哪、多高：下面的号码跟着往下。null 是没有了。 */
  onGap: (gap: SplitGap | null) => void;
}): ReactElement {
  const host = useRef<HTMLDivElement | null>(null);
  const note = useRef<HTMLDivElement | null>(null);
  const below = useRef<HTMLDivElement | null>(null);
  const [at, setAt] = useState<number | null>(null);
  const [tall, setTall] = useState(0);
  const [frame, setFrame] = useState({ left: 0, width: 0 });
  const gap = closing ? 0 : tall;

  // 从哪裂开、露出来的书桌多宽：和书页区一样宽（手机上书页最大就是铺满，不会比它宽）。
  useLayoutEffect(() => {
    const slot = host.current?.parentElement;
    const stage = slot?.closest(".reader-stage");
    if (!slot || !stage) return;
    const from = foot ? foot.y * height : y * height + LINE;
    setAt(splitAt(textRows(slot, from), from, height));
    const page = slot.getBoundingClientRect();
    const area = stage.getBoundingClientRect();
    setFrame({ left: area.left - page.left, width: area.width });
  }, [y, foot?.y, height]); // eslint-disable-line react-hooks/exhaustive-deps

  // 旁注多高，缝就多高：公式排好、写着字变高了跟着变。
  useLayoutEffect(() => {
    const element = note.current;
    if (!element || at === null) return undefined;
    const read = () => setTall(element.offsetHeight);
    // 先按没裂开画一帧，再撑开。
    const start = requestAnimationFrame(read);
    if (typeof ResizeObserver === "undefined") return () => cancelAnimationFrame(start);
    const observer = new ResizeObserver(read);
    observer.observe(element);
    return () => {
      cancelAnimationFrame(start);
      observer.disconnect();
    };
  }, [at]);

  // 缝下面的那半页。
  useLayoutEffect(() => {
    const slot = host.current?.parentElement;
    const target = below.current;
    if (!slot || !target || at === null) return undefined;
    copyPage(slot, target);
    if (typeof MutationObserver === "undefined") return () => free(target);
    let queued = 0;
    const observer = new MutationObserver((changes) => {
      if (queued || changes.every(({ target: node }) => node === slot || (node instanceof Element ? node : node.parentElement)?.closest(SKIP))) return;
      queued = requestAnimationFrame(() => {
        queued = 0;
        copyPage(slot, target);
      });
    });
    observer.observe(slot, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class", "style", "width", "height"] });
    return () => {
      cancelAnimationFrame(queued);
      observer.disconnect();
      free(target);
    };
  }, [at]);

  // 后面的页让开，号码跟着走。
  const report = useRef(onGap);
  report.current = onGap;
  useLayoutEffect(() => {
    const slot = host.current?.parentElement;
    if (!slot || at === null) return;
    slot.style.marginBottom = `calc(var(--reader-sheet-gap, 12px) + ${gap}px)`;
    report.current({ at, height: gap });
  }, [at, gap]);
  useLayoutEffect(() => {
    const slot = host.current?.parentElement;
    return () => {
      slot?.style.removeProperty("margin-bottom");
      report.current(null);
    };
  }, []);

  // 缝露不全就滚上去一点，上面留几行字。
  const shown = at !== null && tall > 0 && !closing;
  useEffect(() => {
    if (!shown) return undefined;
    const timer = setTimeout(() => {
      const scroller = host.current?.closest(".reader-react-scroll-shell");
      const box = note.current?.getBoundingClientRect();
      if (!scroller || !box) return;
      const area = scroller.getBoundingClientRect();
      const hidden = box.bottom - (area.bottom - KEEP_BELOW);
      const room = box.top - area.top - KEEP_ABOVE;
      const by = room < 0 ? room : Math.min(hidden, room);
      if (by > 0 || room < 0) scroller.scrollBy({ top: by, behavior: "smooth" });
    }, SPLIT_MS);
    return () => clearTimeout(timer);
  }, [shown]);

  return (
    <div
      ref={host}
      className="reader-split"
      data-kind={kind}
      style={{ top: at ?? 0, visibility: at === null ? "hidden" : undefined }}
    >
      <div className="reader-split-gap" style={{ left: frame.left, width: frame.width, height: gap }}>
        <div
          ref={note}
          className="reader-split-note reader-margin-body"
          onPointerDown={(event) => event.stopPropagation()}
          onKeyDown={(event) => {
            if (event.key !== "Escape") return;
            event.stopPropagation();
            onClose();
          }}
        >
          {children}
          <Button className="reader-margin-word reader-split-close" onClick={onClose}>合上</Button>
        </div>
      </div>
      {foot ? <span className="reader-split-notch" data-flat={gap ? undefined : "true"} style={{ left: `calc(${foot.x * 100}% + 12px)` }} aria-hidden /> : null}
      <div className="reader-split-below" style={{ height: at === null ? 0 : height - at }} onClick={(event) => { event.stopPropagation(); onClose(); }}>
        <div ref={below} className="reader-split-copy" style={{ top: -(at ?? 0), height }} inert aria-hidden />
      </div>
    </div>
  );
}
