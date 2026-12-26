-- v56：阅读页笔记的旧正文（2026-12-26，方案 docs/ops/planning/reader-redesign/20261226-笔记的版本和历史-后端.md）。
-- 正文被改掉之前留下的那一份。什么时候留、最多留几份在 db/item_note_versions.rs。只在本机，不进多设备同步。

CREATE TABLE IF NOT EXISTS item_note_versions (
    -- 越大越新；接口里的 version_id 是 'nv-<seq>'
    seq INTEGER PRIMARY KEY AUTOINCREMENT,
    -- 哪条笔记；真删（清回收站、删书）时跟着删
    item_id TEXT NOT NULL REFERENCES item_notes(item_id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    -- 什么时候被换下来的
    replaced_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_item_note_versions_note ON item_note_versions(item_id, seq);
