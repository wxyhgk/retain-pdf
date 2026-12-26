// 笔记面板（2026-12-24，docs/ops/planning/reader-redesign/20261224-批注面板.md；2026-12-26 起问过的、做过的题也在，叫「笔记」）：这本书记过的，一条流按书页排。
// 单子和尺子、⌘F 是同一份（use-note-list.ts）。
// 这里只把几个小组件拼起来：工具行 AnnotationToolbar、列表 AnnotationList（一条 AnnotationItem，就地写 AnnotationEditor；问过的、题是 AskedItem）、复制过的 CopiesList、记一笔 AnnotationComposer。
import { useCallback, useEffect, useMemo, useState, type ReactElement } from "react";
import { Button } from "@retainpdf/ui";
import { preloadNoteEditor } from "@retainpdf/notes";

import { copyText } from "./copy-text.js";
import { ReaderPanelShell } from "../components/react-pdf/ReaderPanelShell.js";
import { useReaderChapters } from "../components/react-pdf/ReaderToc.js";
import { useReaderApi } from "../extensions/registry.js";
import type { ReaderAnnotation } from "../shared/content/reader-annotations.js";
import { findRulerEntries, notesMarkdown, type RulerEntry, type RulerFilter } from "../shared/content/reader-ruler.js";
import type { ReaderCopy } from "../shared/state/reader-copies.js";
import { AnnotationComposer } from "./AnnotationComposer.js";
import { AnnotationList } from "./AnnotationList.js";
import { AnnotationToolbar } from "./AnnotationToolbar.js";
import { useReaderAnnotations } from "./annotations-state.js";
import { CopiesList, findCopies } from "./CopiesList.js";
import { listCoversPage, useAnnotationJump } from "./use-annotation-jump.js";
import { useNoteList, useOpenNote } from "./use-note-list.js";

