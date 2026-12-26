//! 模型用量（token）汇总：一个任务、一本书、全部。
//!
//! 数据来源：
//! - 任务台账 `<job>/artifacts/token-usage.v1.jsonl`：流水线每次模型返回追加一行（Python
//!   `retainpdf_base/usage_ledger.py`；路径由 jobsd 经 `RETAIN_USAGE_LEDGER` 给）。
//! - 助手台账 `<data_root>/usage/assistant.v1.jsonl`：以前 AI 助手每次模型返回追加一行；2026-11-03 去掉 RetainPDF
//!   自己的 AI 以后没有写入方，只读老数据目录里留下的记录，新装恒为空。
//! - 有台账之前的旧任务：从 `translation_diagnostics.json` 和精修报告（含 `refine_history/`）
//!   里的 `token_usage` 折算。旧报告丢了思考、精修还丢了缓存，所以这部分只算得出输入输出；
//!   汇总里单独数出有几个任务是这么折算的。
//!
//! 删除的书连同任务目录一起删掉，不再计入总量。
//!
//! 花费（2026-11-19 起）：每一行按服务商包的价格表（`retainpdf_providers::PriceBook`，每天从
//! models.dev 同步）估算美元，合进各个桶的 `estimated_cost_usd`；查不到价的请求数进 `unpriced_requests`。

use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};

use serde::Serialize;
use serde_json::Value;

use retainpdf_core::storage_paths::JobPaths;
use retainpdf_providers::{PriceBasis, PriceBook, TokenCounts};

pub const ASSISTANT_USAGE_LEDGER_RELATIVE_PATH: &str = "usage/assistant.v1.jsonl";

#[cfg(any(test, feature = "test-fixtures"))]
pub fn job_usage_ledger_path(output_root: &Path, job_id: &str) -> PathBuf {
    JobPaths::for_job(output_root, job_id).token_usage_ledger()
}

pub fn assistant_usage_ledger_path(data_root: &Path) -> PathBuf {
    data_root.join(ASSISTANT_USAGE_LEDGER_RELATIVE_PATH)
}

#[derive(Debug, Clone, Default, PartialEq, Serialize)]
pub struct UsageBucket {
    pub requests: u64,
    /// 服务商没报用量的请求数（这些请求的 token 没算进来）。
    pub requests_without_usage: u64,
    pub input_tokens: u64,
    pub output_tokens: u64,
    pub total_tokens: u64,
    /// 缓存命中的输入 token（包含在 input_tokens 里）。
    pub cache_hit_tokens: u64,
    /// 报了缓存数据的那些请求的输入 token。命中率 = cache_hit_tokens / 它；为 0 表示不知道。
    pub cache_reported_input_tokens: u64,
    /// 写入缓存的输入 token（只有 Anthropic 报；包含在 input_tokens 里）。
    pub cache_write_tokens: u64,
    /// 思考（推理）token（包含在 output_tokens 里；服务商没报时是 0）。
    pub reasoning_tokens: u64,
    /// 查得到价的那些请求估算的花费（美元，按 models.dev 的标价，不含折扣、包月）。
    pub estimated_cost_usd: f64,
    /// 查得到价的请求数（其中域名对不上、按官方标价估算的数在 `list_priced_requests`）。
    pub priced_requests: u64,
    pub list_priced_requests: u64,
    /// 查不到价的请求数（价格表里没有这个模型），花费里没算它们。
    pub unpriced_requests: u64,
}

impl UsageBucket {
    /// 把另一组的和并进来（按组汇总用；各项都是简单相加）。
    fn merge(&mut self, other: &UsageBucket) {
        self.requests += other.requests;
        self.requests_without_usage += other.requests_without_usage;
        self.input_tokens += other.input_tokens;
        self.output_tokens += other.output_tokens;
        self.total_tokens += other.total_tokens;
        self.cache_hit_tokens += other.cache_hit_tokens;
        self.cache_reported_input_tokens += other.cache_reported_input_tokens;
        self.cache_write_tokens += other.cache_write_tokens;
        self.reasoning_tokens += other.reasoning_tokens;
        self.estimated_cost_usd += other.estimated_cost_usd;
        self.priced_requests += other.priced_requests;
        self.list_priced_requests += other.list_priced_requests;
        self.unpriced_requests += other.unpriced_requests;
    }

