-- v55：笔记、高亮能标成「重点」（2026-12-26，方案 docs/ops/planning/reader-redesign/20261226-笔记高亮标成重点-后端.md）。
-- 阅读页的「全书的尺子」上，用户标的重点单独画一条线。以前的都不是重点。
-- 两列跟着笔记、高亮进多设备同步（谁变了的触发器看整行，不用改）。

ALTER TABLE item_notes ADD COLUMN important INTEGER NOT NULL DEFAULT 0 CHECK (important IN (0, 1));
ALTER TABLE item_annotations ADD COLUMN important INTEGER NOT NULL DEFAULT 0 CHECK (important IN (0, 1));
