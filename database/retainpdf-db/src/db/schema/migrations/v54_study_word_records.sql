-- v54：学习版的英文词，点过几次、见过几次（2026-12-25，方案 docs/ops/planning/study-version/20261225-记录点击和见过.md）。
-- 记的是「这个人认不认得这个词」，比书活得长：删书只断开关联，记录留着。只在本机，不进多设备同步。

-- 点一次一行；编号客户端给，重发不会重复记。
CREATE TABLE IF NOT EXISTS study_word_clicks (
    click_id TEXT PRIMARY KEY,
    -- 哪本书；空 = 书删了
    document_id TEXT REFERENCES item_files(file_id) ON DELETE SET NULL,
    -- 哪个学习版；空 = 没记，或版本删了
    translation_version_id TEXT REFERENCES translation_versions(version_id) ON DELETE SET NULL,
    -- 原形（按它汇总），和书上写的样子
    lemma TEXT NOT NULL,
    word TEXT NOT NULL,
    -- 被换掉的中文
    zh TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('general', 'term')),
    page INTEGER NOT NULL CHECK (page >= 1),
    block_id TEXT NOT NULL,
    -- 点的时候所在的那句话
    sentence TEXT NOT NULL DEFAULT '',
    -- 点的时刻（毫秒），客户端给
    clicked_at INTEGER NOT NULL CHECK (clicked_at >= 0)
);
CREATE INDEX IF NOT EXISTS idx_study_word_clicks_time ON study_word_clicks(clicked_at, click_id);
CREATE INDEX IF NOT EXISTS idx_study_word_clicks_lemma ON study_word_clicks(lemma, clicked_at);
CREATE INDEX IF NOT EXISTS idx_study_word_clicks_document ON study_word_clicks(document_id);
CREATE INDEX IF NOT EXISTS idx_study_word_clicks_version
    ON study_word_clicks(translation_version_id) WHERE translation_version_id IS NOT NULL;

-- 见过：书里的一处（书、块、词），一天只算一次。
CREATE TABLE IF NOT EXISTS study_word_sightings (
    document_id TEXT REFERENCES item_files(file_id) ON DELETE SET NULL,
    block_id TEXT NOT NULL,
    lemma TEXT NOT NULL,
    -- 用户那边的日期，YYYY-MM-DD
    seen_on TEXT NOT NULL CHECK (seen_on GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
    zh TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('general', 'term')),
    page INTEGER NOT NULL CHECK (page >= 1),
    UNIQUE (document_id, block_id, lemma, seen_on)
);
CREATE INDEX IF NOT EXISTS idx_study_word_sightings_lemma ON study_word_sightings(lemma);
