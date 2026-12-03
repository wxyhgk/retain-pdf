-- v50：阅读页选中高亮（2026-12-03，方案 docs/ops/planning/reader-redesign/20261203-选中高亮-后端.md）。
-- 一条高亮是主表的一行（item_type = 'annotation'，parent_item_id 是这本书的文献条目），位置和选中的字在子表 item_annotations。
-- 用 v36 就留好的 'annotation' 类型、照书库条目模型里 item_annotations 的样子（类型、颜色、位置、引文、块编号、排序键、标在哪一面）；
-- 这一版只有划线（highlight）、只有黄色，批注、下划线、框选以后加类型，评论以后加列。
-- 高亮和笔记一样这一版不进多设备同步：主表的三个同步触发器再跳过 'annotation'。

DROP TRIGGER IF EXISTS sync_dirty_library_items_insert;
DROP TRIGGER IF EXISTS sync_dirty_library_items_update;
DROP TRIGGER IF EXISTS sync_dirty_library_items_delete;
CREATE TRIGGER sync_dirty_library_items_insert AFTER INSERT ON library_items
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard) AND NEW.item_type NOT IN ('note', 'annotation')
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES('document', NEW.item_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;
CREATE TRIGGER sync_dirty_library_items_update AFTER UPDATE ON library_items
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard) AND NEW.item_type NOT IN ('note', 'annotation')
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES('document', NEW.item_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;
CREATE TRIGGER sync_dirty_library_items_delete AFTER DELETE ON library_items
WHEN NOT EXISTS (SELECT 1 FROM sync_apply_guard) AND OLD.item_type NOT IN ('note', 'annotation')
BEGIN
    INSERT INTO sync_dirty(kind, entity_key, changed_at)
    VALUES('document', OLD.item_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT(kind, entity_key) DO UPDATE SET changed_at = excluded.changed_at;
END;

CREATE TABLE IF NOT EXISTS item_annotations (
    item_id TEXT PRIMARY KEY REFERENCES library_items(item_id) ON DELETE CASCADE,
    -- 这本书（接口里的 document_id）
    file_id TEXT NOT NULL REFERENCES item_files(file_id) ON DELETE CASCADE,
    annotation_type TEXT NOT NULL CHECK (annotation_type IN ('highlight')),
    color TEXT NOT NULL CHECK (color IN ('yellow')),
    pane TEXT NOT NULL CHECK (pane IN ('source', 'translated')),
    page INTEGER NOT NULL CHECK (page >= 1),
    translation_version_id TEXT REFERENCES translation_versions(version_id) ON DELETE SET NULL,
    block_id TEXT,
    -- 这一页上的框：[{x, y, w, h}, …]，都是页宽高的比例（0–1），书库包校验过才写
    rects_json TEXT NOT NULL,
    -- 排序键：第一个框的 y（列表按 页、它、建的时间 排）
    sort_y REAL NOT NULL CHECK (sort_y >= 0 AND sort_y <= 1),
    quote_exact TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_item_annotations_file ON item_annotations(file_id, page, sort_y);

-- 删书时 item_files 那一行先走：子表行跟着外键删，主表那一行也一起删，不留孤条目
CREATE TRIGGER IF NOT EXISTS item_annotations_remove_item AFTER DELETE ON item_annotations
BEGIN
    DELETE FROM library_items WHERE item_id = OLD.item_id AND item_type = 'annotation';
END;
