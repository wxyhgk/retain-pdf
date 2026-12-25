// 底栏（2026-11-28 起三行壳层的最下面一行：全宽、实占位、任何模式都不变形，不再浮在书页上、不再往下翻时收起）：
// - 左：给这一页加书签、改了译文还没排进 PDF 的提示（leftSlot）；
// - 中：页码（可点跳转）、双页、深色文档、缩放 −/百分比/+；
//   双页 12-03 从顶上模式切换旁挪到这里（用户：「双页阅读是放在底部的」，排版的开关和深色、缩放放一起）。
// - 右：书页工具（toolsSlot：画笔 ▾、截图）、快捷键（?）。
// 一行放不下时（use-bar-fit.ts 量）双页、书本、深色、截图、快捷键收进右边的「更多」，手机竖着缩放也收进去（12-25）。
// 搜索、书签列表、待处理在左栏（ReaderFinder）；提问、Markdown、对比版本在顶栏右边。

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@retainpdf/ui";
import { BAR_ICON, BookIcon, DocDarkIcon, DocDarkOnIcon, HelpIcon, NextIcon, PrevIcon, SpreadIcon, ZoomInIcon, ZoomOutIcon } from "@retainpdf/icons";
import {
  readerViewportWidth,
  READER_ZOOM_DEFAULT,
  READER_ZOOM_MAX,
  READER_ZOOM_MIN,
  defaultZoomForMode,
  stepReaderZoom,
  zoomToDisplayPercent,
  type ReaderZoomMode,
} from "../../pdf/reader-zoom.js";
import { clampPageNumber } from "../../pdf/scroll-to-page.js";
import { ReaderShortcutsHelp } from "./ReaderShortcutsHelp.js";
import { ReaderBookmarkControl } from "./ReaderBookmarkControl.js";
import { useReaderContext, useReaderHudContext } from "./reader-context.js";
import { ReaderBarItem, ReaderBarMore } from "./ReaderBarMore.js";
import { ReaderBarPart } from "./ReaderBarTools.js";
import { useBarFit } from "./use-bar-fit.js";

export type ReaderZoomHudProps = {
  /** 以下显示值缺省时从 reader context / hud context 取 */
  userZoom?: number;
  onZoomChange?: (zoom: number) => void;
  currentPage?: number;
  numPages?: number;
  onGoToPage?: (page: number) => void;
  /** 点百分比时重置到该模式默认缩放 */
  mode?: ReaderZoomMode | string;
  modeControls?: ReactNode;
  /** 书签按这本书存（和阅读位置同一个 scope）；不给就不显示书签。 */
  bookmarkScope?: string;
  /** 页码后面放的按钮（宿主自己加；阅读页不放，搜索在左栏）。 */
  searchSlot?: ReactNode;
  /** 左边最前面、书签前面（阅读页：搜索——打开左栏，2026-11-28 从顶栏左边挪下来）。 */
  startSlot?: ReactNode;
  /** 左边书签后面（阅读页：改了译文还没排进 PDF 的提示）。 */
  leftSlot?: ReactNode;
  /** 手机竖着（最紧一档）时书签后面那颗「提问」：右边竖条那时收成了小把手，最常用的不该多点一下（2026-12-25 用户：要）。 */
  askSlot?: ReactNode;
  /** 右边快捷键前面（阅读页：ReaderBarTools place="bottom"，画笔 ▾、截图）。 */
  toolsSlot?: ReactNode;
  /** 双页开关（2026-12-03）：available=false 是「对照」（已经是两栏，按钮变灰）；fits=false 是阅读区太窄，开着也照单页排。 */
  spread?: ReaderHudSpread | null;
  /** 「书本」开关；开着时缩放按书算（100% 是整本刚好放下）。 */
  book?: ReaderHudBook | null;
};

/** pageTo：眼前右边那一页；shut：书合着；onTurn：往前、往后翻一页；tray：立在中间的那排笔（book/BookTray）。 */
export type ReaderHudBook = { pageTo: number; shut: boolean; onTurn: (dir: 1 | -1) => void; tray?: ReactNode; on: boolean; available: boolean; zoom: number; onToggle: () => void; onZoom: (dir: 1 | -1) => void; onZoomReset: () => void };

export type ReaderHudSpread = { on: boolean; fits: boolean; available: boolean; onToggle: () => void };

function spreadTitle(spread: ReaderHudSpread): string {
  if (!spread.available) return "双页：对照已经是两栏，切到原文或译文再用";
  if (!spread.on) return "双页：一行放两页（S）";
  return spread.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）";
}

