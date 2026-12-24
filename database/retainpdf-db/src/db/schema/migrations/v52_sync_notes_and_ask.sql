-- v52：阅读页的笔记、高亮、AI 对话、消息、记忆进多设备同步（2026-12-24，
-- 方案 docs/ops/planning/reader-ask/20261224-笔记高亮对话和记忆进多设备同步.md）。机制见 `db/sync.rs` 开头。
--
-- 1. 消息的排序键 `order_key`：`<毫秒 13 位>-<一轮的编号>-<轮里第几条 4 位>`。两台设备离线各自追加，`seq` 会撞，
--    所以 `seq` 只在本机有效、由 `order_key` 排出来；同一轮的问和答共用前两段，永远挨着、问在前。
--    已有的消息按现在的 `seq` 顺序算：只由这条和它前面的消息决定，所以数据目录复制出来的两台设备各自迁移，
--    共有的那段算出来一样。
-- 2. `sync_pending` 记「等哪个上级」：上级（对话、书）删了的内容留着但不显示，上级回来了再写入。
-- 3. `sync_missing_refs`：外键指向本机没有的行（译文版本不同步、对话还没到）时那一列置空，原来指向谁记在这里；
--    发出去时按记着的发，目标到了再补上。
-- 4. 触发器：谁变了记进 `sync_dirty`。消息没有单独的删除（只跟着对话删），所以没有删除触发器；副对话跟着主对话删时
--    也不算它自己被删。
-- 5. 以前 `document` 的登记把笔记、高亮的条目也当成一本书发了出去（触发器跳过了它们，整库登记没跳过）：清掉这些记账；
--    别的设备收到过的，留下的空条目一并删掉。
--
-- 6. agent 会话「听到哪儿」（v51 的 `ask_agent_sessions`，只在本机）从「第几条」换成内容的指纹 `heard`：别的设备的消息会插到前面、
--    `seq` 会变，按第几条判断不出它没听全。以前记的作废，下一问新开一个、带上前文。

ALTER TABLE ask_conversation_messages ADD COLUMN order_key TEXT;
ALTER TABLE ask_agent_sessions DROP COLUMN heard_seq;
ALTER TABLE ask_agent_sessions DROP COLUMN superseded_count;
ALTER TABLE ask_agent_sessions DROP COLUMN compaction_id;
ALTER TABLE ask_agent_sessions ADD COLUMN heard TEXT;
CREATE TEMP TABLE ask_order_v52 AS
WITH turned AS (
    SELECT message_id, conversation_id, seq,
           COALESCE(CAST(strftime('%s', created_at) AS INTEGER), 0) * 1000 AS ms,
           SUM(CASE WHEN role = 'assistant' THEN 0 ELSE 1 END)
               OVER (PARTITION BY conversation_id ORDER BY seq ROWS UNBOUNDED PRECEDING) AS turn
    FROM ask_conversation_messages
),
turns AS (
    SELECT message_id, conversation_id, seq, turn,
           FIRST_VALUE(message_id) OVER (PARTITION BY conversation_id, turn ORDER BY seq) AS turn_id,
           FIRST_VALUE(ms) OVER (PARTITION BY conversation_id, turn ORDER BY seq) AS turn_ms,
           ROW_NUMBER() OVER (PARTITION BY conversation_id, turn ORDER BY seq) - 1 AS turn_index
    FROM turned
)
SELECT message_id, turn_id, turn_index,
       -- 严格递增：同一秒里的几轮、时间倒着走的，都比前一轮大
       turn + MAX(turn_ms - turn) OVER (PARTITION BY conversation_id ORDER BY seq ROWS UNBOUNDED PRECEDING) AS stamp
FROM turns;
CREATE INDEX temp.ask_order_v52_message ON ask_order_v52(message_id);
UPDATE ask_conversation_messages SET order_key = (
    SELECT printf('%013d-%s-%04d', o.stamp, o.turn_id, o.turn_index) FROM ask_order_v52 o
    WHERE o.message_id = ask_conversation_messages.message_id
);
DROP TABLE ask_order_v52;
CREATE INDEX idx_ask_conversation_messages_order ON ask_conversation_messages(conversation_id, order_key, message_id);

ALTER TABLE sync_pending ADD COLUMN parent_kind TEXT;
ALTER TABLE sync_pending ADD COLUMN parent_key TEXT;

CREATE TABLE sync_missing_refs (
    table_name TEXT NOT NULL,
    row_id TEXT NOT NULL,
    column_name TEXT NOT NULL,
    target TEXT NOT NULL,
    PRIMARY KEY (table_name, row_id, column_name)
);

