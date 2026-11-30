-- v48：阅读页笔记（2026-11-29，书库条目模型第 5c 步，方案 docs/ops/planning/database-redesign/20261129-书库条目第5c步：阅读页笔记.md）。
-- 一条笔记是主表的一行（item_type = 'note'，parent_item_id 是这本书的文献条目），正文和位置在子表 item_notes。
-- 笔记这一版不进多设备同步：主表的三个同步触发器原来把每一行都记成一本书（种类 document），改成跳过笔记。

DROP TRIGGER IF EXISTS sync_dirty_library_items_insert;
DROP TRIGGER IF EXISTS sync_dirty_library_items_update;
DROP TRIGGER IF EXISTS sync_dirty_library_items_delete;
CREATE TRIGGER sync_dirty_library_items_insert AFTER INSERT ON library_items
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard) AND NEW.item_type <> 'note'
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES('document', NEW.item_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;
CREATE TRIGGER sync_dirty_library_items_update AFTER UPDATE ON library_items
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard) AND NEW.item_type <> 'note'
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES('document', NEW.item_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;
CREATE TRIGGER sync_dirty_library_items_delete AFTER DELETE ON library_items
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard) AND OLD.item_type <> 'note'
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES('document', OLD.item_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;

CREATE TABLE IF NOT EXISTS item_notes (
    item_id TEXT PRIMARY KEY REFERENCES library_items(item_id) ON DELETE CASCADE,
    -- 这本书（接口里的 document_id）
    file_id TEXT NOT NULL REFERENCES item_files(file_id) ON DELETE CASCADE,
    pane TEXT NOT NULL CHECK (pane IN ('source', 'translated')),
    page INTEGER NOT NULL CHECK (page >= 1),
    translation_version_id TEXT REFERENCES translation_versions(version_id) ON DELETE SET NULL,
    block_id TEXT,
    point_x REAL CHECK (point_x IS NULL OR (point_x >= 0 AND point_x <= 1)),
    point_y REAL CHECK (point_y IS NULL OR (point_y >= 0 AND point_y <= 1)),
    quote_exact TEXT NOT NULL DEFAULT '',
    body TEXT NOT NULL,
    source_conversation_id TEXT REFERENCES ask_conversations(conversation_id) ON DELETE SET NULL,
    source_message_id TEXT REFERENCES ask_conversation_messages(message_id) ON DELETE SET NULL,
    CHECK ((point_x IS NULL) = (point_y IS NULL))
);
CREATE INDEX IF NOT EXISTS idx_item_notes_file ON item_notes(file_id, page, point_y);

-- 删书时 item_files 那一行先走：笔记的子表行跟着外键删，主表那一行也一起删，不留孤条目
CREATE TRIGGER IF NOT EXISTS item_notes_remove_item AFTER DELETE ON item_notes
BEGIN
    DELETE FROM library_items WHERE item_id = OLD.item_id AND item_type = 'note';
END;
