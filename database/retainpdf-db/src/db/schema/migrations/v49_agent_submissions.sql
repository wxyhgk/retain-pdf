-- v49：AI 交的任务记账、超额挂起（2026-12-02，方案 docs/ops/planning/ai-data-access/20261202-用户定：AI超额的任务挂起.md）。
-- 一行是 AI 专用密钥交的一个任务：按页算的页数、交的那天（后端本地日期）、挂起原因。
-- 超额的任务照建、状态仍是 queued，`hold_reason` 不为空就不开跑（启动时、巡检时也不重新排队），用户同意后清空、记下 `approved_at`。
-- 当天用了多少 = 当天 `hold_reason` 为空、任务还在的行的页数合计（挂着的、挂着时被取消的不算）。
-- 先于任务落库写（挂起的任务一落库就不会被拉起来），所以不对 jobs 设外键；任务删了由触发器删这一行。
CREATE TABLE IF NOT EXISTS agent_submissions (
    job_id TEXT PRIMARY KEY,
    pages INTEGER NOT NULL CHECK (pages >= 0),
    local_date TEXT NOT NULL,
    submitted_at TEXT NOT NULL,
    hold_reason TEXT CHECK (hold_reason IS NULL OR hold_reason IN ('agent_job_max_pages', 'agent_daily_pages')),
    -- 挂起时的额度和当天已用（JSON：{"limit": …, "used_today": …}），给界面说清为什么挂着。
    hold_detail TEXT,
    approved_at TEXT
);
CREATE INDEX IF NOT EXISTS agent_submissions_local_date ON agent_submissions(local_date);
CREATE TRIGGER IF NOT EXISTS agent_submissions_follow_job_delete AFTER DELETE ON jobs
BEGIN
    DELETE FROM agent_submissions WHERE job_id = OLD.job_id;
END;