function saveMarkdown(markdown: string, title: string): void {
  const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${title.replace(/[\\/:*?"<>|\s]+/g, " ").trim().slice(0, 80) || "这本书"} 笔记.md`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const KINDS: readonly RulerFilter[] = ["important", "note", "highlight", "ask", "quiz"];

type PanelProps = { open: boolean; onClose: () => void };

/** 一本书一份：换书时旧的整份卸掉，写到一半的批注收尾时用的还是旧书的存法。不分开的话它会先拿到新书的，存到新书上。 */
export function ReaderAnnotationsPanel(props: PanelProps): ReactElement {
  const { documentId } = useReaderApi();
  return <BookAnnotations key={documentId} {...props} />;
}

function BookAnnotations({ open, onClose }: PanelProps): ReactElement {
  const { title, versionId, visibleMode, currentPage, bookmarks, notesPin } = useReaderApi();
  const jump = useAnnotationJump();
  const { canWrite, highlights, notes, focus, point, find, setFind, copies, editing, setEditing, saver, setImportant, remove, bridge, top } = useReaderAnnotations();
  // 面板开了多半要写：先把编辑器下好（阅读页打开时不下）。
  useEffect(() => { if (open && canWrite) preloadNoteEditor(); }, [open, canWrite]);
  const { entries, margin, numbers } = useNoteList();
  const openNote = useOpenNote();
  const chapters = useReaderChapters(bookmarks);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 1200);
    return () => clearTimeout(timer);
  }, [copied]);

  const filters = useMemo<readonly RulerFilter[]>(() => [
    "all", ...KINDS.filter((kind) => entries.some((entry) => (kind === "important" ? entry.important : entry.kind === kind))), ...(copies.length ? ["copied" as const] : []),
  ], [entries, copies]);
  const { query } = find;
  // 那一种的最后一条删掉了：回到全部。
  const filter = filters.includes(find.filter) ? find.filter : "all";
  const shown = useMemo(() => {
    if (filter === "copied") return [];
    const kept = new Set(findRulerEntries(entries, filter, query));
    // 正在写的那条不因为筛选没了。
    return entries.filter((entry) => kept.has(entry) || entry.key === editing || saver.failures[entry.key]);
  }, [entries, filter, query, editing, saver.failures]);
  const shownCopies = useMemo(() => (filter === "copied" ? findCopies(copies, query) : []), [filter, copies, query]);

  const jumpTo = useCallback((page: number, pane?: "source" | "translated") => {
    jump(page, pane);
    if (listCoversPage()) onClose();
  }, [jump, onClose]);
  const onOpen = useCallback((entry: RulerEntry) => {
    openNote(entry);
    if (listCoversPage()) onClose();
  }, [openNote, onClose]);
  const openCopy = useCallback((copy: ReaderCopy) => jumpTo(copy.page, copy.pane), [jumpTo]);
  const onRemove = useCallback((entry: ReaderAnnotation) => void remove(entry).catch(() => {}), [remove]);
  const onImportant = useCallback((entry: ReaderAnnotation) => void setImportant(entry, !entry.important), [setImportant]);
  const { create } = notes;
  const jot = useCallback(async (page: number, body: string) => {
    const pane = visibleMode === "translated" ? "translated" : "source";
    const note = await create({ page, pane, ...(pane === "translated" && versionId ? { translationVersion: versionId } : {}), itemId: null, point: null, selectedText: "" }, body);
    point(`note:${note.id}`, "page");
  }, [create, visibleMode, versionId, point]);
  const markdown = () => (filter === "copied" ? shownCopies.map(({ text }) => text).join("\n\n") : notesMarkdown(shown, title));
  // 固定上：单子收起来，笔记写在书页旁边。
  const pin = () => {
    notesPin?.set(!notesPin.kept);
    if (!notesPin?.kept) onClose();
  };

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
      ariaLabel="笔记"
      className="reader-annotations"
      onClose={onClose}
    >
      <div className="reader-annotations-scroll" data-filters={filters.length > 2 ? "true" : undefined}>
        <div ref={top.setHost} />
        {entries.length || copies.length ? (
          <AnnotationToolbar
            total={entries.length}
            empty={!shown.length && !shownCopies.length}
            filters={filters}
            query={query}
            onQuery={(next) => setFind({ query: next, filter })}
            filter={filter}
            onFilter={(next) => setFind({ query, filter: next })}
            copied={copied}
            onCopy={() => void copyText(markdown()).then(setCopied)}
            onDownload={() => saveMarkdown(markdown(), title)}
            pinned={notesPin?.kept}
            onPin={notesPin?.fits || notesPin?.kept ? pin : undefined}
          />
        ) : null}
        {failed.map(({ what, message, retry }) => (
          <p key={what} className="reader-annotation-failure" role="alert">{what}没读出来：{message}<Button variant="ghost" size="sm" onClick={retry}>重试</Button></p>
        ))}
        {failure ? <p className="reader-annotation-failure" role="alert">{failure}</p> : null}
        {shownCopies.length ? <CopiesList copies={shownCopies} onOpen={openCopy} /> : shown.length ? (
          <AnnotationList
            entries={shown}
            chapters={chapters}
            margin={margin}
            numbers={numbers}
            focus={focus}
            editing={editing}
            currentPage={currentPage}
            startAtPage={!top.taken}
            onJumpPage={jumpTo}
            onOpen={onOpen}
            versionId={versionId}
            canWrite={canWrite}
            setEditing={setEditing}
            saver={saver}
            notesReady={notes.load.status === "ready"}
            onImportant={onImportant}
            onRemove={onRemove}
            bridge={bridge}
            history={notes.history}
          />
        ) : failed.length ? null : (
          <p className="reader-annotations-empty">{entries.length || filter === "copied" ? "没有对得上的。" : loading ? "正在读…" : "在书页上选一段字，点「高亮」「批注」或「提问」。"}</p>
        )}
      </div>
      {canWrite ? <AnnotationComposer drafts={saver.drafts} currentPage={currentPage} onSave={jot} /> : null}
    </ReaderPanelShell>
  );
}
