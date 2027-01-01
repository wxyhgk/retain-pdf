//! 中转服务自己的 SQLite 库：账号（邀请码当账号）、设备、订阅期、页额度流水（只追加，余额由流水算）、单、用量、每档的连接。
//! 邀请码、设备令牌、设备密钥、单的凭证只存 SHA-256；key 只存名字，原文在服务器环境变量或库旁边的 `keys.json` 里（见方案「密钥安全」）。

use std::path::Path;
use std::sync::{Arc, Mutex};

use anyhow::{Context, Result};
use chrono::{DateTime, Duration, Utc};
use rusqlite::{params, Connection, OptionalExtension, TransactionBehavior};
use serde::{Deserialize, Serialize};

use crate::billing::{self, Mode, Settlement};
use crate::cost::{known_prices, Price};
use crate::secrets::{hash_token, new_token};

/// 同一个库被别的连接占着时，最多等这么久。
const BUSY_WAIT: std::time::Duration = std::time::Duration::from_secs(10);

const SCHEMA: &str = r#"
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS accounts (
    account_id TEXT PRIMARY KEY,
    invite_hash TEXT NOT NULL UNIQUE,
    plan TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
    note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS devices (
    device_id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL REFERENCES accounts(account_id),
    token_hash TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    last_used_at TEXT,
    revoked_at TEXT,
    -- 客户端本机存的设备密钥的哈希（2026-12-24）：同一把再激活只换令牌。没带密钥的客户端是 NULL
    device_key_hash TEXT
);
CREATE TABLE IF NOT EXISTS periods (
    period_id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL REFERENCES accounts(account_id),
    plan TEXT NOT NULL,
    starts_at TEXT NOT NULL,
    ends_at TEXT NOT NULL,
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_periods_account ON periods(account_id, ends_at);
-- 页额度流水：grant（发放，正）、reserve（开单预扣，负）、refund（结算或取消退回，正）。余额 = 这一期的总和。
CREATE TABLE IF NOT EXISTS credit_ledger (
    entry_id INTEGER PRIMARY KEY AUTOINCREMENT,
    account_id TEXT NOT NULL REFERENCES accounts(account_id),
    period_id TEXT NOT NULL REFERENCES periods(period_id),
    kind TEXT NOT NULL CHECK (kind IN ('grant', 'reserve', 'refund')),
    credits INTEGER NOT NULL,
    order_id TEXT,
    note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ledger_period ON credit_ledger(period_id);
CREATE TABLE IF NOT EXISTS orders (
    order_id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL REFERENCES accounts(account_id),
    device_id TEXT NOT NULL REFERENCES devices(device_id),
    period_id TEXT NOT NULL REFERENCES periods(period_id),
    token_hash TEXT NOT NULL UNIQUE,
    mode TEXT NOT NULL CHECK (mode IN ('classic', 'agent', 'ocr')),
    pages INTEGER NOT NULL,
    credits_reserved INTEGER NOT NULL,
    token_budget INTEGER NOT NULL,
    tokens_used INTEGER NOT NULL DEFAULT 0,
    ocr_pages INTEGER NOT NULL DEFAULT 0,
    job_ref TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL CHECK (status IN ('open', 'settled', 'cancelled', 'expired')),
    translated_pages INTEGER,
    credits_charged INTEGER,
    anomaly TEXT,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    closed_at TEXT,
    -- 开单时定下的连接（Route 的 JSON，没有 key）：开着的单不跟着后台改。以前的单是 NULL，用这一档现在的
    route TEXT
);
CREATE INDEX IF NOT EXISTS idx_orders_open ON orders(status, expires_at);
CREATE TABLE IF NOT EXISTS usage (
    usage_id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT NOT NULL REFERENCES orders(order_id),
    account_id TEXT NOT NULL,
    route TEXT NOT NULL,
    model TEXT NOT NULL DEFAULT '',
    upstream_status INTEGER NOT NULL,
    input_tokens INTEGER NOT NULL DEFAULT 0,
    output_tokens INTEGER NOT NULL DEFAULT 0,
    cache_read_tokens INTEGER NOT NULL DEFAULT 0,
    cache_write_tokens INTEGER NOT NULL DEFAULT 0,
    ocr_pages INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    -- 这次花了多少微元，按当时的单价。不知道单价的是 NULL
    cost_micro INTEGER
);
CREATE INDEX IF NOT EXISTS idx_usage_account ON usage(account_id, created_at);
CREATE INDEX IF NOT EXISTS idx_usage_order ON usage(order_id);
-- 每档的连接（后台配，随时改）：classic、agent 是翻译，ocr 是 GLM-OCR。key 只存环境变量名。
CREATE TABLE IF NOT EXISTS routes (
    tier TEXT PRIMARY KEY CHECK (tier IN ('classic', 'agent', 'ocr')),
    protocol TEXT NOT NULL CHECK (protocol IN ('anthropic', 'openai', 'glm_ocr')),
    base_url TEXT NOT NULL,
    model TEXT NOT NULL,
    key_env TEXT NOT NULL,
    per_page_tokens INTEGER NOT NULL DEFAULT 0
);
-- 每档的备用：首选的 key 坏了按 position 从小到大换（2026-12-29）。首选还在 routes 里。
CREATE TABLE IF NOT EXISTS backup_routes (
    tier TEXT NOT NULL CHECK (tier IN ('classic', 'agent', 'ocr')),
    position INTEGER NOT NULL,
    protocol TEXT NOT NULL CHECK (protocol IN ('anthropic', 'openai', 'glm_ocr')),
    base_url TEXT NOT NULL,
    model TEXT NOT NULL,
    key_env TEXT NOT NULL,
    per_page_tokens INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (tier, position)
);
-- 后台改过的单价（每百万 token），没改过的用 cost.rs 里的（2026-12-29）。
CREATE TABLE IF NOT EXISTS model_prices (
    model TEXT PRIMARY KEY,
    input REAL NOT NULL,
    cache_read REAL NOT NULL,
    cache_write REAL NOT NULL,
    output REAL NOT NULL,
    rate REAL NOT NULL,
    updated_at TEXT NOT NULL
);
-- 管理页上做过什么（登录、开户、续期……），只追加。
CREATE TABLE IF NOT EXISTS admin_log (
    entry_id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT NOT NULL,
    account_id TEXT NOT NULL DEFAULT '',
    detail TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
);
"#;

/// 同一个账号最多同时开着几单。
pub const MAX_OPEN_ORDERS: i64 = 3;
/// 单开着多久没结算就按已用 token 收掉。
pub const ORDER_TTL_HOURS: i64 = 24;
/// 一单最多几页（防手滑）。
pub const MAX_ORDER_PAGES: i64 = 5000;

#[derive(Clone)]
pub struct Store {
    conn: Arc<Mutex<Connection>>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Route {
    pub tier: String,
    pub protocol: String,
    pub base_url: String,
    pub model: String,
    pub key_env: String,
    pub per_page_tokens: i64,
}

#[derive(Debug, Clone)]
pub struct Device {
    pub device_id: String,
    pub account_id: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct Me {
    pub plan: String,
    pub period_ends_at: Option<String>,
    pub credits_total: i64,
    pub credits_left: i64,
}

#[derive(Debug, Clone)]
pub struct Order {
    pub order_id: String,
    pub account_id: String,
    pub mode: Mode,
    pub pages: i64,
    pub credits_reserved: i64,
    pub token_budget: i64,
    pub tokens_used: i64,
    pub ocr_pages: i64,
    pub status: String,
    pub expires_at: DateTime<Utc>,
    pub route: Option<Route>,
}

#[derive(Debug, Clone, Serialize)]
pub struct OpenedOrder {
    pub order_id: String,
    /// 原文只在这里给出去一次。
    pub order_token: String,
    pub mode: Mode,
    pub pages: i64,
    pub credits_reserved: i64,
    pub token_budget: i64,
    pub expires_at: String,
    /// 这一档翻译走哪个协议（客户端按它选转发地址）。
    pub protocol: String,
    /// 这一档配的模型（转发时一律换成它；告诉客户端是为了按模型选参数，2026-12-04）。
    pub model: String,
}

pub enum Activation {
    Activated { device_token: String },
    InvalidInvite,
    AlreadyBound,
}

pub enum OpenOrder {
    Opened(OpenedOrder),
    NoPeriod,
    Insufficient { needed: i64, left: i64 },
    TooManyOpen,
}

pub enum CloseOrder {
    Closed(Settlement),
    NotFound,
    /// 早就结掉了（超时、解绑），带上那时扣了多少。
    NotOpen { charged: i64 },
}

/// 解绑了几台设备、顺手结掉几单。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Unbound {
    pub devices: usize,
    pub orders: usize,
}

/// 管理页上的一行。
#[derive(Debug, Clone, Serialize)]
pub struct AccountRow {
    pub account_id: String,
    pub plan: String,
    pub status: String,
    pub note: String,
    pub created_at: String,
    /// 当期的，到期了是 0。
    pub credits_left: i64,
    pub credits_total: i64,
    /// 当期什么时候到期；没有当期是 `None`。
    pub period_ends_at: Option<String>,
    /// 连续了的几期算在内，用到什么时候。
    pub paid_until: Option<String>,
    /// 绑着的电脑：名字、最后一次用的时间。
    pub device_name: Option<String>,
    pub last_used_at: Option<String>,
    /// 正在翻几本。
    pub open_orders: i64,
    /// 开户以来译成的页数。
    pub pages_total: i64,
    /// 开户以来扣掉的额度、API 花掉的微元。
    pub charged_total: i64,
    pub cost_micro: i64,
}

/// 管理页「翻译记录」的一行。
#[derive(Debug, Clone, Serialize)]
pub struct OrderRow {
    /// 翻页用。
    pub row: i64,
    pub account_id: String,
    pub note: String,
    pub mode: String,
    pub status: String,
    pub pages: i64,
    pub translated_pages: Option<i64>,
    pub credits_reserved: i64,
    pub credits_charged: Option<i64>,
    pub tokens: i64,
    pub anomaly: Option<String>,
    pub created_at: String,
    pub closed_at: Option<String>,
    /// 真用过的模型（中途换过的有几个，逗号隔开）；一次都没发出去的是开单时定的。
    pub model: String,
    pub requests: i64,
    pub failed_requests: i64,
    /// 最后一次失败，对方回的状态码。
    pub last_failure: Option<i64>,
    pub cost_micro: i64,
}

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct DayTotal {
    pub day: String,
    pub orders: i64,
    pub pages: i64,
    pub credits: i64,
    pub unfinished: i64,
    pub accounts: i64,
    /// 正在翻的。
    pub open: i64,
    /// `pages` 里精翻的、只识别的；剩下的是普通翻译。
    pub agent_pages: i64,
    pub ocr_pages: i64,
    /// API 花了多少微元。
    pub cost_micro: i64,
}

#[derive(Debug, Clone, Serialize)]
pub struct ModelCost {
    pub model: String,
    pub requests: i64,
    pub input: i64,
    pub cache_read: i64,
    pub cache_write: i64,
    pub output: i64,
    pub cost_micro: i64,
    /// 不知道单价、没算进去的请求数。
    pub unpriced: i64,
}

#[derive(Debug, Clone, Serialize)]
pub struct GrantRow {
    pub credits: i64,
    pub note: String,
    pub created_at: String,
    pub starts_at: String,
    pub ends_at: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct AdminRow {
    pub row: i64,
    pub action: String,
    pub account_id: String,
    pub note: String,
    pub detail: String,
    pub source: String,
    pub created_at: String,
}

/// 某一天扣了多少（北京时间）。
#[derive(Debug, Clone, Serialize)]
pub struct DayCredits {
    pub day: String,
    pub orders: i64,
    pub credits: i64,
}

fn now_text(now: DateTime<Utc>) -> String {
    now.to_rfc3339_opts(chrono::SecondsFormat::Secs, true)
}

fn parse_time(text: &str) -> DateTime<Utc> {
    DateTime::parse_from_rfc3339(text).map(|t| t.with_timezone(&Utc)).unwrap_or_else(|_| Utc::now())
}

fn short_id(prefix: &str) -> String {
    let token = new_token(prefix);
    token[..prefix.len() + 1 + 16].to_string()
}

impl Store {
    pub fn open(path: &Path) -> Result<Self> {
        let mut conn = Connection::open(path).with_context(|| format!("open {}", path.display()))?;
        conn.busy_timeout(BUSY_WAIT)?;
        switch_to_wal(&conn)?;
        conn.execute_batch(SCHEMA)?;
        upgrade(&mut conn)?;
        Ok(Self { conn: Arc::new(Mutex::new(conn)) })
    }

    fn with<T>(&self, f: impl FnOnce(&mut Connection) -> Result<T>) -> Result<T> {
        let mut conn = self.conn.lock().map_err(|_| anyhow::anyhow!("store lock poisoned"))?;
        f(&mut conn)
    }

    // ---- 后台 ----

    /// 建一个账号（邀请码就是账号）和第一期，发这一期的页额度。返回 (账号, 邀请码原文)。
    pub fn create_account(&self, plan: &str, months: i64, note: &str, now: DateTime<Utc>) -> Result<(String, String)> {
        let credits = billing::plan_credits(plan).with_context(|| format!("unknown plan {plan}"))?;
        let invite = new_token("inv");
        let account_id = short_id("acct");
        self.with(|conn| {
            let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
            tx.execute(
                "INSERT INTO accounts (account_id, invite_hash, plan, note, created_at) VALUES (?1, ?2, ?3, ?4, ?5)",
                params![account_id, hash_token(&invite), plan, note, now_text(now)],
            )?;
            insert_period(&tx, &account_id, plan, months, credits, now)?;
            tx.commit()?;
            Ok(())
        })?;
        Ok((account_id, invite))
    }

    /// 续一期（或换档）：新的一期从上一期结束（已经过了就从现在）开始，发新一期的页额度；上一期没用完的不带过来。
    pub fn renew(&self, account_id: &str, plan: Option<&str>, months: i64, now: DateTime<Utc>) -> Result<()> {
        self.with(|conn| {
            let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
            let current_plan: String = tx
                .query_row("SELECT plan FROM accounts WHERE account_id = ?1", params![account_id], |row| row.get(0))
                .optional()?
                .with_context(|| format!("no account {account_id}"))?;
            let plan = plan.unwrap_or(&current_plan).to_string();
            let credits = billing::plan_credits(&plan).with_context(|| format!("unknown plan {plan}"))?;
            let last_end: Option<String> = tx
                .query_row("SELECT MAX(ends_at) FROM periods WHERE account_id = ?1", params![account_id], |row| row.get(0))?;
            let start = last_end.map(|end| parse_time(&end)).filter(|end| *end > now).unwrap_or(now);
            insert_period(&tx, account_id, &plan, months, credits, start)?;
            tx.execute("UPDATE accounts SET plan = ?1 WHERE account_id = ?2", params![plan, account_id])?;
            tx.commit()?;
            Ok(())
        })
    }

    /// 给当期加页额度（补偿、内测加量、加购）。
    pub fn grant(&self, account_id: &str, credits: i64, note: &str, now: DateTime<Utc>) -> Result<()> {
        anyhow::ensure!(credits > 0, "credits must be positive");
        self.with(|conn| {
            let period = current_period(conn, account_id, now)?.context("account has no current period")?;
            conn.execute(
                "INSERT INTO credit_ledger (account_id, period_id, kind, credits, note, created_at) VALUES (?1, ?2, 'grant', ?3, ?4, ?5)",
                params![account_id, period.0, credits, note, now_text(now)],
            )?;
            Ok(())
        })
    }

    /// 改客户名字（开户时填的备注）。返回原来的。
    pub fn set_note(&self, account_id: &str, note: &str) -> Result<String> {
        self.with(|conn| {
            let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
            let old = tx.query_row("SELECT note FROM accounts WHERE account_id = ?1", params![account_id], |row| row.get(0))?;
            tx.execute("UPDATE accounts SET note = ?1 WHERE account_id = ?2", params![note, account_id])?;
            tx.commit()?;
            Ok(old)
        })
    }

    pub fn set_account_status(&self, account_id: &str, status: &str) -> Result<usize> {
        self.with(|conn| Ok(conn.execute("UPDATE accounts SET status = ?1 WHERE account_id = ?2", params![status, account_id])?))
    }

    /// 后台解绑：吊销这个账号的设备令牌（之后同一个邀请码能在别的设备上再激活），还开着的单当场按用量结掉（同取消，2026-12-25 用户定）。不结的话换了电脑，
    /// 旧电脑的单要占着「最多同时几单」的名额和预扣的页，等 [`ORDER_TTL_HOURS`] 小时才收。旧电脑上还在跑的任务随之停下。
    /// 没有绑着的设备时也结：以前解绑留下的单，再解绑一次就清掉。
    pub fn unbind_devices(&self, account_id: &str, now: DateTime<Utc>) -> Result<Unbound> {
        self.with(|conn| {
            let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
            let devices = tx.execute(
                "UPDATE devices SET revoked_at = ?1 WHERE account_id = ?2 AND revoked_at IS NULL",
                params![now_text(now), account_id],
            )?;
            let orders = open_orders(&tx, "account_id = ?1", account_id)?;
            for order in &orders {
                finish_order(&tx, order, "cancelled", &charge_by_tokens(order), None, now)?;
            }
            tx.commit()?;
            Ok(Unbound { devices, orders: orders.len() })
        })
    }

    pub fn set_route(&self, route: &Route) -> Result<()> {
        self.with(|conn| {
            conn.execute(
                "INSERT INTO routes (tier, protocol, base_url, model, key_env, per_page_tokens) VALUES (?1, ?2, ?3, ?4, ?5, ?6)
                 ON CONFLICT(tier) DO UPDATE SET protocol = excluded.protocol, base_url = excluded.base_url, model = excluded.model,
                     key_env = excluded.key_env, per_page_tokens = excluded.per_page_tokens",
                params![route.tier, route.protocol, route.base_url.trim_end_matches('/'), route.model, route.key_env, route.per_page_tokens],
            )?;
            Ok(())
        })
    }

    pub fn routes(&self) -> Result<Vec<Route>> {
        self.with(|conn| {
            let mut stmt = conn.prepare("SELECT tier, protocol, base_url, model, key_env, per_page_tokens FROM routes ORDER BY tier")?;
            let rows = stmt.query_map([], row_to_route)?;
            Ok(rows.collect::<rusqlite::Result<Vec<_>>>()?)
        })
    }

    pub fn route(&self, tier: &str) -> Result<Option<Route>> {
        self.with(|conn| {
            Ok(conn
                .query_row(
                    "SELECT tier, protocol, base_url, model, key_env, per_page_tokens FROM routes WHERE tier = ?1",
                    params![tier],
                    row_to_route,
                )
                .optional()?)
        })
    }

    /// 账号一览：(账号, 档位, 状态, 备注, 当期剩余页额度)。
    pub fn accounts(&self, now: DateTime<Utc>) -> Result<Vec<(String, String, String, String, i64)>> {
        self.with(|conn| {
            let mut stmt = conn.prepare("SELECT account_id, plan, status, note FROM accounts ORDER BY created_at")?;
            let rows = stmt
                .query_map([], |row| Ok((row.get(0)?, row.get(1)?, row.get(2)?, row.get(3)?)))?
                .collect::<rusqlite::Result<Vec<(String, String, String, String)>>>()?;
            rows.into_iter()
                .map(|(id, plan, status, note)| {
                    let left = match current_period(conn, &id, now)? {
                        Some((period, _)) => balance(conn, &period)?,
                        None => 0,
                    };
                    Ok((id, plan, status, note, left))
                })
                .collect()
        })
    }

    /// 这一档的首选和备用，按先后。
    pub fn tier_routes(&self, tier: &str) -> Result<Vec<Route>> {
        self.with(|conn| {
            let mut stmt = conn.prepare(
                "SELECT tier, protocol, base_url, model, key_env, per_page_tokens FROM (
                     SELECT tier, protocol, base_url, model, key_env, per_page_tokens, 0 AS position FROM routes WHERE tier = ?1
                     UNION ALL SELECT tier, protocol, base_url, model, key_env, per_page_tokens, position FROM backup_routes WHERE tier = ?1
                 ) ORDER BY position",
            )?;
            let rows = stmt.query_map(params![tier], row_to_route)?;
            Ok(rows.collect::<rusqlite::Result<Vec<_>>>()?)
        })
    }

    /// 整个换掉这一档的首选（第一个）和备用。
    pub fn set_tier_routes(&self, tier: &str, routes: &[Route]) -> Result<()> {
        anyhow::ensure!(!routes.is_empty(), "a tier needs at least one route");
        self.with(|conn| {
            let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
            tx.execute("DELETE FROM backup_routes WHERE tier = ?1", params![tier])?;
            tx.execute("DELETE FROM routes WHERE tier = ?1", params![tier])?;
            for (position, route) in routes.iter().enumerate() {
                let (table, column, value) = if position == 0 { ("routes", "", "") } else { ("backup_routes", ", position", ", ?7") };
                let sql = format!(
                    "INSERT INTO {table} (tier, protocol, base_url, model, key_env, per_page_tokens{column}) VALUES (?1, ?2, ?3, ?4, ?5, ?6{value})"
                );
                let position = position as i64;
                let mut values: Vec<&dyn rusqlite::ToSql> =
                    vec![&tier, &route.protocol, &route.base_url, &route.model, &route.key_env, &route.per_page_tokens];
                if position > 0 {
                    values.push(&position);
                }
                tx.execute(&sql, &values[..])?;
            }
            tx.commit()?;
            Ok(())
        })
    }

    pub fn has_account(&self, account_id: &str) -> Result<bool> {
        self.with(|conn| {
            let found: i64 = conn.query_row("SELECT COUNT(*) FROM accounts WHERE account_id = ?1", params![account_id], |row| row.get(0))?;
            Ok(found > 0)
        })
    }

    /// 管理页的账户列表，新开的在前。
    pub fn account_rows(&self, now: DateTime<Utc>) -> Result<Vec<AccountRow>> {
        let mut rows = self.with(|conn| {
            let mut stmt = conn.prepare(
                "SELECT a.account_id, a.plan, a.status, a.note, a.created_at,
                        (SELECT MAX(p.ends_at) FROM periods p WHERE p.account_id = a.account_id), d.name, d.last_used_at,
                        (SELECT COUNT(*) FROM orders o WHERE o.account_id = a.account_id AND o.status = 'open'),
                        (SELECT COALESCE(SUM(o.translated_pages), 0) FROM orders o WHERE o.account_id = a.account_id),
                        (SELECT COALESCE(SUM(o.credits_charged), 0) FROM orders o WHERE o.account_id = a.account_id),
                        (SELECT COALESCE(SUM(u.cost_micro), 0) FROM usage u WHERE u.account_id = a.account_id)
                 FROM accounts a LEFT JOIN devices d ON d.account_id = a.account_id AND d.revoked_at IS NULL
                 GROUP BY a.account_id ORDER BY a.created_at DESC, a.account_id",
            )?;
            let rows = stmt.query_map([], |row| {
                Ok(AccountRow {
                    account_id: row.get(0)?,
                    plan: row.get(1)?,
                    status: row.get(2)?,
                    note: row.get(3)?,
                    created_at: row.get(4)?,
                    paid_until: row.get(5)?,
                    device_name: row.get(6)?,
                    last_used_at: row.get(7)?,
                    open_orders: row.get(8)?,
                    pages_total: row.get(9)?,
                    charged_total: row.get(10)?,
                    cost_micro: row.get(11)?,
                    credits_left: 0,
                    credits_total: 0,
                    period_ends_at: None,
                })
            })?;
            Ok(rows.collect::<rusqlite::Result<Vec<_>>>()?)
        })?;
        for row in &mut rows {
            let me = self.me(&row.account_id, now)?;
            (row.credits_left, row.credits_total, row.period_ends_at) = (me.credits_left, me.credits_total, me.period_ends_at);
        }
        Ok(rows)
    }

    /// 最近 60 个有用量的日子，新的在前。只算结掉的单。
    pub fn daily_credits(&self, account_id: &str) -> Result<Vec<DayCredits>> {
        self.with(|conn| {
            let mut stmt = conn.prepare(
                "SELECT date(closed_at, '+8 hours') AS day, COUNT(*), COALESCE(SUM(credits_charged), 0) FROM orders
                 WHERE account_id = ?1 AND closed_at IS NOT NULL GROUP BY day ORDER BY day DESC LIMIT 60",
            )?;
            let rows = stmt.query_map(params![account_id], |row| {
                Ok(DayCredits { day: row.get(0)?, orders: row.get(1)?, credits: row.get(2)? })
            })?;
            Ok(rows.collect::<rusqlite::Result<Vec<_>>>()?)
        })
    }

    /// 最近的翻译，新的在前。`account_id` 空的是所有账号；`before` 是上一页最后一条的 `row`。
    pub fn order_rows(&self, account_id: &str, before: i64, limit: i64) -> Result<Vec<OrderRow>> {
        self.with(|conn| {
            let mut stmt = conn.prepare(
                "SELECT o.rowid, o.account_id, a.note, o.mode, o.status, o.pages, o.translated_pages, o.credits_reserved, o.credits_charged,
                        o.tokens_used, o.anomaly, o.created_at, o.closed_at,
                        COALESCE((SELECT GROUP_CONCAT(DISTINCT u.model) FROM usage u
                                  WHERE u.order_id = o.order_id AND (o.mode = 'ocr' OR u.route <> 'glm.layout_parsing')),
                                 json_extract(o.route, '$.model'), ''),
                        (SELECT COUNT(*) FROM usage u WHERE u.order_id = o.order_id),
                        (SELECT COUNT(*) FROM usage u WHERE u.order_id = o.order_id AND u.upstream_status >= 400),
                        (SELECT u.upstream_status FROM usage u WHERE u.order_id = o.order_id AND u.upstream_status >= 400
                         ORDER BY u.usage_id DESC LIMIT 1),
                        (SELECT COALESCE(SUM(u.cost_micro), 0) FROM usage u WHERE u.order_id = o.order_id)
                 FROM orders o JOIN accounts a ON a.account_id = o.account_id
                 WHERE (?1 = '' OR o.account_id = ?1) AND o.rowid < ?2 ORDER BY o.rowid DESC LIMIT ?3",
            )?;
            let rows = stmt.query_map(params![account_id, before, limit], |row| {
                Ok(OrderRow {
                    row: row.get(0)?,
                    account_id: row.get(1)?,
                    note: row.get(2)?,
                    mode: row.get(3)?,
                    status: row.get(4)?,
                    pages: row.get(5)?,
                    translated_pages: row.get(6)?,
                    credits_reserved: row.get(7)?,
                    credits_charged: row.get(8)?,
                    tokens: row.get(9)?,
                    anomaly: row.get(10)?,
                    created_at: row.get(11)?,
                    closed_at: row.get(12)?,
                    model: row.get(13)?,
                    requests: row.get(14)?,
                    failed_requests: row.get(15)?,
                    last_failure: row.get(16)?,
                    cost_micro: row.get(17)?,
                })
            })?;
            Ok(rows.collect::<rusqlite::Result<Vec<_>>>()?)
        })
    }

    /// 从 `since` 起每天的合计（北京时间，按开单那天），新的在前。没译完：取消、超时，或者一页都没译成。
    pub fn day_totals(&self, since: DateTime<Utc>) -> Result<Vec<DayTotal>> {
        self.with(|conn| {
            let mut stmt = conn.prepare(
                "SELECT date(created_at, '+8 hours') AS day, COUNT(*), COALESCE(SUM(translated_pages), 0), COALESCE(SUM(credits_charged), 0),
                        SUM(status IN ('cancelled', 'expired') OR (status = 'settled' AND translated_pages = 0)), COUNT(DISTINCT account_id),
                        SUM(status = 'open'), SUM(IIF(mode = 'agent', COALESCE(translated_pages, 0), 0)),
                        SUM(IIF(mode = 'ocr', COALESCE(translated_pages, 0), 0)),
                        COALESCE(SUM((SELECT SUM(u.cost_micro) FROM usage u WHERE u.order_id = orders.order_id)), 0)
                 FROM orders WHERE created_at >= ?1 GROUP BY day ORDER BY day DESC",
            )?;
            let rows = stmt.query_map(params![now_text(since)], |row| {
                Ok(DayTotal {
                    day: row.get(0)?,
                    orders: row.get(1)?,
                    pages: row.get(2)?,
                    credits: row.get(3)?,
                    unfinished: row.get(4)?,
                    accounts: row.get(5)?,
                    open: row.get(6)?,
                    agent_pages: row.get(7)?,
                    ocr_pages: row.get(8)?,
                    cost_micro: row.get(9)?,
                })
            })?;
            Ok(rows.collect::<rusqlite::Result<Vec<_>>>()?)
        })
    }

    /// 发过的额度（套餐、另外加的），新的在前。
    pub fn grants(&self, account_id: &str) -> Result<Vec<GrantRow>> {
        self.with(|conn| {
            let mut stmt = conn.prepare(
                "SELECT l.credits, l.note, l.created_at, p.starts_at, p.ends_at FROM credit_ledger l JOIN periods p ON p.period_id = l.period_id
                 WHERE l.account_id = ?1 AND l.kind = 'grant' ORDER BY l.entry_id DESC LIMIT 60",
            )?;
            let rows = stmt.query_map(params![account_id], |row| {
                Ok(GrantRow { credits: row.get(0)?, note: row.get(1)?, created_at: row.get(2)?, starts_at: row.get(3)?, ends_at: row.get(4)? })
            })?;
            Ok(rows.collect::<rusqlite::Result<Vec<_>>>()?)
        })
    }

    /// 管理页上做过什么，新的在前。
    pub fn admin_rows(&self, before: i64, limit: i64) -> Result<Vec<AdminRow>> {
        self.with(|conn| {
            let mut stmt = conn.prepare(
                "SELECT l.entry_id, l.action, l.account_id, COALESCE(a.note, ''), l.detail, l.source, l.created_at
                 FROM admin_log l LEFT JOIN accounts a ON a.account_id = l.account_id WHERE l.entry_id < ?1 ORDER BY l.entry_id DESC LIMIT ?2",
            )?;
            let rows = stmt.query_map(params![before, limit], |row| {
                Ok(AdminRow {
                    row: row.get(0)?,
                    action: row.get(1)?,
                    account_id: row.get(2)?,
                    note: row.get(3)?,
                    detail: row.get(4)?,
                    source: row.get(5)?,
                    created_at: row.get(6)?,
                })
            })?;
            Ok(rows.collect::<rusqlite::Result<Vec<_>>>()?)
        })
    }

    pub fn prices(&self) -> Result<Vec<Price>> {
        self.with(|conn| read_prices(conn))
    }

    /// 改一个模型的单价。以前没算出钱的补上；`all` 把以前的都按新单价重算。
    pub fn set_price(&self, price: &Price, all: bool, now: DateTime<Utc>) -> Result<()> {
        self.with(|conn| {
            let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
            tx.execute(
                "INSERT OR REPLACE INTO model_prices (model, input, cache_read, cache_write, output, rate, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
                params![price.model, price.input, price.cache_read, price.cache_write, price.output, price.rate, now_text(now)],
            )?;
            fill_costs(&tx, price, all)?;
            tx.commit()?;
            Ok(())
        })
    }

    /// 从 `since` 起每个模型用了多少、花了多少，贵的在前。
    pub fn model_costs(&self, since: DateTime<Utc>) -> Result<Vec<ModelCost>> {
        self.with(|conn| {
            let mut stmt = conn.prepare(
                "SELECT model, COUNT(*), SUM(input_tokens), SUM(cache_read_tokens), SUM(cache_write_tokens), SUM(output_tokens),
                        COALESCE(SUM(cost_micro), 0), SUM(cost_micro IS NULL)
                 FROM usage WHERE created_at >= ?1 AND upstream_status < 400 GROUP BY model ORDER BY 7 DESC, model",
            )?;
            let rows = stmt.query_map(params![now_text(since)], |row| {
                Ok(ModelCost {
                    model: row.get(0)?,
                    requests: row.get(1)?,
                    input: row.get(2)?,
                    cache_read: row.get(3)?,
                    cache_write: row.get(4)?,
                    output: row.get(5)?,
                    cost_micro: row.get(6)?,
                    unpriced: row.get(7)?,
                })
            })?;
            Ok(rows.collect::<rusqlite::Result<Vec<_>>>()?)
        })
    }

    pub fn log_admin(&self, action: &str, account_id: &str, detail: &str, source: &str, now: DateTime<Utc>) -> Result<()> {
        self.with(|conn| {
            conn.execute(
                "INSERT INTO admin_log (action, account_id, detail, source, created_at) VALUES (?1, ?2, ?3, ?4, ?5)",
                params![action, account_id, detail, source, now_text(now)],
            )?;
            Ok(())
        })
    }

    /// 用量汇总：按账号和天（UTC），(日期, 账号, 请求数, 输入, 输出, 缓存读, OCR 页, 结算扣的页额度)。
    pub fn usage_report(&self, since: &str) -> Result<Vec<(String, String, i64, i64, i64, i64, i64, i64)>> {
        self.with(|conn| {
            let mut stmt = conn.prepare(
                "SELECT substr(u.created_at, 1, 10) AS day, u.account_id, COUNT(*), SUM(u.input_tokens), SUM(u.output_tokens),
                        SUM(u.cache_read_tokens), SUM(u.ocr_pages),
                        (SELECT COALESCE(SUM(o.credits_charged), 0) FROM orders o
                         WHERE o.account_id = u.account_id AND substr(o.closed_at, 1, 10) = substr(u.created_at, 1, 10))
                 FROM usage u WHERE u.created_at >= ?1 GROUP BY day, u.account_id ORDER BY day, u.account_id",
            )?;
            let rows = stmt.query_map(params![since], |row| {
                Ok((row.get(0)?, row.get(1)?, row.get(2)?, row.get(3)?, row.get(4)?, row.get(5)?, row.get(6)?, row.get(7)?))
            })?;
            Ok(rows.collect::<rusqlite::Result<Vec<_>>>()?)
        })
    }

    // ---- 客户端 ----

    /// 邀请码激活这台设备：一个邀请码同时只绑一台设备（后台解绑后才能换）。绑着的就是带同一把设备密钥的这台时
    /// （上次的回复丢了、用户在本机解绑过）换发新令牌、旧令牌当场作废，设备还是那一行；密钥不同、没带密钥都是已绑定。
    /// 单和额度记在账号上，换令牌不影响。
    pub fn activate(&self, invite_code: &str, device_name: &str, device_key: Option<&str>, now: DateTime<Utc>) -> Result<Activation> {
        self.with(|conn| {
            let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
            let account: Option<(String, String)> = tx
                .query_row(
                    "SELECT account_id, status FROM accounts WHERE invite_hash = ?1",
                    params![hash_token(invite_code)],
                    |row| Ok((row.get(0)?, row.get(1)?)),
                )
                .optional()?;
            let Some((account_id, status)) = account else { return Ok(Activation::InvalidInvite) };
            if status != "active" {
                return Ok(Activation::InvalidInvite);
            }
            let token = new_token("dev");
            let name: String = device_name.chars().filter(|c| !c.is_control()).take(80).collect();
            let key_hash = device_key.map(hash_token);
            if let Some(key_hash) = &key_hash {
                let renewed = tx.execute(
                    "UPDATE devices SET token_hash = ?1, name = ?2 WHERE account_id = ?3 AND device_key_hash = ?4 AND revoked_at IS NULL",
                    params![hash_token(&token), name, account_id, key_hash],
                )?;
                if renewed > 0 {
                    tx.commit()?;
                    return Ok(Activation::Activated { device_token: token });
                }
            }
            let bound: i64 = tx.query_row(
                "SELECT COUNT(*) FROM devices WHERE account_id = ?1 AND revoked_at IS NULL",
                params![account_id],
                |row| row.get(0),
            )?;
            if bound > 0 {
                return Ok(Activation::AlreadyBound);
            }
            tx.execute(
                "INSERT INTO devices (device_id, account_id, token_hash, name, created_at, device_key_hash) VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
                params![short_id("device"), account_id, hash_token(&token), name, now_text(now), key_hash],
            )?;
            tx.commit()?;
            Ok(Activation::Activated { device_token: token })
        })
    }

    /// 设备令牌 → 设备（吊销了、账号停了都是 None）。顺手记最近使用时间。
    pub fn authenticate_device(&self, token: &str, now: DateTime<Utc>) -> Result<Option<Device>> {
        self.with(|conn| {
            let device: Option<Device> = conn
                .query_row(
                    "SELECT d.device_id, d.account_id FROM devices d JOIN accounts a ON a.account_id = d.account_id
                     WHERE d.token_hash = ?1 AND d.revoked_at IS NULL AND a.status = 'active'",
                    params![hash_token(token)],
                    |row| Ok(Device { device_id: row.get(0)?, account_id: row.get(1)? }),
                )
                .optional()?;
            if let Some(device) = &device {
                conn.execute("UPDATE devices SET last_used_at = ?1 WHERE device_id = ?2", params![now_text(now), device.device_id])?;
            }
            Ok(device)
        })
    }

    pub fn me(&self, account_id: &str, now: DateTime<Utc>) -> Result<Me> {
        self.with(|conn| {
            let plan: String = conn.query_row("SELECT plan FROM accounts WHERE account_id = ?1", params![account_id], |row| row.get(0))?;
            let Some((period, ends_at)) = current_period(conn, account_id, now)? else {
                return Ok(Me { plan, period_ends_at: None, credits_total: 0, credits_left: 0 });
            };
            let total: i64 = conn.query_row(
                "SELECT COALESCE(SUM(credits), 0) FROM credit_ledger WHERE period_id = ?1 AND kind = 'grant'",
                params![period],
                |row| row.get(0),
            )?;
            Ok(Me { plan, period_ends_at: Some(ends_at), credits_total: total, credits_left: balance(conn, &period)? })
        })
    }

    /// 开单：按 `页数 × 倍数` 预扣当期页额度，token 上限 `页数 × 这一档每页上限`。
    pub fn open_order(&self, device: &Device, mode: Mode, pages: i64, job_ref: &str, route: &Route, now: DateTime<Utc>) -> Result<OpenOrder> {
        self.with(|conn| {
            let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
            let Some((period, _)) = current_period(&tx, &device.account_id, now)? else { return Ok(OpenOrder::NoPeriod) };
            let open: i64 = tx.query_row(
                "SELECT COUNT(*) FROM orders WHERE account_id = ?1 AND status = 'open'",
                params![device.account_id],
                |row| row.get(0),
            )?;
            if open >= MAX_OPEN_ORDERS {
                return Ok(OpenOrder::TooManyOpen);
            }
            let needed = mode.credits(pages);
            let left = balance(&tx, &period)?;
            if needed > left {
                return Ok(OpenOrder::Insufficient { needed, left });
            }
            let order_id = short_id("order");
            let token = new_token("ord");
            let budget = pages * route.per_page_tokens.max(1);
            let expires_at = now + Duration::hours(ORDER_TTL_HOURS);
            tx.execute(
                "INSERT INTO orders (order_id, account_id, device_id, period_id, token_hash, mode, pages, credits_reserved,
                     token_budget, job_ref, status, created_at, expires_at, route)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, 'open', ?11, ?12, ?13)",
                params![
                    order_id, device.account_id, device.device_id, period, hash_token(&token), mode.as_str(), pages, needed,
                    budget, job_ref, now_text(now), now_text(expires_at), serde_json::to_string(route)?
                ],
            )?;
            tx.execute(
                "INSERT INTO credit_ledger (account_id, period_id, kind, credits, order_id, created_at) VALUES (?1, ?2, 'reserve', ?3, ?4, ?5)",
                params![device.account_id, period, -needed, order_id, now_text(now)],
            )?;
            tx.commit()?;
            Ok(OpenOrder::Opened(OpenedOrder {
                order_id,
                order_token: token,
                mode,
                pages,
                credits_reserved: needed,
                token_budget: budget,
                expires_at: now_text(expires_at),
                protocol: route.protocol.clone(),
                model: route.model.clone(),
            }))
        })
    }

    /// 单的凭证 → 单（不管状态，调用方看）。
    pub fn order_by_token(&self, token: &str) -> Result<Option<Order>> {
        self.with(|conn| {
            Ok(conn
                .query_row(
                    "SELECT order_id, account_id, mode, pages, credits_reserved, token_budget, tokens_used, ocr_pages, status, expires_at, route
                     FROM orders WHERE token_hash = ?1",
                    params![hash_token(token)],
                    row_to_order,
                )
                .optional()?)
        })
    }

    /// 记一次转发的用量，加到这单上。
    #[allow(clippy::too_many_arguments)]
    pub fn record_usage(
        &self,
        order: &Order,
        route: &str,
        model: &str,
        upstream_status: u16,
        usage: &crate::proxy::Usage,
        now: DateTime<Utc>,
    ) -> Result<()> {
        self.with(|conn| {
            let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
            let cost = read_prices(&tx)?.iter().find(|price| price.model == model).map(|price| price.cost_micro(usage));
            tx.execute(
                "INSERT INTO usage (order_id, account_id, route, model, upstream_status, input_tokens, output_tokens, cache_read_tokens,
                     cache_write_tokens, ocr_pages, created_at, cost_micro)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)",
                params![
                    order.order_id, order.account_id, route, model, upstream_status, usage.input, usage.output, usage.cache_read,
                    usage.cache_write, usage.ocr_pages, now_text(now), cost
                ],
            )?;
            tx.execute(
                "UPDATE orders SET tokens_used = tokens_used + ?1, ocr_pages = ocr_pages + ?2 WHERE order_id = ?3",
                params![usage.billable_tokens(), usage.ocr_pages, order.order_id],
            )?;
            tx.commit()?;
            Ok(())
        })
    }

    /// 结算：按实际译成的页扣，剩下的退回（OCR 看到的页数封顶）。
    pub fn settle_order(&self, account_id: &str, order_id: &str, translated_pages: i64, now: DateTime<Utc>) -> Result<CloseOrder> {
        self.close_order(account_id, order_id, now, "settled", |order| {
            billing::settle(order.credits_reserved, order.mode, translated_pages, order.ocr_pages)
        }, Some(translated_pages))
    }

    /// 取消（任务失败或用户取消）：按已用 token 折成页扣，其余退回；没用 token 的全退（2026-12-04 用户定，以前是全退）。
    pub fn cancel_order(&self, account_id: &str, order_id: &str, now: DateTime<Utc>) -> Result<CloseOrder> {
        self.close_order(account_id, order_id, now, "cancelled", charge_by_tokens, None)
    }

    fn close_order(
        &self,
        account_id: &str,
        order_id: &str,
        now: DateTime<Utc>,
        status: &str,
        settle: impl FnOnce(&Order) -> Settlement,
        translated_pages: Option<i64>,
    ) -> Result<CloseOrder> {
        self.with(|conn| {
            let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
            let order = tx
                .query_row(
                    "SELECT order_id, account_id, mode, pages, credits_reserved, token_budget, tokens_used, ocr_pages, status, expires_at, route
                     FROM orders WHERE order_id = ?1 AND account_id = ?2",
                    params![order_id, account_id],
                    row_to_order,
                )
                .optional()?;
            let Some(order) = order else { return Ok(CloseOrder::NotFound) };
            if order.status != "open" {
                let charged: Option<i64> =
                    tx.query_row("SELECT credits_charged FROM orders WHERE order_id = ?1", params![order_id], |row| row.get(0))?;
                return Ok(CloseOrder::NotOpen { charged: charged.unwrap_or(0) });
            }
            let settled = settle(&order);
            finish_order(&tx, &order, status, &settled, translated_pages, now)?;
            tx.commit()?;
            Ok(CloseOrder::Closed(settled))
        })
    }

    /// 超时没结算的单：按已用 token 折成页收掉，其余退回。返回处理了几单。
    pub fn expire_orders(&self, now: DateTime<Utc>) -> Result<usize> {
        self.with(|conn| {
            let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
            let orders = open_orders(&tx, "expires_at <= ?1", &now_text(now))?;
            for order in &orders {
                finish_order(&tx, order, "expired", &charge_by_tokens(order), None, now)?;
            }
            tx.commit()?;
            Ok(orders.len())
        })
    }
}

