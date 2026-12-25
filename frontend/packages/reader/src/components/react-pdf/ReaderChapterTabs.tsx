// 书页区左缘的章节书签（2026-12-25 用户定的「学者的边栏」第二步，换掉那排短横线）：像书口上贴的索引，一章一张小签，写着章号；
// 眼下这一章是黑的，竖着写章名。点一张翻到那一章；鼠标停在上面（或键盘 Tab 到）旁边出一张小条：这一章的全名和它的节，点了跳过去。
// 章很多时只有眼下前后几张写字，别的收成薄薄一片。书页挨着左缘（对照、放大）、「书本」里，整排收窄成一条边，鼠标过去才伸出来；手机上不画。
import { useId, useLayoutEffect, useMemo, useRef, useState, type FocusEvent, type ReactElement, type RefObject } from "react";
import { Button } from "@retainpdf/ui";

import { READER_PAGE_ATTR, READER_PDF_PANE_CLASS } from "../../pdf/reader-dom-contract.js";
import { chapterLabels } from "../../shared/content/chapter-label.js";
import type { ReaderTocChapter, ReaderTocNode } from "../../shared/content/reader-toc.js";
import { useReaderContext } from "./reader-context.js";

/** 多于这么多章，离得远的收成薄片；薄片最多画这么多，再多隔几章画一片。 */
export const TABS_ALL_NAMED = 16;
export const TABS_MOST = 40;
/** 眼下这一章前后几张照样写字。 */
const NEAR = 2;
/** 小签伸出来要这么宽，书页左边没有就收窄。 */
const TAB_ROOM = 32;
/** 小条离书页区上下边至少这么远。 */
const SLIP_EDGE = 12;

/** 画哪几张、哪几张写字。 */
export function chapterTabs(chapters: readonly ReaderTocChapter[], currentId: string | null) {
  const labels = chapterLabels(chapters.map(({ title }) => title));
  const at = chapters.findIndex(({ id }) => id === currentId);
  const dense = chapters.length > TABS_ALL_NAMED;
  const step = Math.ceil(chapters.length / TABS_MOST);
  return chapters.flatMap((chapter, index) => {
    const near = !dense || Math.abs(index - Math.max(at, 0)) <= NEAR;
    return near || index % step === 0 ? [{ chapter, ...labels[index]!, thin: !near, current: index === at }] : [];
  });
}

/** 书页左边放不下伸出来的小签；眼前没有书页（还在加载）也算放不下。 */
function useTight(host: RefObject<HTMLElement | null>, page: number): boolean {
  const context = useReaderContext();
  const [tight, setTight] = useState(true);
  useLayoutEffect(() => {
    const stage = host.current?.closest(".reader-stage");
    if (!stage) return undefined;
    const measure = () => {
      // 双页时这一页可能在右边：连前一页一起量，取最靠左的。
      const lefts = [page - 1, page]
        .flatMap((at) => [...stage.querySelectorAll(`.${READER_PDF_PANE_CLASS}[data-reader-visible="true"] [${READER_PAGE_ATTR}="${at}"]`)])
        .map((slot) => slot.getBoundingClientRect())
        .filter(({ width }) => width > 0)
        .map(({ left }) => left);
      setTight(!lefts.length || Math.min(...lefts) - stage.getBoundingClientRect().left < TAB_ROOM);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    // 缩放、换单双页、进出对照和「书本」，书页那一摞的大小都会变。
    const observer = new ResizeObserver(measure);
    for (const element of [stage, ...stage.querySelectorAll(`.${READER_PDF_PANE_CLASS}, .${READER_PDF_PANE_CLASS} > *`)]) observer.observe(element);
    return () => observer.disconnect();
  }, [host, page, context?.mountSource, context?.mountTranslated, context?.spread, context?.userZoom]);
  return tight;
}

export function ReaderChapterTabs({ chapters, current, page, tucked = false, onJump }: {
  chapters: readonly ReaderTocChapter[];
  current: { chapterId: string | null; nodeId: string | null };
  /** 眼下第几页（量书页左边还空多少）。 */
  page: number;
  /** 一直收着（「书本」的桌面左边摆着台灯、便签）。 */
  tucked?: boolean;
  onJump: (node: ReaderTocNode) => void;
}): ReactElement {
  const root = useRef<HTMLDivElement | null>(null);
  const slip = useRef<HTMLDivElement | null>(null);
  const slipId = useId();
  const tight = useTight(root, page) || tucked;
  const tabs = useMemo(() => chapterTabs(chapters, current.chapterId), [chapters, current.chapterId]);
  const [shownId, setShownId] = useState<string | null>(null);
  const shown = tabs.find(({ chapter }) => chapter.id === shownId) ?? null;

  // 小条的头和那张小签对齐；靠近上下边时往回挪，不伸出书页区。
  useLayoutEffect(() => {
    const box = slip.current;
    const tab = root.current?.querySelector<HTMLElement>(`[aria-describedby="${slipId}"]`);
    const stage = root.current?.closest(".reader-stage")?.getBoundingClientRect();
    if (!box || !tab || !stage || !root.current) return;
    const top = tab.getBoundingClientRect().top;
    const lowest = stage.bottom - SLIP_EDGE - box.offsetHeight;
    box.style.top = `${Math.round(Math.max(stage.top + SLIP_EDGE, Math.min(top, lowest)) - root.current.getBoundingClientRect().top)}px`;
  }, [shownId, slipId, tabs]);

  const onBlur = (event: FocusEvent) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setShownId(null);
  };
  const row = (node: ReaderTocNode, title: string) => (
    <Button
      key={node.id}
      className="reader-chapter-slip-row"
      data-reader-peek=""
      data-depth={Math.min(node.depth, 3)}
      aria-current={node.id === current.nodeId ? "location" : undefined}
      disabled={!node.itemId && node.page === null}
      onClick={() => onJump(node)}
    >
      <span>{title}</span>
      {node.page !== null ? <span className="reader-chapter-slip-page">{node.page}</span> : null}
    </Button>
  );

  return (
    <div
      ref={root}
      className="reader-chapter-tabs"
      data-tight={tight ? "true" : undefined}
      onPointerLeave={() => setShownId(null)}
      onBlur={onBlur}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !shownId) return;
        event.stopPropagation();
        setShownId(null);
      }}
    >
      <div className="reader-chapter-column" data-dense={tabs.some(({ thin }) => thin) ? "true" : undefined}>
        {tabs.map(({ chapter, mark, name, thin, current: isCurrent }) => (
          <Button
            key={chapter.id}
            className="reader-chapter-tab"
            data-reader-peek=""
            data-thin={thin ? "true" : undefined}
            aria-current={isCurrent ? "true" : undefined}
            aria-label={chapter.title}
            aria-describedby={chapter.id === shownId ? slipId : undefined}
            disabled={!chapter.itemId && chapter.page === null}
            onPointerEnter={(event) => { if (event.pointerType !== "touch") setShownId(chapter.id); }}
            onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) setShownId(chapter.id); }}
            onClick={() => onJump(chapter)}
          >
            {thin ? null : <span className="reader-chapter-mark">{mark}</span>}
            {isCurrent ? <span className="reader-chapter-name">{name}</span> : null}
          </Button>
        ))}
      </div>
      {shown ? (
        <div ref={slip} id={slipId} className="reader-chapter-slip">
          <div className="reader-chapter-slip-paper">
            {row(shown.chapter, shown.chapter.title)}
            {shown.chapter.children.map((child) => row(child, child.title))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