    fn add(&mut self, record: &UsageRecord, cost: Option<&RecordCost>) {
        match cost {
            Some(cost) => {
                self.estimated_cost_usd += cost.usd;
                self.priced_requests += record.requests;
                if cost.basis == PriceBasis::OfficialList {
                    self.list_priced_requests += record.requests;
                }
            }
            None => self.unpriced_requests += record.requests,
        }
        self.requests += record.requests;
        self.requests_without_usage += record.requests_without_usage;
        self.input_tokens += record.input;
        self.output_tokens += record.output;
        self.total_tokens += record.input + record.output;
        if let Some(hit) = record.cache_hit {
            self.cache_hit_tokens += hit;
            self.cache_reported_input_tokens += record.input;
        }
        self.cache_write_tokens += record.cache_write;
        self.reasoning_tokens += record.reasoning;
    }
}

/// 美元保留到百万分之一，免得浮点尾数出现在接口里。
pub(crate) fn round_usd(value: f64) -> f64 {
    (value * 1_000_000.0).round() / 1_000_000.0
}

impl UsageBucket {
    fn finish(mut self) -> Self {
        self.estimated_cost_usd = round_usd(self.estimated_cost_usd);
        self
    }
}

/// 一行用量估出来的花费。
#[derive(Debug, Clone, PartialEq)]
struct RecordCost {
    usd: f64,
    provider: String,
    basis: PriceBasis,
}

fn record_cost(prices: &PriceBook, record: &UsageRecord) -> Option<RecordCost> {
    let tokens = TokenCounts {
        input: record.input,
        output: record.output,
        cache_hit: record.cache_hit.unwrap_or(0),
        cache_write: record.cache_write,
    };
    let estimate = prices.estimate(&record.host, &record.model, &record.ts, tokens)?;
    Some(RecordCost { usd: estimate.usd, provider: estimate.provider, basis: estimate.basis })
}

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct UsageStageView {
    pub stage: String,
    pub label: &'static str,
    /// translation / preparation / refine / assistant / other —— 界面按它分组。
    pub group: &'static str,
    #[serde(flatten)]
    pub usage: UsageBucket,
}

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct UsageModelView {
    pub model: String,
    pub host: String,
    /// 按哪家服务商的价算的（models.dev 的服务商编号）；查不到价是 null。
    pub price_provider: Option<String>,
    /// `host`：域名对上了这家；`official_list`：域名对不上，按模型的官方标价估算；查不到价是 null。
    pub price_basis: Option<PriceBasis>,
    #[serde(flatten)]
    pub usage: UsageBucket,
}

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct UsageMonthView {
    /// `YYYY-MM`（UTC）。
    pub month: String,
    #[serde(flatten)]
    pub usage: UsageBucket,
}

/// 估算花费用的价格表从哪来。
#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct UsagePricingView {
    /// 价格来源地址（models.dev）。
    pub source: String,
    /// 最后一次同步成功的时间；还没同步过、用的是内置快照时为 null。
    pub synced_at: Option<String>,
    /// 内置快照的日期（没同步过时用它）。
    pub snapshot_date: Option<String>,
    /// 一律美元。
    pub currency: &'static str,
    /// 1 美元换多少人民币（2026-11-19 起；写死 7.16，和 models.dev 换算国内站价格用的一致），界面显示「约 ¥x」用。
    pub usd_cny: f64,
}

impl UsagePricingView {
    pub(crate) fn of(prices: &PriceBook) -> Self {
        Self {
            source: prices.source.clone(),
            synced_at: prices.synced_at.clone(),
            snapshot_date: if prices.synced_at.is_some() { None } else { prices.snapshot_date.clone() },
            currency: "USD",
            usd_cny: retainpdf_providers::CNY_PER_USD,
        }
    }
}

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct UsageSummaryView {
    /// job / document / all
    pub scope: &'static str,
    pub totals: UsageBucket,
    /// 按 total_tokens 从大到小。
    pub by_stage: Vec<UsageStageView>,
    pub by_model: Vec<UsageModelView>,
    /// 按月份从早到晚。
    pub by_month: Vec<UsageMonthView>,
    /// 有用量记录的任务数。
    pub jobs_counted: u64,
    /// 其中从旧报告折算的任务数（没有缓存 / 思考明细）。
    pub jobs_estimated_from_reports: u64,
    pub first_at: Option<String>,
    pub last_at: Option<String>,
    pub pricing: UsagePricingView,
}

