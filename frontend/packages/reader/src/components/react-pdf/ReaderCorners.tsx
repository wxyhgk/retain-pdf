// 书页区四个角上的工具（2026-12-25 用户挑了「学者版」：「以这个为主，目前都挤到最下面了」）；上下滚的书页用它，手机是底下一条线（ReaderLine），
// 「书本」照旧是几颗胶囊。每个角管一件事：
// - 左上：返回、搜索、书签；正中：原文 对照 译文；右上：这本书上写过的——笔记、问答、考题，各有几条，今天该复习几题；
// - 左下：页码、怎么摆（双页、书本、深色、缩放）；右下：在书页上动手的（画笔、荧光笔、橡皮、截图），后面是 Markdown、白板、下载、快捷键。
// 书页两边空着（use-stage-room.ts 的 wide）时它们都在空白里，一直在，左边还写着目录；书页占满时（tight）顶上一行照旧，底下的往下读就收、只留页码，鼠标到底下再出来。
// 拿起画笔：右下角换成那套笔。按住页码左右拖：底下换成带章节的尺子。
import { useRef, type ReactElement } from "react";
import { Button } from "@retainpdf/ui";
import { BAR_ICON, OutlineIcon, UndoIcon } from "@retainpdf/icons";

import { useReaderContributions } from "../../extensions/registry.js";
import type { ReaderTocNode } from "../../shared/content/reader-toc.js";
import { InkToolRow } from "./InkTools.js";
import { ReaderBarTools } from "./ReaderBarTools.js";
import { ReaderBookmarkControl } from "./ReaderBookmarkControl.js";
import { ReaderContents } from "./ReaderContents.js";
import { ReaderDisplayToggles, ReaderZoomKeys } from "./ReaderDisplayTools.js";
import { ReaderDownloadActions } from "./ReaderDownloadActions.js";
import { ReaderFinderToggles } from "./ReaderFinder.js";
import type { ReaderLineProps } from "./ReaderLine.js";
import { ReaderShortcutsHelp } from "./ReaderShortcutsHelp.js";
import { useReaderChapters } from "./ReaderToc.js";
import { isReaderWorkspaceDisabled, READER_WORKSPACES, ReaderLiveStrip } from "./ReaderWorkspaceTabs.js";
import { useReaderContext, useReaderHudContext } from "./reader-context.js";
import { useLineReveal } from "./use-line-reveal.js";
import { usePageRuler } from "./use-page-ruler.js";

/** 右上角那几个字已经是它们的入口，右下角不再放一颗。 */
const IN_WORDS = ["ask", "annotations"];

/** 右上角：扩展登记在 "corner" 的，写成字、后面跟着有几条。 */
function CornerWords(): ReactElement | null {
  const items = useReaderContributions().flatMap(({ contribution }) => contribution.toolbarItems ?? []).filter(({ place }) => place === "corner");
  if (!items.length) return null;
  return (
    <div className="reader-corner reader-corner-words" role="group" aria-label="这本书上写过的">
      {items.map(({ key, label, title, count, pressed, onClick }) => (
        <Button key={key} className="reader-corner-word" data-word={key} aria-pressed={Boolean(pressed)} title={title} onClick={onClick}>
          {label}
          {count ? <span className="reader-corner-count">{count}</span> : null}
        </Button>
      ))}
    </div>
  );
}

