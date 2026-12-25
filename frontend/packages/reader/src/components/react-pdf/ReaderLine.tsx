// 书页区底下的一条线（2026-12-25 用户：「合，按这版做」）：上下滚的书页只有它，顶上两颗胶囊、右缘竖条、底下三颗胶囊都不画
// （「书本」开着时照旧是它们：ReaderWorkspaceTabs、ReaderSideRail、ReaderZoomHud）。
// - 平时：正中「10 / 34」和上面一小截短横线；展开时短横线拉成整条细线，下面一行按钮（什么时候展开见 use-line-reveal.ts）。
//   左：返回、目录、搜索、书签 | 原文 对照 译文 | 双页、书本、深色 | 缩放；右：画笔、截图 | 面板 | 下载、快捷键。
// - 拿起画笔：线上立着那套笔，左边撤销、右边放下；笔在手里时线一直在。
// - 按住页码左右拖：换成带章节的尺子（ReaderRuler），松手跳过去。
// 一行放不下的收进「更多」（use-bar-fit.ts 的四档）；手机只留返回、当前看法、页码、画笔、「更多」，一直在。
// 翻译的进度、「翻译完成 · 看对照」、「重新排版」在书页区顶上居中一小条，有才画。
import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactElement, type ReactNode } from "react";
import { Button } from "@retainpdf/ui";
import { BAR_ICON, HelpIcon, OutlineIcon, SearchIcon, UndoIcon } from "@retainpdf/icons";

import { useReaderContributions } from "../../extensions/registry.js";
import type { PdfOutlineNode } from "../../pdf/pdf-outline.js";
import { InkToolRow } from "./InkTools.js";
import { ReaderBarItem, ReaderBarMore } from "./ReaderBarMore.js";
import { ReaderBarPart, ReaderBarTools } from "./ReaderBarTools.js";
import { ReaderBookmarkControl } from "./ReaderBookmarkControl.js";
import { ReaderDisplayToggles, ReaderZoomKeys, type ReaderHudBook, type ReaderHudSpread } from "./ReaderDisplayTools.js";
import { ReaderDownloadActions } from "./ReaderDownloadActions.js";
import { ReaderFinderToggles, type ReaderFinderTab } from "./ReaderFinder.js";
import { ReaderPageNumber } from "./ReaderPageNumber.js";
import { ReaderRuler } from "./ReaderRuler.js";
import { ReaderShortcutsHelp } from "./ReaderShortcutsHelp.js";
import { useReaderChapters } from "./ReaderTocMinimap.js";
import { isReaderWorkspaceDisabled, READER_WORKSPACES, ReaderLiveStrip, type ReaderWorkspaceMode, type ReaderWorkspaceTabsProps } from "./ReaderWorkspaceTabs.js";
import { useReaderContext, useReaderHudContext } from "./reader-context.js";
import type { ReaderAssistantPanel } from "./reader-assistant-types.js";
import { useBarFit } from "./use-bar-fit.js";
import { useLineReveal } from "./use-line-reveal.js";

/** 按住页码拖出这么远才换成尺子，手抖一下还是点。 */
const DRAG_PX = 5;
/** 拖完松手，这么久里的点击都算是拖的尾巴。 */
const CLICK_AFTER_MS = 350;

export type ReaderLineProps = ReaderWorkspaceTabsProps & {
  /** 书签按这本书存（和阅读位置同一个 scope）。 */
  bookmarkScope: string;
  spread: ReaderHudSpread;
  book: ReaderHudBook;
  /** 开着哪个面板。 */
  panel: ReaderAssistantPanel | null;
  /** 左栏（搜索、书签、待改）。 */
  finder: { open: ReaderFinderTab | null; onToggle: () => void; issueCount: number };
  /** 目录卡（书页区左缘）。 */
  toc: { open: boolean; onToggle: () => void; bookmarks: readonly PdfOutlineNode[] };
  /** 顶上那一小条里跟在进度后面的（改了译文还没排进 PDF）。 */
  notice?: ReactNode;
};

/** 窄的时候只写当前的看法，点一下换下一种（不能用的跳过去）。 */
export function nextWorkspace(mode: ReaderWorkspaceMode, disabled: (id: ReaderWorkspaceMode) => boolean): ReaderWorkspaceMode {
  const ids = READER_WORKSPACES.map(({ id }) => id);
  const at = ids.indexOf(mode);
  return [...ids.slice(at + 1), ...ids.slice(0, at)].find((id) => !disabled(id)) ?? mode;
}