/// 换成 WAL。老库第一次换时要独占整个库，别的连接也正在打开它，SQLite 就直接报 locked，不按 `busy_timeout` 等，
/// 所以在这里自己重试；已经是 WAL 的库一次就过。
fn switch_to_wal(conn: &Connection) -> Result<()> {
    let deadline = std::time::Instant::now() + BUSY_WAIT;
    loop {
        match conn.execute_batch("PRAGMA journal_mode = WAL") {
            Err(error) if is_busy(&error) && std::time::Instant::now() < deadline => std::thread::sleep(std::time::Duration::from_millis(10)),
            result => return result.context("switch to WAL"),
        }
    }
}

fn is_busy(error: &rusqlite::Error) -> bool {
    matches!(error.sqlite_error_code(), Some(rusqlite::ErrorCode::DatabaseBusy | rusqlite::ErrorCode::DatabaseLocked))
}

/// 现在的单价：库里改过的盖掉 cost.rs 里的。
fn read_prices(conn: &Connection) -> Result<Vec<Price>> {
    let mut stmt = conn.prepare("SELECT model, input, cache_read, cache_write, output, rate FROM model_prices ORDER BY model")?;
    let rows = stmt.query_map([], |row| {
        Ok(Price { model: row.get(0)?, input: row.get(1)?, cache_read: row.get(2)?, cache_write: row.get(3)?, output: row.get(4)?, rate: row.get(5)? })
    })?;
    let mut prices = rows.collect::<rusqlite::Result<Vec<_>>>()?;
    for price in known_prices() {
        if !prices.iter().any(|one| one.model == price.model) {
            prices.push(price);
        }
    }
    Ok(prices)
}

