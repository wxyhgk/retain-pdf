-- v53：阅读页手写笔迹（2026-12-25，方案 docs/ops/planning/reader-redesign/20261225-手写笔迹存书库-后端.md）。
-- 一笔一行，编号由画的那台设备给，同一本书里不重复。笔迹不是书库条目：不进回收站（真删）、不进多设备同步，删书跟着删。

CREATE TABLE IF NOT EXISTS reader_ink_strokes (
    -- 这本书（接口里的 document_id）
    document_id TEXT NOT NULL REFERENCES item_files(file_id) ON DELETE CASCADE,
    stroke_id TEXT NOT NULL,
    page INTEGER NOT NULL CHECK (page >= 1),
    pane TEXT NOT NULL CHECK (pane IN ('source', 'translated')),
    -- 画在译文上时是哪一版；空 = 没记版本
    translation_version_id TEXT REFERENCES translation_versions(version_id) ON DELETE SET NULL,
    tool TEXT NOT NULL CHECK (tool IN ('pen', 'pencil', 'highlighter')),
    color TEXT NOT NULL CHECK (color IN ('danger', 'accent', 'ok', 'gold')),
    -- 线宽，按页宽的比例
    width REAL NOT NULL CHECK (width > 0 AND width <= 1),
    -- [[x, y], …]，都是页宽高的比例（0–1），五位小数；书库包校验过才写
    points_json TEXT NOT NULL,
    -- 画完的时刻（毫秒），客户端给：重画、撤销恢复时叠放的先后不变
    drawn_at INTEGER NOT NULL CHECK (drawn_at >= 0),
    PRIMARY KEY (document_id, stroke_id)
);
CREATE INDEX IF NOT EXISTS idx_reader_ink_strokes_order
    ON reader_ink_strokes(document_id, page, drawn_at, stroke_id);
CREATE INDEX IF NOT EXISTS idx_reader_ink_strokes_version
    ON reader_ink_strokes(translation_version_id) WHERE translation_version_id IS NOT NULL;