export function ReaderLine(props: ReaderLineProps): ReactElement {
  const { mode, documentReady, onModeChange, liveTranslation = null, bookmarkScope, spread, book, finder, toc } = props;
  const ctx = useReaderContext();
  const hud = useReaderHudContext();
  const currentPage = hud?.currentPage ?? 1;
  const numPages = hud?.numPages ?? 0;
  const sourceViewOnly = props.sourceViewOnly ?? ctx?.sourceViewOnly ?? false;
  const chapters = useReaderChapters(toc.bookmarks);
  const ink = useReaderContributions().map((entry) => entry.contribution.book?.ink).find(Boolean) ?? null;
  const pens = ink?.tool ? ink : null;

  const line = useRef<HTMLElement | null>(null);
  const row = useRef<HTMLDivElement | null>(null);
  const help = useRef<HTMLDivElement | null>(null);
  const { open, tap } = useLineReveal(line, mode);
  const fit = useBarFit(row, pens ? "pens" : "line", "reader-line", 3);

  // 按住页码：拖出一点换成尺子；没拖就是点一下。
  const [drag, setDrag] = useState<{ from: number; start: number } | null>(null);
  const press = useRef<{ x: number } | null>(null);
  const dragged = useRef(false);
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const byTouch = useRef(false);
  const release = () => {
    press.current = null;
    // 松手后浏览器还会补一个 click（触屏上晚一点才来），那一下不算点页码。
    clearTimeout(settle.current);
    settle.current = setTimeout(() => { dragged.current = false; }, CLICK_AFTER_MS);
  };
  const pressing = {
    onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
      byTouch.current = event.pointerType !== "mouse";
      dragged.current = false;
      if (event.button || numPages < 2) return;
      press.current = { x: event.clientX };
      event.currentTarget.setPointerCapture?.(event.pointerId);
    },
    onPointerMove: (event: ReactPointerEvent<HTMLButtonElement>) => {
      if (!press.current || dragged.current || Math.abs(event.clientX - press.current.x) < DRAG_PX) return;
      dragged.current = true;
      setDrag({ from: press.current.x, start: Math.min(Math.max(currentPage, 1), numPages) });
    },
    onPointerUp: release,
    onPointerCancel: release,
  };
  const onPress = () => {
    if (dragged.current) return true;
    // 触屏收着时第一下只是展开；手机上那五样一直在，直接输。
    if (!byTouch.current || open || pens || fit > 2) return false;
    tap();
    return true;
  };

  const viewDisabled = (id: ReaderWorkspaceMode) => isReaderWorkspaceDisabled({ id, documentReady, sourceViewOnly, liveTranslationAvailable: Boolean(liveTranslation) });
  const next = nextWorkspace(mode, viewDisabled);
  const views = fit < 2 ? (
    <div className="reader-line-views" role="tablist" aria-label="阅读工作区">
      {READER_WORKSPACES.map(({ id, label }) => (
        <span key={id} className="reader-line-view-group">
          <Button
            className="reader-line-view"
            role="tab"
            aria-selected={mode === id}
            title={viewDisabled(id) ? `${label} 需要文档任务` : undefined}
            disabled={viewDisabled(id)}
            onClick={() => onModeChange(id)}
          >
            {label}
          </Button>
          {id === "compare" ? props.compareExtra : null}
        </span>
      ))}
    </div>
  ) : (
    <div className="reader-line-views" aria-label="阅读工作区">
      <Button
        className="reader-line-view"
        aria-selected
        aria-label={`现在看${READER_WORKSPACES.find(({ id }) => id === mode)?.label}，点一下换成${READER_WORKSPACES.find(({ id }) => id === next)?.label}`}
        disabled={next === mode}
        onClick={() => onModeChange(next)}
      >
        {READER_WORKSPACES.find(({ id }) => id === mode)?.label}
      </Button>
      {mode === "compare" ? props.compareExtra : null}
    </div>
  );
  const noToc = chapters.length ? undefined : "这本书没有目录";
  const tocItem = (close?: () => void) => (
    <ReaderBarItem
      name={close ? "目录" : undefined}
      note={noToc}
      className="reader-react-hud-btn"
      aria-label="目录"
      aria-pressed={toc.open}
      title={noToc ?? "目录"}
      disabled={Boolean(noToc)}
      data-toc-key=""
      onClick={() => { toc.onToggle(); close?.(); }}
    >
      <OutlineIcon {...BAR_ICON} aria-hidden />
    </ReaderBarItem>
  );
  const bookmark = (close?: () => void) => (
    <ReaderBookmarkControl scope={bookmarkScope} currentPage={currentPage} numPages={numPages} regions={ctx?.regions} close={close} />
  );
  const zoom = <ReaderZoomKeys mode={mode} />;

  return (
    <>
      <div className="reader-line-notice">
        <ReaderLiveStrip liveTranslation={liveTranslation} completion={props.completion} />
        {props.notice}
      </div>
      <footer
        className="reader-line"
        ref={line}
        data-reader-hud="true"
        data-fit={fit}
        data-open={open || pens || fit > 2 ? "true" : "false"}
        data-pens={pens ? "true" : undefined}
        data-ruler={drag ? "true" : undefined}
      >
        <span className="reader-line-rule" aria-hidden />
        {pens ? <div className="reader-line-pens" role="group" aria-label="画笔"><InkToolRow ink={pens} /></div> : null}
        <div className="reader-line-row" ref={row}>
          <div className="reader-line-start">
            {pens ? (
              <Button className="reader-react-hud-btn" aria-label="撤销" title="撤销（⌘Z）" onClick={pens.undo}>
                <UndoIcon {...BAR_ICON} aria-hidden />
              </Button>
            ) : (
              <>
                <div className="reader-line-group">
                  {props.start}
                  {fit < 3 ? tocItem() : null}
                  {fit < 3 ? <ReaderFinderToggles open={finder.open} onToggle={finder.onToggle} issueCount={finder.issueCount} /> : null}
                  {fit < 3 ? bookmark() : null}
                </div>
                {views}
                {fit < 1 ? <ReaderDisplayToggles spread={spread} book={book} /> : null}
                {fit < 2 ? zoom : null}
              </>
            )}
          </div>
          <div className="reader-line-center">
            <ReaderPageNumber currentPage={currentPage} numPages={numPages} onGoToPage={ctx?.goToPage} onPress={onPress} title="点一下输页码，按住左右拖着找" {...pressing} />
          </div>
          <div className="reader-line-end">
            {pens ? (
              <Button className="reader-line-view" aria-selected title="放下笔（Esc）" onClick={() => pens.setTool(null)}>放下</Button>
            ) : (
              <>
                <ReaderBarPart.Provider value={fit ? { part: "bar" } : null}><ReaderBarTools place="bottom" /></ReaderBarPart.Provider>
                {fit < 3 ? <ReaderBarTools place="side" active={props.panel} /> : null}
                {fit ? (
                  <ReaderBarMore>
                    {(close) => (
                      <ReaderBarPart.Provider value={{ part: "more", close }}>
                        {fit > 1 ? zoom : null}
                        {fit > 2 ? (
                          <>
                            {tocItem(close)}
                            <ReaderBarItem
                              name="搜索"
                              note={finder.issueCount ? `待改 ${finder.issueCount} 处` : undefined}
                              className="reader-react-hud-btn"
                              aria-pressed={Boolean(finder.open)}
                              onClick={() => { finder.onToggle(); close(); }}
                            >
                              <SearchIcon {...BAR_ICON} aria-hidden />
                            </ReaderBarItem>
                            {bookmark(close)}
                          </>
                        ) : null}
                        <ReaderDisplayToggles spread={spread} book={book} close={close} />
                        <ReaderBarTools place="bottom" />
                        {fit > 2 ? <ReaderBarTools place="side" active={props.panel} /> : null}
                        <ReaderDownloadActions />
                        <ReaderBarItem name="快捷键" className="reader-react-hud-btn" onClick={() => { close(); help.current?.querySelector("button")?.click(); }}>
                          <HelpIcon {...BAR_ICON} aria-hidden />
                        </ReaderBarItem>
                      </ReaderBarPart.Provider>
                    )}
                  </ReaderBarMore>
                ) : null}
              </>
            )}
            <div className="reader-line-group">
              {pens || fit ? null : <ReaderDownloadActions />}
              {/* 说明一直挂着：按 ? 随时打得开；放不下、拿着笔时只藏按钮（line.css）。 */}
              <div className="reader-react-hud-help" ref={help}><ReaderShortcutsHelp /></div>
            </div>
          </div>
        </div>
        {drag ? (
          <ReaderRuler
            from={drag.from}
            start={drag.start}
            pages={numPages}
            chapters={chapters}
            bookmarkScope={bookmarkScope}
            onDone={(page) => {
              setDrag(null);
              press.current = null;
              if (page !== null && page !== drag.start) ctx?.goToPage(page);
            }}
          />
        ) : null}
      </footer>
    </>
  );
}
