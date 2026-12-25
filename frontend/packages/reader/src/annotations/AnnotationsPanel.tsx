// 批注面板（2026-12-24，docs/ops/planning/reader-redesign/20261224-批注面板.md）：这本书划过的、写过的，一条流按书页排。
// 这里只把几个小组件拼起来：工具行 AnnotationToolbar、列表 AnnotationList（一条 AnnotationItem，就地写 AnnotationEditor）、记一笔 AnnotationComposer。
import { useCallback, useEffect, useMemo, useState, type ReactElement } from "react";
import { Button } from "@retainpdf/ui";

import { copyText } from "./copy-text.js";
import { ReaderPanelShell } from "../components/react-pdf/ReaderPanelShell.js";
import { useReaderApi } from "../extensions/registry.js";
import { annotationsMarkdown, filterAnnotations, type ReaderAnnotation, type ReaderAnnotationFilter } from "../shared/content/reader-annotations.js";
import { AnnotationComposer } from "./AnnotationComposer.js";
import { AnnotationList } from "./AnnotationList.js";
import { AnnotationToolbar, SEARCH_FROM } from "./AnnotationToolbar.js";
import { useReaderAnnotations } from "./annotations-state.js";

/** 窄屏面板铺满书页：跳过去就要收起，不然看不到（和 assistant-dock.css 的断点一致）。 */
const COVERS_PAGE = "(max-width: 899px)";

function saveMarkdown(markdown: string, title: string): void {
  const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${title.replace(/[\\/:*?"<>|\s]+/g, " ").trim().slice(0, 80) || "这本书"} 批注.md`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

type PanelProps = { open: boolean; onClose: () => void };

/** 一本书一份：换书时旧的整份卸掉，写到一半的批注收尾时用的还是旧书的存法。不分开的话它会先拿到新书的，存到新书上。 */
export function ReaderAnnotationsPanel(props: PanelProps): ReactElement {
  const { documentId } = useReaderApi();
  return <BookAnnotations key={documentId} {...props} />;
}

function BookAnnotations({ open, onClose }: PanelProps): ReactElement {
  const { title, versionId, visibleMode, setWorkspace, goToPage, currentPage } = useReaderApi();
  const { canWrite, highlights, notes, annotations, focus, point, editing, setEditing, saver, remove, bridge, top, view } = useReaderAnnotations();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ReaderAnnotationFilter>("all");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 1200);
    return () => clearTimeout(timer);
  }, [copied]);

  const searchable = annotations.length > SEARCH_FROM;
  const shown = useMemo(() => {
    if (!searchable) return annotations;
    const kept = new Set(filterAnnotations(annotations, filter, query));
    // 正在写的那条不因为筛选没了。
    return annotations.filter((entry) => kept.has(entry) || entry.key === editing || saver.failures[entry.key]);
  }, [annotations, searchable, filter, query, editing, saver.failures]);

  const jumpTo = useCallback((page: number, pane?: "source" | "translated") => {
    if (pane && visibleMode !== "compare" && visibleMode !== pane) setWorkspace(pane);
    goToPage(page, pane, "批注");
    if (globalThis.matchMedia?.(COVERS_PAGE).matches) onClose();
  }, [visibleMode, setWorkspace, goToPage, onClose]);
  const onJump = useCallback((entry: ReaderAnnotation) => {
    jumpTo(entry.page, entry.pane);
    point(entry.key, "list");
  }, [jumpTo, point]);
  const onRemove = useCallback((entry: ReaderAnnotation) => void remove(entry).catch(() => {}), [remove]);
  const { create } = notes;
  const jot = useCallback(async (page: number, body: string) => {
    const pane = visibleMode === "translated" ? "translated" : "source";
    const note = await create({ page, pane, ...(pane === "translated" && versionId ? { translationVersion: versionId } : {}), itemId: null, point: null, selectedText: "" }, body);
    point(`note:${note.id}`, "page");
  }, [create, visibleMode, versionId, point]);

  const failed = [
    ...(highlights.load.status === "failed" ? [{ what: "高亮", message: highlights.load.message, retry: highlights.reload }] : []),
    ...(notes.load.status === "failed" ? [{ what: "笔记", message: notes.load.message, retry: notes.reload }] : []),
  ];
  const loading = highlights.load.status === "loading" || notes.load.status === "loading";
  const failure = failed.length ? null : notes.error || highlights.error;
  return (
    <ReaderPanelShell
      id="reader-annotations-panel"
      open={open}
      ariaLabel="批注"
      className="reader-annotations"
      onClose={onClose}
    >
      <div className="reader-annotations-scroll" data-view={view}>
        <div ref={top.setHost} className="reader-annotations-top" />
        {view === "quiz" ? (top.taken ? null : <p className="reader-annotations-empty">还没有考题。在书页上选一段字，点「考考我」。</p>) : <>
        <AnnotationToolbar
          total={annotations.length}
          titled={top.taken && view === "all"}
          query={query}
          onQuery={setQuery}
          filter={filter}
          onFilter={setFilter}
          copied={copied}
          onCopy={() => void copyText(annotationsMarkdown(shown, title)).then(setCopied)}
          onDownload={() => saveMarkdown(annotationsMarkdown(shown, title), title)}
        />
        {failed.map(({ what, message, retry }) => (
          <p key={what} className="reader-annotation-failure" role="alert">{what}没读出来：{message}<Button variant="ghost" size="sm" onClick={retry}>重试</Button></p>
        ))}
        {failure ? <p className="reader-annotation-failure" role="alert">{failure}</p> : null}
        {shown.length ? (
          <AnnotationList
            annotations={shown}
            focus={focus}
            editing={editing}
            currentPage={currentPage}
            startAtPage={!top.taken || view === "notes"}
            onJumpPage={jumpTo}
            versionId={versionId}
            canWrite={canWrite}
            setEditing={setEditing}
            saver={saver}
            notesReady={notes.load.status === "ready"}
            onRemove={onRemove}
            onJump={onJump}
            bridge={bridge}
          />
        ) : failed.length ? null : (
          <p className="reader-annotations-empty">{annotations.length ? "没有对得上的。" : loading ? "正在读…" : "在书页上选一段字，点「高亮」或「批注」。"}</p>
        )}
        </>}
      </div>
      {canWrite && view !== "quiz" ? <AnnotationComposer drafts={saver.drafts} currentPage={currentPage} onSave={jot} /> : null}
    </ReaderPanelShell>
  );
}
