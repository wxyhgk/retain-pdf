// 阅读页笔记：后端记录 ↔ 阅读页的笔记（契约 reader-notes.v1，2026-11-30 后端 #261 合进来）。
// 用法见 docs/api/13-书库/06-阅读页笔记.md；改正文只发 body，挪位置才带位置字段（PATCH 给 null 是清掉）。
import type { CreateNoteInput, NoteRecord, NoteVersionSummary, PatchNoteInput } from "@retainpdf/contracts/reader-notes";
import type { ReaderNote, ReaderNoteAnchor, ReaderNoteVersion } from "@retainpdf/reader/contracts";

export type { NoteRecord };

export function fromNoteRecord(record: NoteRecord): ReaderNote {
  return {
    id: record.note_id,
    documentId: record.document_id,
    anchor: {
      page: record.page,
      pane: record.pane === "source" ? "source" : "translated",
      translationVersion: record.translation_version_id ?? null,
      itemId: record.item_id ?? null,
      point: record.point ?? null,
      selectedText: record.selected_text || "",
    },
    body: record.body,
    important: record.important === true,
    source: record.conversation_id && record.message_id ? { conversationId: record.conversation_id, messageId: record.message_id } : null,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
    ...(record.revision ? { revision: record.revision } : {}),
  };
}

export function fromNoteVersion(version: NoteVersionSummary): ReaderNoteVersion {
  return { id: version.version_id, replacedAt: version.replaced_at, chars: version.chars, preview: version.preview };
}

/** 位置 → 请求体里的位置字段（PATCH 时给 null 是清掉）。 */
export function anchorBody(anchor: ReaderNoteAnchor) {
  return {
    pane: anchor.pane,
    page: anchor.page,
    translation_version_id: anchor.translationVersion ?? null,
    item_id: anchor.itemId ?? null,
    point: anchor.point ?? null,
    selected_text: anchor.selectedText || "",
  };
}

export function createNoteBody(input: { anchor: ReaderNoteAnchor; body: string; source?: ReaderNote["source"]; important?: boolean }): CreateNoteInput {
  return {
    ...anchorBody(input.anchor),
    body: input.body,
    ...(input.source ? { conversation_id: input.source.conversationId, message_id: input.source.messageId } : {}),
    // 只在标了的时候带：旧后端不认这个字段，照旧能存。
    ...(input.important ? { important: true } : {}),
  };
}

export function patchNoteBody(patch: { body?: string; anchor?: ReaderNoteAnchor; important?: boolean; expectedRevision?: string }): PatchNoteInput {
  return {
    ...(patch.anchor ? anchorBody(patch.anchor) : {}),
    ...(patch.body !== undefined ? { body: patch.body, ...(patch.expectedRevision ? { expected_revision: patch.expectedRevision } : {}) } : {}),
    ...(patch.important !== undefined ? { important: patch.important } : {}),
  };
}