/// 一条用量：台账里的一行，或从旧报告折算出来的一段。
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct UsageRecord {
    pub ts: String,
    pub stage: String,
    pub model: String,
    pub host: String,
    pub requests: u64,
    pub requests_without_usage: u64,
    pub input: u64,
    pub output: u64,
    pub cache_hit: Option<u64>,
    pub cache_write: u64,
    pub reasoning: u64,
    pub document_id: String,
}

fn count(value: &Value, key: &str) -> u64 {
    value.get(key).and_then(Value::as_u64).unwrap_or(0)
}

fn text(value: &Value, key: &str) -> String {
    value.get(key).and_then(Value::as_str).unwrap_or("").trim().to_string()
}

/// 台账的一行。坏行（写到一半断电之类）跳过，不让整份汇总失败。
fn parse_ledger_line(line: &str) -> Option<UsageRecord> {
    let value: Value = serde_json::from_str(line.trim()).ok()?;
    let reported = value.get("usage_reported").and_then(Value::as_bool).unwrap_or(true);
    Some(UsageRecord {
        ts: text(&value, "ts"),
        stage: match text(&value, "stage") {
            stage if stage.is_empty() => "unspecified".to_string(),
            stage => stage,
        },
        model: text(&value, "model"),
        host: text(&value, "host"),
        requests: 1,
        requests_without_usage: u64::from(!reported),
        input: count(&value, "input"),
        output: count(&value, "output"),
        cache_hit: value.get("cache_hit").and_then(Value::as_u64),
        cache_write: count(&value, "cache_write"),
        reasoning: count(&value, "reasoning"),
        document_id: text(&value, "document_id"),
    })
}

pub fn read_ledger(path: &Path) -> Vec<UsageRecord> {
    let Ok(raw) = fs::read_to_string(path) else {
        return Vec::new();
    };
    raw.lines()
        .filter(|line| !line.trim().is_empty())
        .filter_map(parse_ledger_line)
        .collect()
}

fn modified_ts(path: &Path) -> String {
    fs::metadata(path)
        .and_then(|meta| meta.modified())
        .map(|time| chrono::DateTime::<chrono::Utc>::from(time).format("%Y-%m-%dT%H:%M:%SZ").to_string())
        .unwrap_or_default()
}

fn host_of(base_url: &str) -> String {
    url::Url::parse(base_url.trim())
        .ok()
        .and_then(|url| url.host_str().map(str::to_ascii_lowercase))
        .unwrap_or_default()
}

/// OCR（2026-11-19 起记账）在翻译之前，台账里有 OCR 的行不说明翻译已经逐条记了。
fn is_translation_side(stage: &str) -> bool {
    !stage.starts_with("refine") && stage != "failure_diagnosis" && stage != "ocr"
}

