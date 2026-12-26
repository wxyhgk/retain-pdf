// 笔记面板的列表（2026-12-24）：一条流，按书页分段，换章的地方写一行章名。打开时停在正读的那一页附近；在书页上点了哪一条，滚到那一条。
import { useCallback, useEffect, useMemo, useRef, type ReactElement } from "react";
import { Button } from "@retainpdf/ui";

import type { ReaderMarginEntry } from "../extensions/types.js";
import { groupByPage, type ReaderAnnotation } from "../shared/content/reader-annotations.js";
import { groupByChapter, type RulerEntry } from "../shared/content/reader-ruler.js";
import type { ReaderTocChapter } from "../shared/content/reader-toc.js";
import type { AnnotationFocus } from "./annotations-state.js";
import { AnnotationItem, annotationWhere, type AnnotationItemProps } from "./AnnotationItem.js";
import { AskedItem } from "./AskedItem.js";

export function AnnotationList({ entries, chapters, margin, numbers, focus, editing, currentPage, startAtPage = true, onJumpPage, onOpen, versionId, ...item }: {
  entries: readonly RulerEntry[];
  chapters: readonly ReaderTocChapter[];
  margin: ReadonlyMap<string, ReaderMarginEntry>;
  numbers: ReadonlyMap<string, number>;
  focus: AnnotationFocus | null;
  editing: string | null;
  currentPage: () => number;
  /** 打开时停到正读的那页；上面有复习时不停，让它露着。 */
  startAtPage?: boolean;
  onJumpPage: (page: number) => void;
  onOpen: (entry: RulerEntry) => void;
  versionId: string | null;
} & Omit<AnnotationItemProps, "entry" | "where" | "active" | "editing" | "number" | "onJump">): ReactElement {
  const host = useRef<HTMLOListElement | null>(null);
  const groups = useMemo(() => groupByChapter(entries, chapters).flatMap(({ title, entries: inside }) => groupByPage(inside).map((group, index) => ({ ...group, chapter: index ? "" : title }))), [entries, chapters]);
  const firstGroups = useRef(groups);
  // 刚划的、刚点的那条要等它进了列表才滚得到。
  const focused = focus?.from === "page" ? focus : null;
  // 只在打开那一下停到正读的那页（指着某一条打开的停在那一条）；之后滚到哪由用户。
  useEffect(() => {
    if (!startAtPage || focused) return;
    const page = currentPage();
    const target = firstGroups.current.find((group) => group.page >= page);
    if (target && target !== firstGroups.current[0]) host.current?.querySelector(`[data-annotation-page="${target.page}"]`)?.scrollIntoView?.({ block: "start" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const listed = Boolean(focused && entries.some((entry) => entry.key === focused.key));
  useEffect(() => {
    if (!focused || !listed) return;
    [...(host.current?.querySelectorAll("[data-annotation]") ?? [])]
      .find((element) => element.getAttribute("data-annotation") === focused.key)
      ?.scrollIntoView?.({ block: "nearest" });
  }, [focused?.serial, listed]); // eslint-disable-line react-hooks/exhaustive-deps
  // 条目自己是 memo 的：给它的函数不跟着单子换。
  const latest = useRef({ entries, onOpen });
  latest.current = { entries, onOpen };
  const onJump = useCallback(({ key }: ReaderAnnotation) => {
    const entry = latest.current.entries.find((one) => one.key === key);
    if (entry) latest.current.onOpen(entry);
  }, []);
  return (
    <ol className="reader-annotation-list" ref={host}>
      {groups.map(({ page, items, chapter }) => {
        // 这一页的全在同一栏记的：写在页码后面，不在每条底下各写一遍。
        const places = items.map(({ annotation }) => (annotation ? annotationWhere(annotation, versionId) : ""));
        const shared = places.every((place) => place === places[0]) ? places[0] : "";
        return (
        <li key={page} data-annotation-page={page}>
          {chapter ? <h3 className="reader-annotation-chapter">{chapter}</h3> : null}
          <Button className="reader-annotation-page" data-reader-peek="" title={`翻到第 ${page} 页`} onClick={() => onJumpPage(page)}>第 {page} 页{shared ? <span className="reader-annotation-pane">{shared}</span> : null}</Button>
          <ul>
            {items.map((entry, index) => {
              const { key, annotation } = entry;
              const written = margin.get(key);
              const common = { number: numbers.get(key), active: focus?.key === key };
              if (annotation) return <AnnotationItem key={key} entry={annotation} where={shared ? "" : places[index]!} editing={editing === key} onJump={onJump} {...common} {...item} />;
              return written ? <AskedItem key={key} entry={entry} margin={written} onOpen={onOpen} {...common} /> : null;
            })}
          </ul>
        </li>
        );
      })}
    </ol>
  );
}
