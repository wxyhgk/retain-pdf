-- 2026-12-24：后端托管的问答会话（docs/ops/planning/reader-ask/20261224-后端托管的问答会话.md）。回答由后端边答边存，重启以后能收拾。
--
-- - ask_conversation_messages.status：这条写完没有。`streaming` 正在答（只有回答会是它，别处不该把它当成定稿：上下文、同步都跳过）；
--   `complete` 答完了；`cancelled` 用户停掉；`failed` 出错；`interrupted` 后端停了或被杀，答到一半。以前的消息、前端自己追加的都是 `complete`。
-- - blocks_json：回答的内容按出现的顺序（正文、思考、工具调用、计划、子 agent）；`text`、`thought` 照旧是拼起来的正文和思考。以前的消息没有，留空。
-- - error_json：没答完的原因 `{reason, message}`。
-- - ask_agent_sessions：一个对话在一个 agent 那边的会话编号，加上「它听到了哪儿」（`heard_seq`、那时作废了几条、用的哪份压缩摘要）：
--   对不上就说明中间换过 agent、改过问、压缩过，那个会话不能接着用。另存用户选的设置项和 agent 上次报的设置项（打开对话不用起 agent 就能画）。
-- - ask_agent_processes：现在开着的 agent 进程（pid 加启动时间、起它时放进环境的记号），后端被强杀后下次启动照着清。
ALTER TABLE ask_conversation_messages ADD COLUMN status TEXT NOT NULL DEFAULT 'complete'
    CHECK (status IN ('streaming', 'complete', 'cancelled', 'failed', 'interrupted'));
ALTER TABLE ask_conversation_messages ADD COLUMN blocks_json TEXT;
ALTER TABLE ask_conversation_messages ADD COLUMN error_json TEXT;
CREATE INDEX IF NOT EXISTS idx_ask_conversation_messages_streaming ON ask_conversation_messages(conversation_id) WHERE status = 'streaming';

CREATE TABLE IF NOT EXISTS ask_agent_sessions (
    conversation_id TEXT NOT NULL REFERENCES ask_conversations(conversation_id) ON DELETE CASCADE,
    agent_id TEXT NOT NULL,
    -- agent 那边的会话编号（ACP 的 sessionId）；还没开过是空。
    session_id TEXT,
    heard_seq INTEGER NOT NULL DEFAULT 0,
    superseded_count INTEGER NOT NULL DEFAULT 0,
    compaction_id TEXT,
    -- 用户选过的设置项 {id: 值}。
    config_json TEXT NOT NULL DEFAULT '{}',
    -- agent 上次报的设置项；options_key 是报它时用的模型连接的指纹（自带 agent 换了模型，档位就不一样了）。
    options_json TEXT,
    options_key TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL,
    PRIMARY KEY (conversation_id, agent_id)
);
CREATE INDEX IF NOT EXISTS idx_ask_agent_sessions_agent ON ask_agent_sessions(agent_id, updated_at);

CREATE TABLE IF NOT EXISTS ask_agent_processes (
    run_id TEXT PRIMARY KEY,
    pid INTEGER NOT NULL,
    -- `<pid>@<启动时间指纹>`，见 retainpdf-proc 的 identity；读不到是空。
    identity TEXT,
    agent_id TEXT NOT NULL,
    conversation_id TEXT NOT NULL,
    started_at TEXT NOT NULL
);