/// 旧任务（或台账出现之前的那几次运行）：从翻译诊断和精修报告折算。
///
/// - 翻译诊断：台账里还没有任何翻译侧的行时才算（有就说明这次翻译已经逐条记了）。
/// - 精修报告：生成时间早于台账第一行的才算（之后的精修台账里已经有了）。
fn legacy_records(job_root: &Path, ledger: &[UsageRecord]) -> Vec<UsageRecord> {
    let mut records = Vec::new();
    let artifacts = job_root.join("artifacts");
    let first_ledger_ts = ledger.iter().map(|record| record.ts.as_str()).filter(|ts| !ts.is_empty()).min();

    if !ledger.iter().any(|record| is_translation_side(&record.stage)) {
        let path = artifacts.join("translation_diagnostics.json");
        if let Some(summary) = fs::read_to_string(&path).ok().and_then(|raw| serde_json::from_str::<Value>(&raw).ok()) {
            let usage = summary.get("token_usage").cloned().unwrap_or(Value::Null);
            let (input, output) = (count(&usage, "prompt_tokens"), count(&usage, "completion_tokens"));
            if input + output > 0 {
                let (hit, miss) = (count(&usage, "prompt_cache_hit_tokens"), count(&usage, "prompt_cache_miss_tokens"));
                records.push(UsageRecord {
                    ts: modified_ts(&path),
                    stage: "translation".to_string(),
                    model: text(&summary, "model"),
                    host: host_of(&text(&summary, "base_url")),
                    requests: count(&usage, "requests_with_usage"),
                    input,
                    output,
                    cache_hit: (hit + miss > 0).then_some(hit),
                    ..UsageRecord::default()
                });
            }
        }
    }

    let mut reports = vec![artifacts.join("refine_report.v1.json")];
    if let Ok(entries) = fs::read_dir(artifacts.join("refine_history")) {
        reports.extend(entries.filter_map(Result::ok).map(|entry| entry.path()));
    }
    for path in reports {
        let Some(report) = fs::read_to_string(&path).ok().and_then(|raw| serde_json::from_str::<Value>(&raw).ok()) else {
            continue;
        };
        let ts = match text(&report, "generated_at") {
            ts if ts.is_empty() => modified_ts(&path),
            ts => normalize_ts(&ts),
        };
        if first_ledger_ts.is_some_and(|first| ts.as_str() >= first) {
            continue;
        }
        let models = report.get("models").cloned().unwrap_or(Value::Null);
        let model_for = |phase: &str| {
            let role = if phase == "review" { "reviewer" } else { "fixer" };
            let entry = models.get(role).cloned().unwrap_or(Value::Null);
            (text(&entry, "model"), host_of(&text(&entry, "base_url")))
        };
        let usage = report.get("token_usage").cloned().unwrap_or(Value::Null);
        let phases = usage.get("by_phase").and_then(Value::as_object).cloned().unwrap_or_default();
        for (phase, bucket) in phases {
            let (input, output) = (count(&bucket, "prompt_tokens"), count(&bucket, "completion_tokens"));
            if input + output == 0 {
                continue;
            }
            let (model, host) = model_for(&phase);
            records.push(UsageRecord {
                ts: ts.clone(),
                stage: format!("refine_{phase}"),
                model,
                host,
                requests: count(&bucket, "requests"),
                input,
                output,
                ..UsageRecord::default()
            });
        }
    }
    records
}

/// `2026-10-10T03:15:21+00:00` → `2026-10-10T03:15:21Z`，和台账的写法一致才能比大小。
fn normalize_ts(ts: &str) -> String {
    chrono::DateTime::parse_from_rfc3339(ts)
        .map(|time| time.with_timezone(&chrono::Utc).format("%Y-%m-%dT%H:%M:%SZ").to_string())
        .unwrap_or_else(|_| ts.to_string())
}

/// 一个任务的全部用量，以及它是否用了旧报告折算。
pub fn job_usage_records(output_root: &Path, job_id: &str) -> (Vec<UsageRecord>, bool) {
    let paths = JobPaths::for_job(output_root, job_id);
    let mut records = read_ledger(&paths.token_usage_ledger());
    let legacy = legacy_records(&paths.root, &records);
    let estimated = !legacy.is_empty();
    records.extend(legacy);
    (records, estimated)
}