/// 给这个模型还没算过钱的请求补上；`all` 连算过的一起重算。失败的请求不花钱。
fn fill_costs(conn: &Connection, price: &Price, all: bool) -> Result<()> {
    conn.execute(
        "UPDATE usage SET cost_micro = CAST(ROUND((input_tokens * ?2 + cache_read_tokens * ?3 + cache_write_tokens * ?4 + output_tokens * ?5) * ?6) AS INTEGER)
         WHERE model = ?1 AND (?7 OR cost_micro IS NULL)",
        params![price.model, price.input, price.cache_read, price.cache_write, price.output, price.rate, all],
    )?;
    Ok(())
}

/// 老库补上后来加的列。服务和后台命令可能同时打开同一个库，所以在写事务里先查再加。
fn upgrade(conn: &mut Connection) -> Result<()> {
    let tx = conn.transaction_with_behavior(TransactionBehavior::Immediate)?;
    let has_key: bool =
        tx.query_row("SELECT COUNT(*) FROM pragma_table_info('devices') WHERE name = 'device_key_hash'", [], |row| row.get::<_, i64>(0))? > 0;
    if !has_key {
        tx.execute_batch("ALTER TABLE devices ADD COLUMN device_key_hash TEXT")?;
    }
    let has_route: bool = tx.query_row("SELECT COUNT(*) FROM pragma_table_info('orders') WHERE name = 'route'", [], |row| row.get::<_, i64>(0))? > 0;
    if !has_route {
        tx.execute_batch("ALTER TABLE orders ADD COLUMN route TEXT")?;
    }
    let has_cost: bool = tx.query_row("SELECT COUNT(*) FROM pragma_table_info('usage') WHERE name = 'cost_micro'", [], |row| row.get::<_, i64>(0))? > 0;
    if !has_cost {
        tx.execute_batch("ALTER TABLE usage ADD COLUMN cost_micro INTEGER")?;
    }
    for price in read_prices(&tx)? {
        fill_costs(&tx, &price, false)?;
    }
    tx.commit()?;
    Ok(())
}

