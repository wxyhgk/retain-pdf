// 笔记面板里的一条（2026-12-24）：书上的字（点了跳过去）、自己写的（点了就地改）、鼠标移上去才出的几个动作。
import { memo, useEffect, useRef, useState, type ReactElement } from "react";
import { AskIcon, CopyIcon, DeleteIcon, EditIcon, ImportantIcon, ImportantOnIcon, ITEM_ICON, SMALL_ICON } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";

import { NOTE_CLICKABLE, NoteBody } from "../ask/notes/note-text.js";
import { NoteMixed, NoteVersions, NoteVersionsButton } from "../ask/notes/NoteVersions.js";
import { useNoteVersions } from "../ask/notes/use-note-versions.js";
import type { NoteHistory } from "../ask/notes/use-reader-notes.js";
import { copyText } from "./copy-text.js";
import { annotatedAt, annotationText, type ReaderAnnotation } from "../shared/content/reader-annotations.js";
import type { ReaderAnnotationsState } from "./annotations-state.js";
import { AnnotationEditor } from "./AnnotationEditor.js";
import { NoteDate } from "./AskedItem.js";

/** 滚到眼前才排 Markdown 和公式（几百条一起排会卡）；没排之前是原文。 */
function LazyNoteBody({ body, onCite }: { body: string; onCite?: (ref: string) => void }): ReactElement {
  const host = useRef<HTMLDivElement | null>(null);
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === "undefined");
  useEffect(() => {
    if (seen || !host.current) return undefined;
    const observer = new IntersectionObserver((entries) => { if (entries.some((entry) => entry.isIntersecting)) setSeen(true); }, { rootMargin: "200px" });
    observer.observe(host.current);
    return () => observer.disconnect();
  }, [seen]);
  return <div ref={host}>{seen ? <NoteBody body={body} onCite={onCite} /> : <div className="reader-note-body">{body}</div>}</div>;
}

/** 这一条在哪一栏记的：译文（换过版本的写「另一版译文」）、收藏；原文的不写。 */
export function annotationWhere(entry: ReaderAnnotation, versionId: string | null): string {
  const madeOn = entry.highlight?.versionId ?? entry.note?.anchor.translationVersion ?? null;
  const pane = entry.pane === "translated" ? (madeOn && versionId && madeOn !== versionId ? "另一版译文" : "译文") : "";
  return [pane, entry.favorite ? "收藏" : ""].filter(Boolean).join(" · ");
}

export type AnnotationItemProps = {
  entry: ReaderAnnotation;
  /** 在哪一栏记的；这一页全一样时写在页码后面，这里是空的。 */
  where: string;
  /** 页边写的号码；只涂了黄的没有。 */
  number: number | undefined;
  active: boolean;
  editing: boolean;
  canWrite: boolean;
  setEditing: ReaderAnnotationsState["setEditing"];
  saver: ReaderAnnotationsState["saver"];
  /** 笔记没读出来：不知道原来写没写过，先不让写。 */
  notesReady: boolean;
  onImportant: (entry: ReaderAnnotation) => void;
  onRemove: (entry: ReaderAnnotation) => void;
  onJump: (entry: ReaderAnnotation) => void;
  bridge: ReaderAnnotationsState["bridge"];
  /** 旧正文、和别处合过没有。 */
  history: NoteHistory;
};