pub fn stage_label(stage: &str) -> (&'static str, &'static str) {
    match stage {
        "translation" => ("翻译", "translation"),
        "classification" => ("版面分类", "translation"),
        "continuation_review" => ("跨页续段检查", "translation"),
        "domain_context" => ("领域判断", "translation"),
        "typst_repair" => ("排版修复", "translation"),
        // 翻译引擎 agent 的通读、审校（译者、改稿记在 translation 里）
        "agent_reader" => ("通读", "translation"),
        "agent_review" => ("审校", "translation"),
        "table_translation" => ("表格翻译", "translation"),
        "ocr" => ("OCR 识别", "preparation"),
        "term_prescan" => ("术语预扫", "preparation"),
        "term_review" => ("术语审定", "preparation"),
        "style_guide" => ("风格指南", "preparation"),
        "refine_review" => ("审校挑错", "refine"),
        "refine_fix" => ("定点修改", "refine"),
        "refine_chief" => ("主编分流", "refine"),
        "refine_terms" => ("术语专员", "refine"),
        "refine_rewrite" => ("整块重写", "refine"),
        stage if stage.starts_with("refine") => ("精修其它", "refine"),
        "assistant_ask" => ("助手问答", "assistant"),
        "assistant_terminal" => ("助手终端", "assistant"),
        stage if stage.starts_with("assistant") => ("助手其它", "assistant"),
        "failure_diagnosis" => ("失败诊断", "other"),
        "phone_layout" => ("手机版", "other"),
        _ => ("其它", "other"),
    }
}

/// 时间戳的 `YYYY-MM`。台账里的 `ts` 是原样的字符串，可能被手改过或由别的工具写入：
/// 取不出（太短、不是这个形状、第 7 个字节切在多字节字符中间）就返回 `None`，这一行照样计入总数，
/// 只是不进按月、不当最早最晚时间。以前直接 `ts[..7]`，一行怪时间戳就让整份汇总 panic。
fn month_of(ts: &str) -> Option<&str> {
    let month = ts.get(..7)?;
    let bytes = month.as_bytes();
    let shaped = bytes[4] == b'-'
        && bytes[..4].iter().all(u8::is_ascii_digit)
        && bytes[5..].iter().all(u8::is_ascii_digit);
    shaped.then_some(month)
}

/// 汇总若干条用量。`job_counts` 是（有用量的任务数，其中折算的任务数）；`prices` 估算花费。
/// 只给测试用：接口都按任务分组走 [`summarize_rollups`]。
#[cfg(test)]
pub fn summarize(
    scope: &'static str,
    records: &[UsageRecord],
    job_counts: (u64, u64),
    prices: &PriceBook,
) -> UsageSummaryView {
    summarize_rollups(scope, &[rollup::rollup_records(records, prices)], job_counts, prices)
}

/// 由几批组（一个任务一批，按任务顺序；助手的在最后）合成汇总。按模型汇总时「按哪家的价」取全部行里第一条
/// 查得到价的：先比批的先后，再比组里记的序号。
pub(crate) fn summarize_rollups(
    scope: &'static str,
    parts: &[Vec<UsageRollup>],
    job_counts: (u64, u64),
    prices: &PriceBook,
) -> UsageSummaryView {
    let mut totals = UsageBucket::default();
    let mut by_stage: BTreeMap<String, UsageBucket> = BTreeMap::new();
    type Priced = Option<((usize, u64), String, PriceBasis)>;
    let mut by_model: BTreeMap<(String, String), (UsageBucket, Priced)> = BTreeMap::new();
    let mut by_month: BTreeMap<String, UsageBucket> = BTreeMap::new();
    let (mut first_at, mut last_at): (Option<&str>, Option<&str>) = (None, None);
    for (part, rollups) in parts.iter().enumerate() {
        for rollup in rollups {
            totals.merge(&rollup.usage);
            by_stage.entry(rollup.stage.clone()).or_default().merge(&rollup.usage);
            let model = by_model.entry((rollup.model.clone(), rollup.host.clone())).or_default();
            model.0.merge(&rollup.usage);
            if let Some((seq, provider, basis)) = &rollup.first_priced {
                let order = (part, *seq);
                if model.1.as_ref().is_none_or(|(known, _, _)| order < *known) {
                    model.1 = Some((order, provider.clone(), *basis));
                }
            }
            if let Some(month) = &rollup.month {
                by_month.entry(month.clone()).or_default().merge(&rollup.usage);
            }
            if let Some(first) = rollup.first_at.as_deref() {
                first_at = Some(first_at.map_or(first, |known| known.min(first)));
            }
            if let Some(last) = rollup.last_at.as_deref() {
                last_at = Some(last_at.map_or(last, |known| known.max(last)));
            }
        }
    }
    let mut by_stage: Vec<UsageStageView> = by_stage
        .into_iter()
        .map(|(stage, usage)| {
            let (label, group) = stage_label(&stage);
            UsageStageView { stage, label, group, usage: usage.finish() }
        })
        .collect();
    by_stage.sort_by(|a, b| b.usage.total_tokens.cmp(&a.usage.total_tokens).then(a.stage.cmp(&b.stage)));
    let mut by_model: Vec<UsageModelView> = by_model
        .into_iter()
        .map(|((model, host), (usage, priced))| {
            let (price_provider, price_basis) =
                priced.map_or((None, None), |(_, provider, basis)| (Some(provider), Some(basis)));
            UsageModelView { model, host, price_provider, price_basis, usage: usage.finish() }
        })
        .collect();
    by_model.sort_by(|a, b| b.usage.total_tokens.cmp(&a.usage.total_tokens).then(a.model.cmp(&b.model)));
    UsageSummaryView {
        scope,
        totals: totals.finish(),
        by_stage,
        by_model,
        by_month: by_month.into_iter().map(|(month, usage)| UsageMonthView { month, usage: usage.finish() }).collect(),
        jobs_counted: job_counts.0,
        jobs_estimated_from_reports: job_counts.1,
        first_at: first_at.map(str::to_string),
        last_at: last_at.map(str::to_string),
        pricing: UsagePricingView::of(prices),
    }
}

