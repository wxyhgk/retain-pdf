-- v57：学习版的设置（2026-12-26，方案 docs/ops/planning/study-version/20261226-自动生成的开关.md）。只有一行；没有这一行就是默认：翻完自动生成。
-- auto_since 是最近一次从关改成开的时刻：关着的那段时间里做完的译文不补。没关过是 NULL。
-- 只在这台后端上，不进多设备同步。

CREATE TABLE IF NOT EXISTS study_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    auto_generate INTEGER NOT NULL DEFAULT 1 CHECK (auto_generate IN (0, 1)),
    auto_since TEXT,
    updated_at TEXT NOT NULL
);
