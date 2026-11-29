-- v47：阅读页提问的「改译文前问我」（2026-11-29 用户定，见 docs/ops/planning/reader-ask/20261129-用户定：AI控制树.md）。
-- AI 经控制树改译文时默认先问用户（经 ACP 桥发确认），开关关掉就直接改；默认开。没有那一行时照旧是默认。
ALTER TABLE ask_settings ADD COLUMN confirm_agent_edits INTEGER NOT NULL DEFAULT 1 CHECK (confirm_agent_edits IN (0, 1));