/// 多个任务（加上可选的助手用量）合成一份汇总，直接读文件（不用库里存的汇总）。测试拿它和存库的结果对照。
#[cfg(test)]
pub fn summarize_jobs<'a>(
    scope: &'static str,
    output_root: &Path,
    job_ids: impl IntoIterator<Item = &'a str>,
    extra: Vec<UsageRecord>,
    prices: &PriceBook,
) -> UsageSummaryView {
    let usages: Vec<cache::JobUsage> =
        job_ids.into_iter().map(|job_id| cache::compute_job_usage(output_root, job_id, prices)).collect();
    summarize_usages(scope, &usages, &extra, prices)
}

/// 同 [`summarize_jobs`]，但每个任务用库里存着的汇总（对不上才重算，见 `cache.rs`）。接口走这个。
pub fn summarize_jobs_cached(
    scope: &'static str,
    db: &retainpdf_data::db::Db,
    output_root: &Path,
    job_ids: &[&str],
    extra: Vec<UsageRecord>,
    prices: &PriceBook,
) -> UsageSummaryView {
    let usages = cache::job_usages(db, output_root, job_ids, prices);
    summarize_usages(scope, &usages, &extra, prices)
}

/// 几个任务的组（按任务顺序）加上助手的行，合成汇总。没有用量的任务不计数。
fn summarize_usages(
    scope: &'static str,
    usages: &[cache::JobUsage],
    extra: &[UsageRecord],
    prices: &PriceBook,
) -> UsageSummaryView {
    let counted: Vec<&cache::JobUsage> = usages.iter().filter(|usage| usage.has_records).collect();
    let estimated = counted.iter().filter(|usage| usage.estimated).count() as u64;
    let mut parts: Vec<Vec<UsageRollup>> = counted.iter().map(|usage| usage.rollups.clone()).collect();
    parts.push(rollup::rollup_records(extra, prices));
    summarize_rollups(scope, &parts, (counted.len() as u64, estimated), prices)
}

/// 输出目录下的全部任务目录名（全局汇总用；不依赖数据库，删掉的任务自然不在了）。
pub fn all_job_ids(output_root: &Path) -> Vec<String> {
    let Ok(entries) = fs::read_dir(output_root) else {
        return Vec::new();
    };
    let mut ids: Vec<String> = entries
        .filter_map(Result::ok)
        .filter(|entry| entry.file_type().is_ok_and(|kind| kind.is_dir()))
        .filter_map(|entry| entry.file_name().to_str().map(str::to_string))
        .filter(|name| !name.starts_with('.'))
        .collect();
    ids.sort();
    ids
}

pub(crate) mod api;
pub(crate) mod cache;
pub(crate) mod estimate;
pub(crate) mod rollup;

pub(crate) use rollup::UsageRollup;

#[cfg(test)]
mod tests;
