// 阅读页笔记：后端记录 ↔ 阅读页的笔记（2026-11-29）。字段照后端 feat/notes-store 定的（契约 reader-notes.v1，还没合）：
// note_id、document_id、pane、page、translation_version_id、item_id、point、selected_text、body、conversation_id、message_id、created_at、updated_at。
// 接口合进来以后，端口照 @retainpdf/api 生成的函数接（GET / POST /documents/{id}/notes，PATCH / DELETE /documents/{id}/notes/{note_id}）。
import type { ReaderNote, ReaderNoteAnchor } from "@retainpdf/reader/contracts";

export type NoteRecord = {
  note_id: string;
  document_id: string;
  pane: "source" | "translated";
  page: number;
  translation_version_id?: string | null;
  item_id?: string | null;
  point?: { x: number; y: number } | null;
  selected_text?: string | null;
  body: string;
  conversation_id?: string | null;
  message_id?: string | null;
  created_at: string;
  updated_at: string;
};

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

export function createNoteBody(input: { anchor: ReaderNoteAnchor; body: string; source?: ReaderNote["source"] }) {
  return {
    ...anchorBody(input.anchor),
    body: input.body,
    ...(input.source ? { conversation_id: input.source.conversationId, message_id: input.source.messageId } : {}),
  };
}
