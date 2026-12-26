// 左栏（搜索 / 书签 / 待改；目录 2026-11-28 挪去书页区左缘的 ReaderToc，从 ReaderAppReactPdf 拆出，2026-11-27；状态在 use-reader-finder）。
// 2026-11-28 起开关在顶栏左段（ReaderFinderToggles 由阅读页摆），这里只画中间工作区里的那一栏；
// 待处理的数据和 N / Shift+N 也由阅读页拿（useReaderIssueNav），右上角「⋯」里的「译文待改」和这里的列表用同一份。
import type { ReactElement } from "react";

import { ReaderFinder } from "../components/react-pdf/ReaderFinder.js";
import { ReaderBookmarkList, ReaderIssueList, ReaderJumpList } from "../components/react-pdf/ReaderSidebarLists.js";
import { useReaderContext, useReaderHudContext } from "../components/react-pdf/reader-context.js";
import { useReaderContributions } from "../extensions/registry.js";
import type { ReaderIssueNav } from "../hooks/use-reader-issues.js";
import type { ReaderFinderState } from "./use-reader-finder.js";
import type { PdfOutlineNode } from "../pdf/pdf-outline.js";
import type { JumpJournal } from "./use-jump-journal.js";

export function ReaderFinderArea({ state, bookmarkScope, issues, journal, outline }: {
  state: ReaderFinderState;
  /** 书签按这本书存（和阅读位置同一个 scope）；空的就没有「书签」页签。 */
  bookmarkScope: string;
  /** 待处理（阅读页拿的那一份）；没有就没有这个页签。 */
  issues: ReaderIssueNav;
  /** 足迹：「去过」页签列它（2026-11-30）。 */
  journal: JumpJournal;
  /** PDF 目录：「去过」里写那一页在哪一节。 */
  outline: readonly PdfOutlineNode[];
}): ReactElement | null {
  const { finder, setFinder, findQuery, setFindQuery, findTerm, findFocus, jumpFromFinder, jumpToPageFromFinder, pinned } = state;
  const ctx = useReaderContext();
  const hud = useReaderHudContext();
  const currentPage = hud?.currentPage ?? 1;
  const issueCount = issues.issues.length;
  const noteList = useReaderContributions().find(({ contribution }) => contribution.noteList)?.contribution.noteList;
  return (
    <>
      {finder ? (
        <ReaderFinder
          tab={finder}
          onTab={setFinder}
          onClose={() => setFinder(null)}
          onJump={jumpFromFinder}
          query={findQuery}
          onQuery={setFindQuery}
          term={findTerm}
          focusSignal={findFocus}
          pinned={pinned}
          bookmarkPane={bookmarkScope ? (
            <ReaderBookmarkList
              scope={bookmarkScope}
              regions={ctx?.regions}
              currentPage={currentPage}
              numPages={hud?.numPages ?? 0}
              onJumpPage={jumpToPageFromFinder}
            />
          ) : undefined}
          visitedPane={journal.history.visited.length ? (
            <ReaderJumpList
              visited={journal.history.visited}
              outline={outline}
              currentPage={currentPage}
              onVisit={(place) => {
                journal.mark("去过");
                journal.restore(place);
              }}
            />
          ) : undefined}
          issuesPane={issueCount ? <ReaderIssueList nav={issues} /> : undefined}
          issueCount={issueCount}
          notes={noteList ? { count: noteList.count, open: noteList.search } : undefined}
        />
      ) : null}
    </>
  );
}