export const AnnotationItem = memo(function AnnotationItem({ entry, where, number, active, editing, canWrite, setEditing, saver, notesReady, onImportant, onRemove, onJump, bridge, history }: AnnotationItemProps): ReactElement {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 1200);
    return () => clearTimeout(timer);
  }, [copied]);
  // 收藏是以前存在这台电脑上的，没有地方写批注。
  const writable = canWrite && notesReady && !entry.favorite;
  // 没存成的那条一直开着，字和原因都在。
  const writing = editing || Boolean(saver.failures[entry.key]);
  const versions = useNoteVersions(entry.note ?? null, history, { writing });
  const onCite = (ref: string) => bridge.current.openCitation?.(ref);
  const clicked = useRef<{ x: number; y: number } | null>(null);
  const edit = () => { if (writable) setEditing(entry.key); };
  const source = entry.note?.source && bridge.current.backToConversation ? entry.note : null;
  return (
    <li className="reader-annotation" data-kind={entry.kind} data-annotation={entry.key} data-active={active ? "true" : undefined} {...versions?.warm}>
      {number ? <span className="reader-annotation-number" aria-hidden>{number}</span> : null}
      {entry.quote ? (
        <Button className="reader-annotation-quote" data-reader-peek="" title="跳到书页上这一处" onClick={() => onJump(entry)}>
          <span>{entry.quote}</span>
        </Button>
      ) : null}
      {writing ? (
        <AnnotationEditor key={saver.merges[entry.key] ?? 0} entry={entry} saver={saver} focused={editing} at={clicked.current} onDone={(key) => { clicked.current = null; setEditing((current) => (current === key ? null : current)); }} />
      ) : versions?.open && entry.note ? (
        <NoteVersions note={entry.note} versions={versions} canWrite={writable} onCite={onCite} />
      ) : entry.body ? (
        <div
          className="reader-annotation-body"
          onClick={(event) => {
            // 点链接、点出处角标、拖选字都不算要改。
            if ((event.target as Element).closest(NOTE_CLICKABLE) || !globalThis.getSelection?.()?.isCollapsed) return;
            clicked.current = { x: event.clientX, y: event.clientY };
            edit();
          }}
        >
          <LazyNoteBody body={entry.body} onCite={onCite} />
        </div>
      ) : null}
      {entry.note && !writing ? <NoteMixed mix={history.mixed[entry.note.id]} versions={versions} /> : null}
      {writing ? null : (
        <div className="reader-annotation-foot">
          {entry.important ? <span className="reader-annotation-important"><ImportantOnIcon {...SMALL_ICON} aria-hidden />重点</span> : null}
          {where ? <span className="reader-annotation-pane">{where}</span> : null}
          <NoteDate at={annotatedAt(entry)} />
          <span className="reader-annotation-actions">
            {source ? (
              <Button className="reader-note-icon" aria-label="回到对话" title="回到对话：滚到存这条笔记的那一问" onClick={() => bridge.current.backToConversation?.(source)}><AskIcon {...ITEM_ICON} aria-hidden /></Button>
            ) : null}
            {entry.favorite ? null : (
              <Button className="reader-note-icon" disabled={!writable} aria-label={entry.body ? "改" : "写批注"} title={writable ? (entry.body ? "改" : "写批注") : canWrite ? "笔记没读出来，写不了" : "这里只能看，写不了批注"} onClick={edit}><EditIcon {...ITEM_ICON} aria-hidden /></Button>
            )}
            {entry.favorite ? null : (
              <Button className="reader-note-icon" aria-pressed={entry.important} aria-label={entry.important ? "取消重点" : "标为重点"} title={entry.important ? "取消重点" : "标为重点"} onClick={() => onImportant(entry)}>
                {entry.important ? <ImportantOnIcon {...ITEM_ICON} aria-hidden /> : <ImportantIcon {...ITEM_ICON} aria-hidden />}
              </Button>
            )}
            {versions ? <NoteVersionsButton versions={versions} /> : null}
            <Button className="reader-note-icon" aria-label="复制" title={copied ? "已复制" : "复制"} onClick={() => void copyText(annotationText(entry)).then(setCopied)}><CopyIcon {...ITEM_ICON} aria-hidden /></Button>
            <Button className="reader-note-icon" aria-label="删除" title="删除" onClick={() => onRemove(entry)}><DeleteIcon {...ITEM_ICON} aria-hidden /></Button>
          </span>
        </div>
      )}
    </li>
  );
});
