// 批注面板的列表（2026-12-24）：一条流，按书页分段。打开时停在正读的那一页附近；在书页上点了高亮，滚到那一条。
import { useEffect, useMemo, useRef, type ReactElement } from "react";
import { Button } from "@retainpdf/ui";

import { groupByPage, type ReaderAnnotation } from "../shared/content/reader-annotations.js";
import type { AnnotationFocus } from "./annotations-state.js";
import { AnnotationItem, annotationWhere, type AnnotationItemProps } from "./AnnotationItem.js";

export function AnnotationList({ annotations, focus, editing, currentPage, startAtPage = true, onJumpPage, versionId, ...item }: {
  annotations: readonly ReaderAnnotation[];
  focus: AnnotationFocus | null;
  editing: string | null;
  currentPage: () => number;
  /** 打开时停到正读的那页；上面有复习时不停，让它露着。 */
  startAtPage?: boolean;
  onJumpPage: (page: number) => void;
  versionId: string | null;
} & Omit<AnnotationItemProps, "entry" | "where" | "active" | "editing">): ReactElement {
  const host = useRef<HTMLOListElement | null>(null);
  const groups = useMemo(() => groupByPage(annotations), [annotations]);
  const firstGroups = useRef(groups);
  // 只在打开那一下停到正读的那页；之后滚到哪由用户。
  useEffect(() => {
    if (!startAtPage) return;
    const page = currentPage();
    const target = firstGroups.current.find((group) => group.page >= page);
    if (target && target !== firstGroups.current[0]) host.current?.querySelector(`[data-annotation-page="${target.page}"]`)?.scrollIntoView?.({ block: "start" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // 刚划的那条要等它进了列表才滚得到。
  const focused = focus?.from === "page" ? focus : null;
  const listed = Boolean(focused && annotations.some((entry) => entry.key === focused.key));
  useEffect(() => {
    if (!focused || !listed) return;
    [...(host.current?.querySelectorAll("[data-annotation]") ?? [])]
      .find((element) => element.getAttribute("data-annotation") === focused.key)
      ?.scrollIntoView?.({ block: "nearest" });
  }, [focused?.serial, listed]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <ol className="reader-annotation-list" ref={host}>
      {groups.map(({ page, items }) => {
        // 这一页的全在同一栏记的：写在页码后面，不在每条底下各写一遍。
        const places = items.map((entry) => annotationWhere(entry, versionId));
        const shared = places.every((place) => place === places[0]) ? places[0] : "";
        return (
        <li key={page} data-annotation-page={page}>
          <Button className="reader-annotation-page" data-reader-peek="" title={`翻到第 ${page} 页`} onClick={() => onJumpPage(page)}>第 {page} 页{shared ? <span className="reader-annotation-pane">{shared}</span> : null}</Button>
          <ul>
            {items.map((entry, index) => <AnnotationItem key={entry.key} entry={entry} where={shared ? "" : places[index]} active={focus?.key === entry.key} editing={editing === entry.key} {...item} />)}
          </ul>
        </li>
        );
      })}
    </ol>
  );
}
