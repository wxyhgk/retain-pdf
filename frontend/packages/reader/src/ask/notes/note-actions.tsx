/** 笔记接到阅读页上的几处（2026-11-29）：右键「在这里记一笔」的位置、回答底下「存成笔记」、存好以后浮一句、底栏「笔记」的列表。 */
import { useEffect, type ReactElement } from "react";
import type { AskAnswerAction, AskMessageContext } from "@retainpdf/ask";
import { Button } from "@retainpdf/ui";
import { NotebookPen } from "lucide-react";

import type { ReaderAskAnchor, ReaderNote, ReaderNoteAnchor } from "../../contracts/ask.js";
import { contextSelection } from "../conversation-messages.js";
import { noteTitle, type ReaderNotesState } from "./use-reader-notes.js";

/** 右键那一处 → 笔记钉的位置（译文栏带正在读的那版译文）。 */
export function toNoteAnchor(anchor: ReaderAskAnchor, versionId: string | null): ReaderNoteAnchor {
  return {
    page: anchor.page,
    pane: anchor.pane,
    ...(anchor.pane === "translated" && versionId ? { translationVersion: versionId } : {}),
    itemId: anchor.itemId,
    point: anchor.point,
    selectedText: anchor.selection,
  };
}

/** 问题的出处 → 笔记钉的位置：带结构化出处的照它；只带页码的（没选字时的「第 N 页」）钉在那页顶上。 */
export function anchorOfContext(
  target: AskMessageContext,
  pointOf: (itemId: string | null, pane: "source" | "translated", page: number) => { x: number; y: number } | null,
  pane: "source" | "translated",
): ReaderNoteAnchor | null {
  const selection = contextSelection(target);
  if (selection) {
    const where = selection.pane === "source" ? "source" : "translated";
    const itemId = selection.item_ids?.[0] ?? null;
    return {
      page: selection.page,
      pane: where,
      ...(selection.translation_version ? { translationVersion: selection.translation_version } : {}),
      itemId,
      point: pointOf(itemId, where, selection.page),
      selectedText: selection.selected_text || "",
    };
  }
  return target.page ? { page: target.page, pane, itemId: null, point: null, selectedText: "" } : null;
}

/** 回答底下「存成笔记」：回答里选着一段就存那段，不然整条；钉在问的那一处，记下是哪条对话哪一问。 */
export function answerNoteAction({ anchorOf, sourceOf, save }: {
  anchorOf: (target: AskMessageContext) => ReaderNoteAnchor | null;
  sourceOf: (questionId: string | undefined) => ReaderNote["source"];
  save: (anchor: ReaderNoteAnchor, body: string, source: ReaderNote["source"]) => void;
}): AskAnswerAction {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: <NotebookPen size={13} aria-hidden />,
    available: (target) => Boolean(anchorOf(target)),
    run: (target, answer) => {
      const anchor = anchorOf(target);
      const body = (answer.selection || answer.text).trim();
      if (anchor && body) save(anchor, body, sourceOf(answer.questionId));
    },
  };
}

/** 存好了浮一句（底下居中），点「看一眼」翻到那一页、打开它；3 秒后自己收。没存成写原因。 */
export function SavedNoteChip({ saved, onShow, onDone }: {
  saved: { note: ReaderNote | null; error: string; serial: number } | null;
  onShow: (note: ReaderNote) => void;
  onDone: () => void;
}): ReactElement | null {
  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(onDone, saved.error ? 5000 : 3200);
    return () => clearTimeout(timer);
  }, [saved, onDone]);
  if (!saved) return null;
  return (
    <div key={saved.serial} className="reader-note-saved" role="status" data-tone={saved.error ? "error" : undefined}>
      {saved.note ? (
        <>
          <NotebookPen size={13} aria-hidden />
          <span>存成笔记 · 第 {saved.note.anchor.page} 页</span>
          <Button className="reader-note-saved-show" onClick={() => onShow(saved.note!)}>看一眼</Button>
        </>
      ) : (
        <span>笔记没存成：{saved.error}</span>
      )}
    </div>
  );
}

/** 底栏「笔记」点开的列表：按页排，点一条翻到那一页、打开它。 */
export function ReaderNotesList({ notes, onPick }: { notes: ReaderNotesState; onPick: (note: ReaderNote) => void }): ReactElement {
  if (!notes.notes.length) {
    return <p className="reader-notes-empty">还没有笔记。AI 回答底下点「存成笔记」，或者书页上右键「在这里记一笔」。</p>;
  }
  return (
    <ul className="reader-notes-list" aria-label="这本书的笔记">
      {notes.notes.map((note) => (
        <li key={note.id}>
          <Button className="reader-notes-row" data-reader-peek="" onClick={() => onPick(note)} title={noteTitle(note.body, 120)}>
            <span className="reader-notes-page">{note.anchor.page}</span>
            <span className="reader-notes-title">{noteTitle(note.body)}</span>
          </Button>
        </li>
      ))}
    </ul>
  );
}
