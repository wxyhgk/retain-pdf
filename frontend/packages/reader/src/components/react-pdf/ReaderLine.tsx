// 手机（窄的书页区）底下的一条线（2026-12-25 用户：「合，按这版做」）：返回、当前看法、页码、画笔、「更多」，一直在；别的都在「更多」里写着名字。
// 宽的时候工具在四个角上（ReaderCorners），「书本」开着时照旧是几颗胶囊（ReaderWorkspaceTabs、ReaderSideRail、ReaderZoomHud）。
// 拿起画笔：线上立着那套笔，左边撤销、右边放下。按住页码左右拖：换成带章节的尺子（ReaderRuler），松手跳过去。
// 翻译的进度、「翻译完成 · 看对照」、「重新排版」在书页区顶上居中一小条，有才画。
import { useRef, type ReactElement, type ReactNode } from "react";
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
import type { ReaderFinderTab } from "./ReaderFinder.js";
import { ReaderShortcutsHelp } from "./ReaderShortcutsHelp.js";
import { useReaderChapters } from "./ReaderToc.js";
import { isReaderWorkspaceDisabled, READER_WORKSPACES, ReaderLiveStrip, type ReaderWorkspaceMode, type ReaderWorkspaceTabsProps } from "./ReaderWorkspaceTabs.js";
import { useReaderContext, useReaderHudContext } from "./reader-context.js";
import type { ReaderAssistantPanel } from "./reader-assistant-types.js";
import { usePageRuler } from "./use-page-ruler.js";

/** 四个角（ReaderCorners）收的是同一份。 */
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
  toc: { open: boolean; onToggle: () => void; bookmarks: readonly PdfOutlineNode[]; onJumpPage: (page: number) => void; onJumpBlock: (itemId: string) => void };
  /** 顶上那一小条里跟在进度后面的（改了译文还没排进 PDF）。 */
  notice?: ReactNode;
};

/** 只写当前的看法，点一下换下一种（不能用的跳过去）。 */
export function nextWorkspace(mode: ReaderWorkspaceMode, disabled: (id: ReaderWorkspaceMode) => boolean): ReaderWorkspaceMode {
  const ids = READER_WORKSPACES.map(({ id }) => id);
  const at = ids.indexOf(mode);
  return [...ids.slice(at + 1), ...ids.slice(0, at)].find((id) => !disabled(id)) ?? mode;
}

const labelOf = (mode: ReaderWorkspaceMode) => READER_WORKSPACES.find(({ id }) => id === mode)?.label;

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
  const help = useRef<HTMLDivElement | null>(null);
  const { number, ruler } = usePageRuler({ currentPage, numPages, chapters, bookmarkScope, onGoToPage: ctx?.goToPage });
  const next = nextWorkspace(mode, (id) => isReaderWorkspaceDisabled({ id, documentReady, sourceViewOnly, liveTranslationAvailable: Boolean(liveTranslation) }));
  const noToc = chapters.length ? undefined : "这本书没有目录";

  return (
    <>
      <div className="reader-line-notice">
        <ReaderLiveStrip liveTranslation={liveTranslation} completion={props.completion} />
        {props.notice}
      </div>
      <footer className="reader-line" data-reader-hud="true" data-pens={pens ? "true" : undefined} data-ruler={ruler ? "true" : undefined}>
        {pens ? <div className="reader-line-pens" role="group" aria-label="画笔"><InkToolRow ink={pens} /></div> : null}
        <div className="reader-line-row reader-keys">
          <div className="reader-line-start">
            {pens ? (
              <Button className="reader-react-hud-btn" aria-label="撤销" title="撤销（⌘Z）" onClick={pens.undo}>
                <UndoIcon {...BAR_ICON} aria-hidden />
              </Button>
            ) : (
              <>
                {props.start}
                <div className="reader-line-views" aria-label="阅读工作区">
                  <Button className="reader-line-view" aria-selected aria-label={`现在看${labelOf(mode)}，点一下换成${labelOf(next)}`} disabled={next === mode} onClick={() => onModeChange(next)}>
                    {labelOf(mode)}
                  </Button>
                  {mode === "compare" ? props.compareExtra : null}
                </div>
              </>
            )}
          </div>
          <div className="reader-line-center">{number}</div>
          <div className="reader-line-end">
            {pens ? (
              <Button className="reader-line-view" aria-selected title="放下笔（Esc）" onClick={() => pens.setTool(null)}>放下</Button>
            ) : (
              <>
                <ReaderBarPart.Provider value={{ part: "bar" }}><ReaderBarTools place="bottom" /></ReaderBarPart.Provider>
                <ReaderBarMore>
                  {(close) => (
                    <ReaderBarPart.Provider value={{ part: "more", close }}>
                      <ReaderZoomKeys mode={mode} />
                      <ReaderBarItem name="目录" note={noToc} className="reader-react-hud-btn" aria-label="目录" aria-pressed={toc.open} disabled={Boolean(noToc)} data-toc-key="" onClick={() => { toc.onToggle(); close(); }}>
                        <OutlineIcon {...BAR_ICON} aria-hidden />
                      </ReaderBarItem>
                      <ReaderBarItem
                        name="搜索"
                        note={finder.issueCount ? `待改 ${finder.issueCount} 处` : undefined}
                        className="reader-react-hud-btn"
                        aria-pressed={Boolean(finder.open)}
                        onClick={() => { finder.onToggle(); close(); }}
                      >
                        <SearchIcon {...BAR_ICON} aria-hidden />
                      </ReaderBarItem>
                      <ReaderBookmarkControl scope={bookmarkScope} currentPage={currentPage} numPages={numPages} regions={ctx?.regions} close={close} />
                      <ReaderDisplayToggles spread={spread} book={book} close={close} />
                      <ReaderBarTools place="bottom" />
                      <ReaderBarTools place="side" active={props.panel} />
                      <ReaderDownloadActions />
                      <ReaderBarItem name="快捷键" className="reader-react-hud-btn" onClick={() => { close(); help.current?.querySelector("button")?.click(); }}>
                        <HelpIcon {...BAR_ICON} aria-hidden />
                      </ReaderBarItem>
                    </ReaderBarPart.Provider>
                  )}
                </ReaderBarMore>
              </>
            )}
            {/* 说明一直挂着：按 ? 随时打得开，按钮不画（line.css）。 */}
            <div className="reader-react-hud-help" ref={help}><ReaderShortcutsHelp /></div>
          </div>
        </div>
        {ruler}
      </footer>
    </>
  );
}
