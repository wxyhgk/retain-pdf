// 底栏：浮在书页区底下，左、中、右三颗胶囊（2026-12-25 试过把工具放到四个角、手机收成一条线，用户看了又要回来）。
// - 左：搜索（打开左栏）、给这一页加书签、改了译文还没排进 PDF 的提示（leftSlot）；
// - 中：页码（可点跳转）、双页 / 书本 / 深色、缩放 −/百分比/+；「书本」开着时页码两边是往前、往后翻，后面立着那排笔；
// - 右：书页工具（toolsSlot：画笔 ▾、截图）、快捷键（?）。
// 一行放不下时（use-bar-fit.ts 量）双页、书本、深色、截图、快捷键收进右边的「更多」，手机竖着缩放也收进去；手机上没有章节书签，目录也在那里（12-25）。

import { useRef, type ReactNode } from "react";
import { Button } from "@retainpdf/ui";
import { BAR_ICON, HelpIcon, NextIcon, OutlineIcon, PrevIcon } from "@retainpdf/icons";
import type { PdfOutlineNode } from "../../pdf/pdf-outline.js";
import type { ReaderZoomMode } from "../../pdf/reader-zoom.js";
import { ReaderShortcutsHelp } from "./ReaderShortcutsHelp.js";
import { ReaderBookmarkControl } from "./ReaderBookmarkControl.js";
import { useReaderContext, useReaderHudContext } from "./reader-context.js";
import { ReaderBarItem, ReaderBarMore } from "./ReaderBarMore.js";
import { ReaderBarPart } from "./ReaderBarTools.js";
import { ReaderDisplayToggles, ReaderZoomKeys, type ReaderHudBook, type ReaderHudSpread } from "./ReaderDisplayTools.js";
import { ReaderPageNumber } from "./ReaderPageNumber.js";
import { useReaderChapters } from "./ReaderToc.js";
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
  /** 右边快捷键前面（阅读页：ReaderBarTools place="bottom"，截图）。 */
  toolsSlot?: ReactNode;
  /** 「更多」里的「目录」：叫出书页区左缘的目录卡（ReaderToc）。 */
  toc?: { open: boolean; bookmarks: readonly PdfOutlineNode[]; onToggle: () => void };
  /** 双页开关（2026-12-03）：available=false 是「对照」（已经是两栏，按钮变灰）；fits=false 是阅读区太窄，开着也照单页排。 */
  spread?: ReaderHudSpread | null;
  /** 「书本」开关；开着时缩放按书算（100% 是整本刚好放下）。 */
  book?: ReaderHudBook | null;
};

export type { ReaderHudBook, ReaderHudSpread } from "./ReaderDisplayTools.js";

const NO_BOOKMARKS: never[] = [];

export function ReaderZoomHud(props: ReaderZoomHudProps) {
  const ctx = useReaderContext();
  const hud = useReaderHudContext();
  const { mode = "compare", modeControls } = props;
  const currentPage = props.currentPage ?? hud?.currentPage ?? 1;
  const numPages = props.numPages ?? hud?.numPages ?? 0;
  const onGoToPage = props.onGoToPage ?? ctx?.goToPage;
  const book = props.book?.on ? props.book : null;
  const bar = useRef<HTMLElement | null>(null);
  const help = useRef<HTMLDivElement | null>(null);
  const fit = useBarFit(bar, book ? "book" : "pages");

  const noToc = !useReaderChapters(props.toc?.bookmarks ?? NO_BOOKMARKS).length;

  const zoomKeys = <ReaderZoomKeys mode={mode} userZoom={props.userZoom} onZoomChange={props.onZoomChange} book={props.book} />;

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
        <ReaderPageNumber currentPage={currentPage} pageTo={book?.pageTo} numPages={numPages} onGoToPage={onGoToPage} />
        {book ? (
          <Button className="reader-react-hud-btn reader-react-hud-turn" aria-label="往后翻" title={book.shut ? "翻开（→）" : "往后翻（→）"} disabled={!book.shut && book.pageTo >= numPages} onClick={() => book.onTurn(1)}>
            <NextIcon {...BAR_ICON} aria-hidden />
          </Button>
        ) : null}
      </div>
      {book?.tray}
      {props.searchSlot ? <div className="reader-react-hud-group" aria-label="搜索">{props.searchSlot}</div> : null}
      {fit < 1 ? <ReaderDisplayToggles spread={props.spread} book={props.book} /> : null}
      {fit < 2 ? zoomKeys : null}
      </div>
      <div className="reader-bottombar-end">
        {fit ? <ReaderBarPart.Provider value={{ part: "bar" }}>{props.toolsSlot}</ReaderBarPart.Provider> : props.toolsSlot}
        {fit ? (
          <ReaderBarMore>
            {(close) => (
              <>
                {fit > 1 ? zoomKeys : null}
                {props.toc ? (
                  <ReaderBarItem name="目录" note={noToc ? "这本书没有目录" : undefined} className="reader-react-hud-btn" aria-label="目录" aria-pressed={props.toc.open} disabled={noToc} data-toc-key="" onClick={() => { props.toc?.onToggle(); close(); }}>
                    <OutlineIcon {...BAR_ICON} aria-hidden />
                  </ReaderBarItem>
                ) : null}
                <ReaderDisplayToggles spread={props.spread} book={props.book} close={close} />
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

