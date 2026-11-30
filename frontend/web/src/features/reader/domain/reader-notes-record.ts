// 阅读页笔记：后端记录 ↔ 阅读页的笔记（契约 reader-notes.v1，2026-11-30 后端 #261 合进来）。
// 用法见 docs/api/13-书库/06-阅读页笔记.md；改正文只发 body，挪位置才带位置字段（PATCH 给 null 是清掉）。
import type { CreateNoteInput, NoteRecord, PatchNoteInput } from "@retainpdf/contracts/reader-notes";
import type { ReaderNote, ReaderNoteAnchor } from "@retainpdf/reader/contracts";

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
    source: record.conversation_id && record.message_id ? { conversationId: record.conversation_id, messageId: record.message_id } : null,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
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

export function createNoteBody(input: { anchor: ReaderNoteAnchor; body: string; source?: ReaderNote["source"] }): CreateNoteInput {
  return {
    ...anchorBody(input.anchor),
    body: input.body,
    ...(input.source ? { conversation_id: input.source.conversationId, message_id: input.source.messageId } : {}),
  };
}

export function patchNoteBody(patch: { body?: string; anchor?: ReaderNoteAnchor }): PatchNoteInput {
  return {
    ...(patch.anchor ? anchorBody(patch.anchor) : {}),
    ...(patch.body !== undefined ? { body: patch.body } : {}),
  };
}
