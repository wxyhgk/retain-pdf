// 左上角（手机在「更多」里、「书本」在底栏左边）：「书签」（给当前页加 / 取消书签，按书存在本机，见 reader-bookmarks.ts；书签列表在左栏「书签」页签）。
// 2026-11-28 两条栏只用图标（@retainpdf/icons，名字在悬停里）。旁边的「收藏」2026-12-24 并进批注面板（annotations/）。

import { BAR_ICON, BookmarkIcon, BookmarkedIcon } from "@retainpdf/icons";

import { ReaderBarItem } from "./ReaderBarMore.js";
import { useReaderBookmarks } from "../../hooks/use-reader-bookmarks.js";
import type { ReaderRegion } from "../../shared/data/reader-regions.js";

export type ReaderBookmarkControlProps = {
  scope: string;
  currentPage: number;
  /** 书本摊开两页时，眼前右边那一页：两页里有一页夹了书签就算。 */
  pageTo?: number;
  numPages: number;
  regions?: readonly ReaderRegion[];
  /** 在「更多」里：一行，写名字；点了收起来。 */
  close?: () => void;
};

/** 书签图标：加过书签的页填实。 */
export function BookmarkMark({ filled }: { filled: boolean }) {
  return filled ? <BookmarkedIcon {...BAR_ICON} aria-hidden /> : <BookmarkIcon {...BAR_ICON} aria-hidden />;
}

export function ReaderBookmarkControl({ scope, currentPage, pageTo = currentPage, numPages, regions, close }: ReaderBookmarkControlProps) {
  const { bookmarks, toggle } = useReaderBookmarks(scope, regions);
  if (!scope || numPages <= 0) return null;
  const here = Math.min(Math.max(currentPage, 1), numPages);
  const mine = bookmarks.find((bookmark) => bookmark.page >= here && bookmark.page <= Math.max(here, pageTo));
  const marked = Boolean(mine);
  const page = mine?.page ?? here;

  return (
    <div className="reader-react-hud-group reader-bookmarks" aria-label="书签">
      <ReaderBarItem
        name={close ? (marked ? "取消书签" : "加书签") : undefined}
        className={`reader-react-hud-btn reader-bookmark-mark${marked ? " is-marked" : ""}`}
        aria-pressed={marked}
        aria-label={marked ? `取消第 ${page} 页的书签` : `给第 ${page} 页加书签`}
        title={marked ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）"}
        onClick={() => { toggle(page); close?.(); }}
      >
        <BookmarkMark filled={marked} />
      </ReaderBarItem>
    </div>
  );
}