/// 还开着的单里符合 `filter`（只许写死的条件，`?1` 是 `value`）的。
fn open_orders(tx: &rusqlite::Transaction<'_>, filter: &'static str, value: &str) -> Result<Vec<Order>> {
    let mut stmt = tx.prepare(&format!(
        "SELECT order_id, account_id, mode, pages, credits_reserved, token_budget, tokens_used, ocr_pages, status, expires_at, route
         FROM orders WHERE status = 'open' AND {filter}"
    ))?;
    let rows = stmt.query_map(params![value], row_to_order)?;
    Ok(rows.collect::<rusqlite::Result<Vec<_>>>()?)
}

/// 按这单已用的 token 收：每页上限按开单时的 `token_budget / 页数`。
fn charge_by_tokens(order: &Order) -> Settlement {
    let per_page = (order.token_budget / order.pages.max(1)).max(1);
    billing::expire(order.credits_reserved, order.mode, order.tokens_used, per_page, order.ocr_pages)
}

/// 从 `start` 起连着建 `months` 期，每期 30 天、各发一次这一档的页额度（当月没用完清零：余额只算本期的流水）。
fn insert_period(tx: &rusqlite::Transaction<'_>, account_id: &str, plan: &str, months: i64, credits: i64, start: DateTime<Utc>) -> Result<()> {
    for month in 0..months.max(1) {
        let period_start = start + Duration::days(30 * month);
        let period_end = period_start + Duration::days(30);
        let period_id = short_id("period");
        tx.execute(
            "INSERT INTO periods (period_id, account_id, plan, starts_at, ends_at, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
            params![period_id, account_id, plan, now_text(period_start), now_text(period_end), now_text(Utc::now())],
        )?;
        tx.execute(
            "INSERT INTO credit_ledger (account_id, period_id, kind, credits, note, created_at) VALUES (?1, ?2, 'grant', ?3, ?4, ?5)",
            params![account_id, period_id, credits, format!("plan {plan}"), now_text(period_start)],
        )?;
    }
    Ok(())
}

