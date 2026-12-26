/** 笔记的字（2026-12-26）：写和看都用 @retainpdf/notes（核心搬自 RetainNote），这里只接上阅读页自己的几样：KaTeX 的地址、出处角标。 */
import type { ReactElement } from "react";
import { NoteDiff, NoteEditor, NoteView, type NoteEditorProps } from "@retainpdf/notes";

import { resolveKatexStylesheetUrl } from "../../external.js";

/** 点它不算要改：链接、出处角标。 */
export const NOTE_CLICKABLE = "a, sup.note-cite";

/** 画出来看的；出处角标点了交给 onCite。 */
export function NoteBody({ body, onCite }: { body: string; onCite?: (ref: string) => void }): ReactElement {
  return <NoteView className="reader-note-body" markdown={body} katexStylesheetUrl={resolveKatexStylesheetUrl() || undefined} onCite={onCite} />;
}

/** 一份旧的和现在差在哪。 */
export function NoteChanges({ old, now }: { old: string; now: string }): ReactElement {
  return <NoteDiff className="reader-note-body" old={old} now={now} katexStylesheetUrl={resolveKatexStylesheetUrl() || undefined} />;
}

/** 写的：边打边排版，进出都是 Markdown。 */
export function NoteInput(props: Omit<NoteEditorProps, "katexStylesheetUrl">): ReactElement {
  return <NoteEditor katexStylesheetUrl={resolveKatexStylesheetUrl() || undefined} {...props} />;
}