export function ReaderZoomHud(props: ReaderZoomHudProps) {
  const ctx = useReaderContext();
  const hud = useReaderHudContext();
  const { mode = "compare", modeControls } = props;
  const userZoom = props.userZoom ?? ctx?.userZoom ?? READER_ZOOM_DEFAULT;
  const onZoomChange = props.onZoomChange ?? ctx?.onZoomChange ?? (() => {});
  const currentPage = props.currentPage ?? hud?.currentPage ?? 1;
  const numPages = props.numPages ?? hud?.numPages ?? 0;
  const onGoToPage = props.onGoToPage ?? ctx?.goToPage;
  // zoom 本身就是「占阅读区全宽的比例」：0.5→50%，1→100%
  const book = props.book?.on ? props.book : null;
  const percent = book ? Math.round(book.zoom * 100) : zoomToDisplayPercent(userZoom);
  const canZoomOut = book ? !book.shut && book.zoom > 0.86 : userZoom > READER_ZOOM_MIN + 0.001;
  const canZoomIn = book ? !book.shut && book.zoom < 3.99 : userZoom < READER_ZOOM_MAX - 0.001;
  const resetZoom = defaultZoomForMode(mode, readerViewportWidth());
  // 窄屏单栏的默认是铺满（见 reader-zoom.ts 的 READER_NARROW_VIEWPORT_PX）。
  const resetLabel = book ? "恢复整本刚好放下" : resetZoom >= READER_ZOOM_MAX ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）";

  const bar = useRef<HTMLElement | null>(null);
  const help = useRef<HTMLDivElement | null>(null);
  const fit = useBarFit(bar, book ? "book" : "pages");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(`${currentPage}`);

  useEffect(() => {
    if (!editing) {
      setDraft(`${Math.min(Math.max(currentPage, 1), Math.max(numPages, 1))}`);
    }
  }, [currentPage, numPages, editing]);

  const commitPage = () => {
    setEditing(false);
    if (!onGoToPage || numPages <= 0) {
      return;
    }
    const parsed = Number(`${draft}`.trim());
    onGoToPage(clampPageNumber(parsed, numPages));
  };

  // 排版和显示的开关、缩放：平时在中间那组，放不下时原样搬进「更多」。
  const spreadNote = props.spread && !props.spread.available ? "对照已经是两栏" : props.spread?.on && !props.spread.fits && !book ? "这里太窄，先照单页排" : undefined;
  const pick = (act: () => void, close?: () => void) => () => { act(); close?.(); };
  const display = (close?: () => void) => (ctx?.toggleDocDark || props.spread || props.book ? (
        <div className="reader-react-hud-group" aria-label="显示">
          {props.spread ? (
            <ReaderBarItem
              name={close ? "双页" : undefined}
              note={spreadNote}
              className="reader-react-hud-btn reader-react-hud-spread"
              aria-pressed={props.spread.on && props.spread.available && !book ? "true" : "false"}
              aria-label="双页"
              title={book ? "双页：换回上下滚，一行放两页（S）" : spreadTitle(props.spread)}
              disabled={!props.spread.available}
              onClick={pick(props.spread.onToggle, close)}
            >
              <SpreadIcon {...BAR_ICON} aria-hidden />
            </ReaderBarItem>
          ) : null}
          {props.book ? (
            <ReaderBarItem
              name={close ? "书本" : undefined}
              note={props.book.available ? undefined : "对照已经是两栏"}
              className="reader-react-hud-btn reader-react-hud-book"
              aria-pressed={book ? "true" : "false"}
              aria-label="书本"
              title={props.book.available ? (book ? "书本：开着，再点一下换回上下滚" : "书本：摊开的书，抓着页角翻") : "书本：对照已经是两栏，切到原文或译文再用"}
              disabled={!props.book.available}
              onClick={pick(props.book.onToggle, close)}
            >
              <BookIcon {...BAR_ICON} aria-hidden />
            </ReaderBarItem>
          ) : null}
          {ctx?.toggleDocDark ? (
          <ReaderBarItem
            name={close ? "深色文档" : undefined}
            note={book ? "书本里还不能用" : undefined}
            className="reader-react-hud-btn reader-react-hud-doc-dark"
            aria-pressed={ctx.docDark ? "true" : "false"}
            aria-label={ctx.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字"}
            title={book ? "深色文档：书本里还不能用" : ctx.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）"}
            disabled={Boolean(book)}
            onClick={pick(ctx.toggleDocDark, close)}
          >
            {ctx.docDark ? <DocDarkOnIcon {...BAR_ICON} aria-hidden /> : <DocDarkIcon {...BAR_ICON} aria-hidden />}
          </ReaderBarItem>
          ) : null}
        </div>
  ) : null);
  const zoomKeys = (
      <div className="reader-react-hud-group" aria-label="缩放">
        <button
          type="button"
          className="reader-react-hud-btn"
          aria-label="缩小"
          disabled={!canZoomOut}
          onClick={() => (book ? book.onZoom(-1) : onZoomChange(stepReaderZoom(userZoom, -1)))}
        >
          <ZoomOutIcon {...BAR_ICON} aria-hidden />
        </button>
        <button
          type="button"
          className="reader-react-hud-btn reader-react-hud-zoom-label"
          aria-label={`${percent}%，点击${resetLabel}`}
          title={resetLabel}
          onClick={() => (book ? book.onZoomReset() : onZoomChange(resetZoom))}
        >
          {percent}%
        </button>
        <button
          type="button"
          className="reader-react-hud-btn"
          aria-label="放大"
          disabled={!canZoomIn}
          onClick={() => (book ? book.onZoom(1) : onZoomChange(stepReaderZoom(userZoom, 1)))}
        >
          <ZoomInIcon {...BAR_ICON} aria-hidden />
        </button>
      </div>
  );

  return (
    <footer className="reader-bottombar" ref={bar} data-reader-hud="true" data-fit={fit} data-reader-book-open={book ? "true" : undefined}>
      <div className="reader-bottombar-start">
        {props.startSlot}
        {props.bookmarkScope ? (
          <ReaderBookmarkControl
            scope={props.bookmarkScope}
            currentPage={currentPage}
            pageTo={book?.pageTo}
            numPages={numPages}
            regions={ctx?.regions}
          />
        ) : null}
        {fit > 1 ? props.askSlot : null}
        {props.leftSlot}
      </div>
      <div className="reader-bottombar-center">
      {modeControls ? <div className="reader-react-hud-group reader-react-hud-modes">{modeControls}</div> : null}
      <div className="reader-react-hud-group" aria-label="页码">
        {book ? (
          <Button className="reader-react-hud-btn reader-react-hud-turn" aria-label="往前翻" title={currentPage <= 1 ? "合上书（←）" : "往前翻（←）"} disabled={book.shut} onClick={() => book.onTurn(-1)}>
            <PrevIcon {...BAR_ICON} aria-hidden />
          </Button>
        ) : null}
        {editing ? (
          <form
            className="reader-react-hud-page-form"
            onSubmit={(event) => {
              event.preventDefault();
              commitPage();
            }}
          >
            <input
              className="reader-react-hud-page-input"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              aria-label="跳转到页码"
              value={draft}
              autoFocus
              onChange={(event) => setDraft(event.target.value.replace(/[^\d]/g, ""))}
              onBlur={commitPage}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  setEditing(false);
                  setDraft(`${currentPage}`);
                }
              }}
            />
            <span className="reader-react-hud-page-suffix">/ {numPages || "—"}</span>
          </form>
        ) : (
          <button
            type="button"
            className="reader-react-hud-page reader-react-hud-page-btn"
            aria-label={numPages > 0 ? `跳转页码，当前第 ${currentPage} 页，共 ${numPages} 页` : "页码"}
            title={numPages > 0 ? "点击输入页码跳转" : undefined}
            disabled={!onGoToPage || numPages <= 0}
            onClick={() => {
              if (!onGoToPage || numPages <= 0) return;
              setDraft(`${currentPage}`);
              setEditing(true);
            }}
          >
            {numPages > 0
              ? `${Math.min(currentPage, numPages)}${book && book.pageTo > currentPage ? `–${book.pageTo}` : ""} / ${numPages}`
              : "—"}
          </button>
        )}
        {book ? (
          <Button className="reader-react-hud-btn reader-react-hud-turn" aria-label="往后翻" title={book.shut ? "翻开（→）" : "往后翻（→）"} disabled={!book.shut && book.pageTo >= numPages} onClick={() => book.onTurn(1)}>
            <NextIcon {...BAR_ICON} aria-hidden />
          </Button>
        ) : null}
      </div>
      {book?.tray}
      {props.searchSlot ? <div className="reader-react-hud-group" aria-label="搜索">{props.searchSlot}</div> : null}
      {fit < 1 ? display() : null}
      {fit < 2 ? zoomKeys : null}
      </div>
      <div className="reader-bottombar-end">
        {fit ? <ReaderBarPart.Provider value={{ part: "bar" }}>{props.toolsSlot}</ReaderBarPart.Provider> : props.toolsSlot}
        {fit ? (
          <ReaderBarMore>
            {(close) => (
              <>
                {fit > 1 ? zoomKeys : null}
                {display(close)}
                <ReaderBarPart.Provider value={{ part: "more", close }}>{props.toolsSlot}</ReaderBarPart.Provider>
                <ReaderBarItem name="快捷键" className="reader-react-hud-btn" onClick={() => { close(); help.current?.querySelector("button")?.click(); }}>
                  <HelpIcon {...BAR_ICON} aria-hidden />
                </ReaderBarItem>
              </>
            )}
          </ReaderBarMore>
        ) : null}
        {/* 说明一直挂着：按 ? 随时打得开；放不下时只藏按钮（hud.css），从「更多」里开。 */}
        <div className="reader-react-hud-group reader-react-hud-help" aria-label="帮助" ref={help}>
          <ReaderShortcutsHelp />
        </div>
      </div>
    </footer>
  );
}