fn current_period(conn: &Connection, account_id: &str, now: DateTime<Utc>) -> Result<Option<(String, String)>> {
    let now = now_text(now);
    Ok(conn
        .query_row(
            "SELECT period_id, ends_at FROM periods WHERE account_id = ?1 AND starts_at <= ?2 AND ends_at > ?2
             ORDER BY starts_at DESC LIMIT 1",
            params![account_id, now],
            |row| Ok((row.get(0)?, row.get(1)?)),
        )
        .optional()?)
}

fn balance(conn: &Connection, period_id: &str) -> Result<i64> {
    Ok(conn.query_row("SELECT COALESCE(SUM(credits), 0) FROM credit_ledger WHERE period_id = ?1", params![period_id], |row| row.get(0))?)
}

fn finish_order(
    tx: &rusqlite::Transaction<'_>,
    order: &Order,
    status: &str,
    settled: &Settlement,
    translated_pages: Option<i64>,
    now: DateTime<Utc>,
) -> Result<()> {
    let period: String = tx.query_row("SELECT period_id FROM orders WHERE order_id = ?1", params![order.order_id], |row| row.get(0))?;
    tx.execute(
        "UPDATE orders SET status = ?1, translated_pages = ?2, credits_charged = ?3, anomaly = ?4, closed_at = ?5 WHERE order_id = ?6",
        params![status, translated_pages, settled.charged, settled.anomaly, now_text(now), order.order_id],
    )?;
    if settled.refunded > 0 {
        tx.execute(
            "INSERT INTO credit_ledger (account_id, period_id, kind, credits, order_id, note, created_at)
             VALUES (?1, ?2, 'refund', ?3, ?4, ?5, ?6)",
            params![order.account_id, period, settled.refunded, order.order_id, status, now_text(now)],
        )?;
    }
    Ok(())
}

fn row_to_route(row: &rusqlite::Row<'_>) -> rusqlite::Result<Route> {
    Ok(Route {
        tier: row.get(0)?,
        protocol: row.get(1)?,
        base_url: row.get(2)?,
        model: row.get(3)?,
        key_env: row.get(4)?,
        per_page_tokens: row.get(5)?,
    })
}

fn row_to_order(row: &rusqlite::Row<'_>) -> rusqlite::Result<Order> {
    let mode: String = row.get(2)?;
    let expires: String = row.get(9)?;
    Ok(Order {
        order_id: row.get(0)?,
        account_id: row.get(1)?,
        mode: Mode::parse(&mode).unwrap_or(Mode::Classic),
        pages: row.get(3)?,
        credits_reserved: row.get(4)?,
        token_budget: row.get(5)?,
        tokens_used: row.get(6)?,
        ocr_pages: row.get(7)?,
        status: row.get(8)?,
        expires_at: parse_time(&expires),
        route: row.get::<_, Option<String>>(10)?.and_then(|route| serde_json::from_str(&route).ok()),
    })
}