export function ReaderCorners({ wide, title, contents, ...props }: ReaderLineProps & {
  /** 书页两边空着：一直在，左边写目录。 */
  wide: boolean;
  /** 书名，写在目录上面。 */
  title: string;
  /** 目录已经固定成一栏时不再写一份。 */
  contents: boolean;
}): ReactElement {
  const { mode, documentReady, onModeChange, liveTranslation = null, bookmarkScope, spread, book, finder, toc } = props;
  const ctx = useReaderContext();
  const hud = useReaderHudContext();
  const currentPage = hud?.currentPage ?? 1;
  const numPages = hud?.numPages ?? 0;
  const sourceViewOnly = props.sourceViewOnly ?? ctx?.sourceViewOnly ?? false;
  const chapters = useReaderChapters(toc.bookmarks);
  const ink = useReaderContributions().map((entry) => entry.contribution.book?.ink).find(Boolean) ?? null;
  const pens = ink?.tool ? ink : null;
  const host = useRef<HTMLDivElement | null>(null);
  const { open, tap } = useLineReveal(host, mode);
  const shown = wide || open || Boolean(pens);
  const { number, ruler } = usePageRuler({
    currentPage, numPages, chapters, bookmarkScope, onGoToPage: ctx?.goToPage,
    onTouch: () => {
      if (shown) return false;
      tap();
      return true;
    },
  });
  const noToc = chapters.length ? undefined : "这本书没有目录";
  const viewDisabled = (id: (typeof READER_WORKSPACES)[number]["id"]) => isReaderWorkspaceDisabled({ id, documentReady, sourceViewOnly, liveTranslationAvailable: Boolean(liveTranslation) });
  const jump = (node: ReaderTocNode) => {
    if (node.itemId) toc.onJumpBlock(node.itemId);
    else if (node.page !== null) toc.onJumpPage(node.page);
  };
  return (
    <div className="reader-corners" ref={host} data-reader-hud="true" data-form={wide ? "wide" : "tight"} data-open={shown ? "true" : "false"} data-pens={pens ? "true" : undefined} data-ruler={ruler ? "true" : undefined}>
      <div className="reader-line-notice">
        <ReaderLiveStrip liveTranslation={liveTranslation} completion={props.completion} />
        {props.notice}
      </div>
      <header className="reader-corners-top">
        <div className="reader-corner reader-keys">
          {props.start}
          {wide ? null : (
            <Button className="reader-react-hud-btn" aria-label="目录" aria-pressed={toc.open} title={noToc ?? "目录"} disabled={Boolean(noToc)} data-toc-key="" onClick={toc.onToggle}>
              <OutlineIcon {...BAR_ICON} aria-hidden />
            </Button>
          )}
          <ReaderFinderToggles open={finder.open} onToggle={finder.onToggle} issueCount={finder.issueCount} />
          <ReaderBookmarkControl scope={bookmarkScope} currentPage={currentPage} numPages={numPages} regions={ctx?.regions} />
        </div>
        <div className="reader-line-views" role="tablist" aria-label="阅读工作区">
          {READER_WORKSPACES.map(({ id, label }) => (
            <span key={id} className="reader-line-view-group">
              <Button className="reader-line-view" role="tab" aria-selected={mode === id} title={viewDisabled(id) ? `${label} 需要文档任务` : undefined} disabled={viewDisabled(id)} onClick={() => onModeChange(id)}>
                {label}
              </Button>
              {id === "compare" ? props.compareExtra : null}
            </span>
          ))}
        </div>
        <CornerWords />
      </header>
      {wide && contents ? <ReaderContents title={title} chapters={chapters} page={currentPage} onJump={jump} /> : null}
      <footer className="reader-corners-bottom">
        <div className="reader-corner reader-keys">
          <div className="reader-corner-page">{number}</div>
          <div className="reader-corner-rest">
            <ReaderDisplayToggles spread={spread} book={book} />
            <ReaderZoomKeys mode={mode} />
          </div>
        </div>
        <div className="reader-corner reader-keys">
          {pens ? (
            <>
              <Button className="reader-react-hud-btn" aria-label="撤销" title="撤销（⌘Z）" onClick={pens.undo}>
                <UndoIcon {...BAR_ICON} aria-hidden />
              </Button>
              <div className="reader-corner-pens" role="group" aria-label="画笔"><InkToolRow ink={pens} /></div>
              <Button className="reader-line-view" aria-selected title="放下笔（Esc）" onClick={() => pens.setTool(null)}>放下</Button>
            </>
          ) : (
            <>
              <ReaderBarTools place="bottom" corner />
              <ReaderBarTools place="side" active={props.panel} without={IN_WORDS} />
              <ReaderDownloadActions />
            </>
          )}
          {/* 说明一直挂着：按 ? 随时打得开；拿着笔时只藏按钮（corners.css）。 */}
          <div className="reader-react-hud-help"><ReaderShortcutsHelp /></div>
        </div>
        {ruler}
      </footer>
    </div>
  );
}