CREATE TRIGGER sync_dirty_library_items_mark_insert AFTER INSERT ON library_items
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard) AND NEW.item_type IN ('note', 'annotation')
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES(CASE NEW.item_type WHEN 'note' THEN 'book_note' ELSE 'book_highlight' END, NEW.item_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;

CREATE TRIGGER sync_dirty_library_items_mark_update AFTER UPDATE ON library_items
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard) AND NEW.item_type IN ('note', 'annotation')
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES(CASE NEW.item_type WHEN 'note' THEN 'book_note' ELSE 'book_highlight' END, NEW.item_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;

CREATE TRIGGER sync_dirty_library_items_mark_delete AFTER DELETE ON library_items
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard) AND OLD.item_type IN ('note', 'annotation')
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES(CASE OLD.item_type WHEN 'note' THEN 'book_note' ELSE 'book_highlight' END, OLD.item_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;

CREATE TRIGGER sync_dirty_item_notes_insert AFTER INSERT ON item_notes
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES('book_note', NEW.item_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;

CREATE TRIGGER sync_dirty_item_notes_update AFTER UPDATE ON item_notes
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES('book_note', NEW.item_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;

CREATE TRIGGER sync_dirty_item_notes_delete AFTER DELETE ON item_notes
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES('book_note', OLD.item_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;

CREATE TRIGGER sync_dirty_item_annotations_insert AFTER INSERT ON item_annotations
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES('book_highlight', NEW.item_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;

CREATE TRIGGER sync_dirty_item_annotations_update AFTER UPDATE ON item_annotations
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES('book_highlight', NEW.item_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;

CREATE TRIGGER sync_dirty_item_annotations_delete AFTER DELETE ON item_annotations
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES('book_highlight', OLD.item_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;

CREATE TRIGGER sync_dirty_ask_memories_insert AFTER INSERT ON ask_memories
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES('ask_memory', NEW.memory_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;

CREATE TRIGGER sync_dirty_ask_memories_update AFTER UPDATE ON ask_memories
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES('ask_memory', NEW.memory_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;

CREATE TRIGGER sync_dirty_ask_memories_delete AFTER DELETE ON ask_memories
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES('ask_memory', OLD.memory_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;

CREATE TRIGGER sync_dirty_ask_conversations_insert AFTER INSERT ON ask_conversations
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES('ask_conversation', NEW.conversation_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;

CREATE TRIGGER sync_dirty_ask_conversation_messages_insert AFTER INSERT ON ask_conversation_messages
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES('ask_message', NEW.message_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;

CREATE TRIGGER sync_dirty_ask_conversations_update AFTER UPDATE ON ask_conversations
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES('ask_conversation', NEW.conversation_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;

CREATE TRIGGER sync_dirty_ask_conversation_messages_update AFTER UPDATE ON ask_conversation_messages
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES('ask_message', NEW.message_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;

-- 用户删的（主对话，或主对话还在的副对话）。

CREATE TRIGGER sync_dirty_ask_conversations_delete AFTER DELETE ON ask_conversations
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
    AND (OLD.parent_id IS NULL OR EXISTS (SELECT 1 FROM ask_conversations WHERE conversation_id = OLD.parent_id))
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES('ask_conversation', OLD.conversation_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;

-- 副对话跟着主对话删（外键级联，这时主对话的行已经没了）：不算它自己被删，没发出去的改动也不用发了。
CREATE TRIGGER sync_dirty_ask_conversations_cascade AFTER DELETE ON ask_conversations
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
    AND OLD.parent_id IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM ask_conversations WHERE conversation_id = OLD.parent_id)
BEGIN
    DELETE FROM sync_dirty WHERE kind = 'ask_conversation' AND entity_key = OLD.conversation_id;
END;

-- 可缺的外键：写入别的设备的改动时（含随之级联的置空）被置空的，记住原来指向谁；本机自己改了这一列，记着的作废。

CREATE TRIGGER sync_refs_ask_conversations_remember AFTER UPDATE OF forked_from_message_id, document_id ON ask_conversations
WHEN EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    INSERT OR REPLACE INTO sync_missing_refs(table_name, row_id, column_name, target)
    SELECT 'ask_conversations', NEW.conversation_id, 'forked_from_message_id', OLD.forked_from_message_id WHERE OLD.forked_from_message_id IS NOT NULL AND NEW.forked_from_message_id IS NULL;
    INSERT OR REPLACE INTO sync_missing_refs(table_name, row_id, column_name, target)
    SELECT 'ask_conversations', NEW.conversation_id, 'document_id', OLD.document_id WHERE OLD.document_id IS NOT NULL AND NEW.document_id IS NULL;
END;

CREATE TRIGGER sync_refs_ask_conversations_forked_from_message_id_forget AFTER UPDATE OF forked_from_message_id ON ask_conversations
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    DELETE FROM sync_missing_refs WHERE table_name = 'ask_conversations' AND row_id = NEW.conversation_id AND column_name = 'forked_from_message_id';
END;

CREATE TRIGGER sync_refs_ask_conversations_document_id_forget AFTER UPDATE OF document_id ON ask_conversations
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    DELETE FROM sync_missing_refs WHERE table_name = 'ask_conversations' AND row_id = NEW.conversation_id AND column_name = 'document_id';
END;

CREATE TRIGGER sync_refs_ask_conversations_status_forget AFTER UPDATE OF status ON ask_conversations
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    DELETE FROM sync_missing_refs WHERE table_name = 'ask_conversations' AND row_id = NEW.conversation_id AND column_name = 'status';
END;

CREATE TRIGGER sync_refs_ask_conversation_messages_remember AFTER UPDATE OF side_conversation_id, document_id ON ask_conversation_messages
WHEN EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    INSERT OR REPLACE INTO sync_missing_refs(table_name, row_id, column_name, target)
    SELECT 'ask_conversation_messages', NEW.message_id, 'side_conversation_id', OLD.side_conversation_id WHERE OLD.side_conversation_id IS NOT NULL AND NEW.side_conversation_id IS NULL;
    INSERT OR REPLACE INTO sync_missing_refs(table_name, row_id, column_name, target)
    SELECT 'ask_conversation_messages', NEW.message_id, 'document_id', OLD.document_id WHERE OLD.document_id IS NOT NULL AND NEW.document_id IS NULL;
END;

CREATE TRIGGER sync_refs_ask_conversation_messages_side_conversation_id_forget AFTER UPDATE OF side_conversation_id ON ask_conversation_messages
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    DELETE FROM sync_missing_refs WHERE table_name = 'ask_conversation_messages' AND row_id = NEW.message_id AND column_name = 'side_conversation_id';
END;

CREATE TRIGGER sync_refs_ask_conversation_messages_document_id_forget AFTER UPDATE OF document_id ON ask_conversation_messages
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    DELETE FROM sync_missing_refs WHERE table_name = 'ask_conversation_messages' AND row_id = NEW.message_id AND column_name = 'document_id';
END;

CREATE TRIGGER sync_refs_ask_memories_remember AFTER UPDATE OF superseded_by, source_conversation_id, source_message_id ON ask_memories
WHEN EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    INSERT OR REPLACE INTO sync_missing_refs(table_name, row_id, column_name, target)
    SELECT 'ask_memories', NEW.memory_id, 'superseded_by', OLD.superseded_by WHERE OLD.superseded_by IS NOT NULL AND NEW.superseded_by IS NULL;
    INSERT OR REPLACE INTO sync_missing_refs(table_name, row_id, column_name, target)
    SELECT 'ask_memories', NEW.memory_id, 'source_conversation_id', OLD.source_conversation_id WHERE OLD.source_conversation_id IS NOT NULL AND NEW.source_conversation_id IS NULL;
    INSERT OR REPLACE INTO sync_missing_refs(table_name, row_id, column_name, target)
    SELECT 'ask_memories', NEW.memory_id, 'source_message_id', OLD.source_message_id WHERE OLD.source_message_id IS NOT NULL AND NEW.source_message_id IS NULL;
END;

CREATE TRIGGER sync_refs_ask_memories_superseded_by_forget AFTER UPDATE OF superseded_by ON ask_memories
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    DELETE FROM sync_missing_refs WHERE table_name = 'ask_memories' AND row_id = NEW.memory_id AND column_name = 'superseded_by';
END;

CREATE TRIGGER sync_refs_ask_memories_source_conversation_id_forget AFTER UPDATE OF source_conversation_id ON ask_memories
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    DELETE FROM sync_missing_refs WHERE table_name = 'ask_memories' AND row_id = NEW.memory_id AND column_name = 'source_conversation_id';
END;

CREATE TRIGGER sync_refs_ask_memories_source_message_id_forget AFTER UPDATE OF source_message_id ON ask_memories
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    DELETE FROM sync_missing_refs WHERE table_name = 'ask_memories' AND row_id = NEW.memory_id AND column_name = 'source_message_id';
END;

CREATE TRIGGER sync_refs_item_notes_remember AFTER UPDATE OF source_conversation_id, source_message_id, translation_version_id ON item_notes
WHEN EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    INSERT OR REPLACE INTO sync_missing_refs(table_name, row_id, column_name, target)
    SELECT 'item_notes', NEW.item_id, 'source_conversation_id', OLD.source_conversation_id WHERE OLD.source_conversation_id IS NOT NULL AND NEW.source_conversation_id IS NULL;
    INSERT OR REPLACE INTO sync_missing_refs(table_name, row_id, column_name, target)
    SELECT 'item_notes', NEW.item_id, 'source_message_id', OLD.source_message_id WHERE OLD.source_message_id IS NOT NULL AND NEW.source_message_id IS NULL;
    INSERT OR REPLACE INTO sync_missing_refs(table_name, row_id, column_name, target)
    SELECT 'item_notes', NEW.item_id, 'translation_version_id', OLD.translation_version_id WHERE OLD.translation_version_id IS NOT NULL AND NEW.translation_version_id IS NULL;
END;

CREATE TRIGGER sync_refs_item_notes_source_conversation_id_forget AFTER UPDATE OF source_conversation_id ON item_notes
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    DELETE FROM sync_missing_refs WHERE table_name = 'item_notes' AND row_id = NEW.item_id AND column_name = 'source_conversation_id';
END;

CREATE TRIGGER sync_refs_item_notes_source_message_id_forget AFTER UPDATE OF source_message_id ON item_notes
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    DELETE FROM sync_missing_refs WHERE table_name = 'item_notes' AND row_id = NEW.item_id AND column_name = 'source_message_id';
END;

CREATE TRIGGER sync_refs_item_notes_translation_version_id_forget AFTER UPDATE OF translation_version_id ON item_notes
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    DELETE FROM sync_missing_refs WHERE table_name = 'item_notes' AND row_id = NEW.item_id AND column_name = 'translation_version_id';
END;

CREATE TRIGGER sync_refs_item_annotations_remember AFTER UPDATE OF translation_version_id ON item_annotations
WHEN EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    INSERT OR REPLACE INTO sync_missing_refs(table_name, row_id, column_name, target)
    SELECT 'item_annotations', NEW.item_id, 'translation_version_id', OLD.translation_version_id WHERE OLD.translation_version_id IS NOT NULL AND NEW.translation_version_id IS NULL;
END;

CREATE TRIGGER sync_refs_item_annotations_translation_version_id_forget AFTER UPDATE OF translation_version_id ON item_annotations
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard)
BEGIN
    DELETE FROM sync_missing_refs WHERE table_name = 'item_annotations' AND row_id = NEW.item_id AND column_name = 'translation_version_id';
END;

-- 以前当成书发出去的笔记、高亮：记账全清掉（这几张表里种类是 document、内容却是笔记或高亮的）。
CREATE TEMP TABLE sync_leaked_v52 AS
SELECT item_id AS entity_key FROM library_items WHERE item_type IN ('note', 'annotation')
UNION
SELECT entity_key FROM sync_entities
WHERE kind = 'document' AND deleted = 0 AND json_valid(base_json)
  AND json_extract(base_json, '$.library_items[0].item_type') IN ('note', 'annotation');
DELETE FROM sync_dirty WHERE kind = 'document' AND entity_key IN (SELECT entity_key FROM sync_leaked_v52);
DELETE FROM sync_entities WHERE kind = 'document' AND entity_key IN (SELECT entity_key FROM sync_leaked_v52);
DELETE FROM sync_entity_files WHERE kind = 'document' AND entity_key IN (SELECT entity_key FROM sync_leaked_v52);
DELETE FROM sync_own_records WHERE kind = 'document' AND entity_key IN (SELECT entity_key FROM sync_leaked_v52);
DELETE FROM sync_pending WHERE kind = 'document' AND json_valid(record_json)
    AND json_extract(record_json, '$.rows.library_items[0].item_type') IN ('note', 'annotation');
DROP TABLE sync_leaked_v52;
-- 收到过的空条目（只有主表一行，没有正文、位置）：没有任何地方显示它们。
DELETE FROM library_items WHERE item_type = 'note' AND item_id NOT IN (SELECT item_id FROM item_notes);
DELETE FROM library_items WHERE item_type = 'annotation' AND item_id NOT IN (SELECT item_id FROM item_annotations);
DELETE FROM sync_dirty WHERE kind IN ('book_note', 'book_highlight')
    AND entity_key NOT IN (SELECT item_id FROM library_items);

-- 升级前就收到过新种类的设备：以前的等待区同一样东西只留最新一条，中间几台设备各改各的会少一份，
-- 所以各设备的改动从头再读一遍（读过的按旧的跳过）。
DELETE FROM sync_cursors WHERE EXISTS (
    SELECT 1 FROM sync_pending WHERE kind IN ('book_note', 'book_highlight', 'ask_conversation', 'ask_message', 'ask_memory')
);
