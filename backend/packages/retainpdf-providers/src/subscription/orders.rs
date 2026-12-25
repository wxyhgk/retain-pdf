//! 订阅任务的单：建任务时开单（凭证存进本机凭据库），后台按任务的结局结算或取消（2026-12-04 用户定的规则见
//! docs/ops/planning/translation-subscription/）。
//!
//! - 开单在建任务的同步代码里调，HTTP 放在单独的线程里跑（[`block_on`]），哪个线程上调都行。
//! - 任务落库后在本机记一笔 `<数据目录>/subscription/orders/<单号>.json`：哪个任务、第几次运行、成功了按页还是按用量结。
//!   结算不挂在任务流程里，后台每隔一会儿看一遍（[`settle_subscription_orders`]），崩溃重启也接得上。
//! - 从没做完的订阅任务续跑（2026-12-25 用户定）：减掉那次已经扣的，几次合起来不超过一次跑完的价，见 [`continuation_price`]。
//! - 成功了但一次模型都没调（译文全在本机缓存里）的按用量结，也就是不扣（2026-12-25 用户定）。
//! - 结完把这单的两条凭证从凭据库删掉（凭证已经作废，留着会把凭据库撑满）。

use std::future::Future;
use std::path::{Path, PathBuf};
use std::time::Duration;

use chrono::{DateTime, TimeDelta, Utc};
use retainpdf_api_base::error::AppError;
use retainpdf_core::models::domain::JobStatusKind;
use retainpdf_data::db::Db;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};

use super::charges::{self, JobUsage};
use super::relay::{RelayClient, RelayError, RelayOrder};
use super::store::{load_device, StoredDevice};
use crate::credentials::{create_owned_credential, delete_owned_credentials, MANAGED_BY_SUBSCRIPTION_ORDER};

const OWNER: &str = MANAGED_BY_SUBSCRIPTION_ORDER;
const RECORD_SCHEMA: &str = "retainpdf_subscription_order_v1";
/// 后台多久看一遍还开着的单。
const SETTLE_INTERVAL: Duration = Duration::from_secs(20);
/// 开单时补结一遍最多等多久。
const SETTLE_BEFORE_OPEN: Duration = Duration::from_secs(10);
/// 开着的单中转 24 小时后按用量自己收（`backend/relay` 的 `ORDER_TTL_HOURS`）。
const RELAY_ORDER_TTL: TimeDelta = TimeDelta::hours(24);
const REFUSED_RETRY_AFTER: TimeDelta = TimeDelta::minutes(10);
/// 一次只结一遍：后台那遍和开单时补的那遍会改同一份记录。
/// 有人等着看结果时叫醒后台，不用等满 [`SETTLE_INTERVAL`]。
static SETTLE_NOW: tokio::sync::Notify = tokio::sync::Notify::const_new();
static SETTLING: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());
const TRANSLATION_CREDENTIAL_KIND: &str = "translation_api_key";
const OCR_CREDENTIAL_KIND: &str = "ocr_provider_token";

/// 单的档：普通翻译、agent 翻译（1 页扣 3）、只做 OCR（每 3 页扣 1）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SubscriptionOrderMode {
    Classic,
    Agent,
    Ocr,
}

impl SubscriptionOrderMode {
    fn as_str(self) -> &'static str {
        match self {
            Self::Classic => "classic",
            Self::Agent => "agent",
            Self::Ocr => "ocr",
        }
    }

    /// `pages` 页扣几个页额度（和 `backend/relay` 的 `billing.rs` 一样）。
    fn credits(self, pages: i64) -> i64 {
        match self {
            Self::Classic => pages,
            Self::Agent => pages * 3,
            Self::Ocr => (pages + 2) / 3,
        }
    }
}

/// 任务成功时怎么结：新的翻译任务按选中的页（用户定的「成功就按选中的页扣」）；原地续跑、精修按这次实际用量（页已经在上一次
/// 结过一部分，再按全书的页扣就重了）；只做 OCR 的也按用量，即中转看到的 OCR 页数（本机缓存里有的页不扣）。
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SubscriptionSettleRule {
    Pages,
    Usage,
}

/// 开好的单：建任务时拿它换掉翻译和 OCR 的地址、凭证、模型。
#[derive(Debug, Clone)]
pub struct SubscriptionOrder {
    pub order_id: String,
    pub pages: i64,
    pub credits_reserved: i64,
    pub translation_protocol: String,
    pub translation_base_url: String,
    pub translation_model: String,
    /// 这单的凭证在本机凭据库里的编号（翻译、OCR 各一条，同一个凭证）。
    pub translation_credential_ref: String,
    pub ocr_url: String,
    pub ocr_credential_ref: String,
    relay_url: String,
    token_budget: i64,
    /// 从没做完的任务续跑时：那几次已经扣了多少，这次最多再扣几页。
    continues: Option<Continuation>,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
struct Continuation {
    already_charged: i64,
    pages_left: i64,
}

/// 续跑要扣多少页额度：`credits` 是这次最多扣的，`already_charged` 是没做完的那几次已经扣的，合起来不超过 `full_price`。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ContinuationPrice {
    pub credits: i64,
    pub already_charged: i64,
    pub full_price: i64,
    /// 上一次的单还没结完（任务刚停，最多二十来秒），已经扣了多少还不知道：先按 0 算，结完再问就准了。
    pub settling: bool,
}

/// 从 `source_job_id` 续跑 `pages` 页要扣多少。上一次的单还没结的话催后台马上结。
pub fn continuation_price(data_root: &Path, mode: SubscriptionOrderMode, pages: i64, source_job_id: &str) -> ContinuationPrice {
    let settling = has_open_order(data_root, source_job_id);
    if settling {
        SETTLE_NOW.notify_one();
    }
    let full_price = mode.credits(pages);
    let already_charged = charges::charged_for(data_root, source_job_id).min(full_price);
    ContinuationPrice { credits: full_price - already_charged, already_charged, full_price, settling }
}

/// 本机记的一笔：还开着的单。
#[derive(Debug, Clone, Serialize, Deserialize)]
struct OrderRecord {
    schema: String,
    order_id: String,
    relay_url: String,
    job_id: String,
    /// 开单那次运行落库后的运行代次：任务被原地重跑过（代次变了）就说明这次运行已经结束，按用量结。
    run_generation: u64,
    settle: SubscriptionSettleRule,
    pages: i64,
    credential_refs: Vec<String>,
    opened_at: String,
    /// 这单的 token 上限；老记录没有，是 0。
    #[serde(default)]
    token_budget: i64,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    continues: Option<Continuation>,
    /// 中转不认本机的令牌（设备被解绑）时记下，等重新激活。
    #[serde(default, skip_serializing_if = "Option::is_none")]
    refused: Option<Refusal>,
}

/// 中转不认的是哪个令牌（只存哈希）、什么时候。
#[derive(Debug, Clone, Serialize, Deserialize)]
struct Refusal {
    token_sha256: String,
    at: DateTime<Utc>,
}

impl OrderRecord {
    /// 上次不认的还是现在这个令牌，而且没过多久：先不去问（账号停用又恢复的话令牌还能用，所以隔一会儿再问一次）。
    fn refused_lately(&self, device: &StoredDevice) -> bool {
        self.refused.as_ref().is_some_and(|refused| {
            refused.token_sha256 == token_sha256(device) && Utc::now() - refused.at < REFUSED_RETRY_AFTER
        })
    }

    /// 用掉的 token 折成几页（和中转 `billing.rs` 的 `expire` 一样：每页平常用量是每页上限的三分之一，向上取整）。
    fn pages_by_usage(&self, tokens: i64) -> i64 {
        let typical = (self.token_budget / self.pages.max(1) / 3).max(1);
        if tokens <= 0 { 0 } else { (tokens + typical - 1) / typical }
    }

    /// 中转自己已经收掉这单了（时间读不出来也当成收了，不然永远留着）。
    fn expired(&self) -> bool {
        DateTime::parse_from_rfc3339(&self.opened_at).map_or(true, |opened| Utc::now() - opened.to_utc() > RELAY_ORDER_TTL)
    }
}

/// 在单独的线程里跑一段异步代码等它完（建任务的代码是同步的，可能在异步运行时的线程上，也可能在阻塞线程上）。
fn block_on<F>(future: F) -> F::Output
where
    F: Future + Send + 'static,
    F::Output: Send + 'static,
{
    std::thread::spawn(move || {
        tokio::runtime::Builder::new_current_thread()
            .enable_all()
            .build()
            .expect("subscription runtime")
            .block_on(future)
    })
    .join()
    .expect("subscription thread")
}

/// 开单（预扣页额度），把凭证存进本机凭据库。没激活 409 `subscription_not_activated`；额度不够 402 `insufficient_credits`；
/// 同时开着的单太多 409 `too_many_open_orders`；中转连不上 502。
///
/// 任务跑完到后台结单最多隔 [`SETTLE_INTERVAL`]，这期间单还算开着：中转说太多时马上结一遍再试一次。
///
/// `continues` 是从哪个没做完的任务续跑（2026-12-25 用户定：减掉那次已经扣的）。单照样按全部页开，token 上限才够用，结算时再减；
/// 剩的页额度不够全部页预扣、但够这次要扣的，就按这次要扣的页开。
pub fn open_subscription_order(
    db: &Db,
    data_root: &Path,
    mode: SubscriptionOrderMode,
    pages: i64,
    job_ref: &str,
    continues: Option<&str>,
) -> Result<SubscriptionOrder, AppError> {
    let Some(device) = load_device(data_root)? else {
        return Err(AppError::conflict_because(
            "subscription_not_activated",
            "RetainPDF subscription is selected but this device is not activated; activate it with an invite code first",
        ));
    };
    if pages <= 0 {
        return Err(AppError::bad_request("a subscription order needs at least one page"));
    }
    if let Some(source) = continues.filter(|source| has_open_order(data_root, source)) {
        // 刚停就续：先把上一次的结掉，才知道已经扣了多少
        tracing::info!("closing the subscription order of job {source} before continuing it");
        let (db, root) = (db.clone(), data_root.to_path_buf());
        block_on(async move { settle_briefly(&db, &root).await });
    }
    let continues = continues.map(|source| continuation_price(data_root, mode, pages, source)).filter(|price| price.already_charged > 0).map(
        |price| Continuation {
            already_charged: price.already_charged,
            // 往下取整：宁可少扣
            pages_left: price.credits / mode.credits(1),
        },
    );
    let (relay_url, token, job_ref) = (device.relay_url.clone(), device.device_token.clone(), job_ref.to_string());
    let (settle_db, settle_root) = (db.clone(), data_root.to_path_buf());
    let fallback_pages = continues.map(|continues| continues.pages_left.max(1));
    let (pages, opened) = block_on(async move {
        let relay = RelayClient::new(&relay_url);
        match open_with_room(&relay, &settle_db, &settle_root, &token, mode, pages, &job_ref).await {
            Err(RelayError::Api { status: 402, .. }) if fallback_pages.is_some() => {
                let fewer = fallback_pages.unwrap_or(pages);
                open_with_room(&relay, &settle_db, &settle_root, &token, mode, fewer, &job_ref).await.map(|opened| (fewer, opened))
            }
            result => result.map(|opened| (pages, opened)),
        }
    })
    .map_err(order_error)?;
    let translation_ref = create_owned_credential(
        data_root,
        TRANSLATION_CREDENTIAL_KIND,
        "retainpdf_subscription",
        &format!("RetainPDF 订阅 {}", opened.order_id),
        &opened.order_token,
        OWNER,
    );
    let ocr_ref = translation_ref.as_ref().ok().map(|_| {
        create_owned_credential(data_root, OCR_CREDENTIAL_KIND, "glm_ocr", &format!("RetainPDF 订阅 {}", opened.order_id), &opened.order_token, OWNER)
    });
    let (translation_ref, ocr_ref) = match (translation_ref, ocr_ref) {
        (Ok(translation), Some(Ok(ocr))) => (translation, ocr),
        (translation, ocr) => {
            // 凭据库写不进：这单马上退掉
            let problem = translation.as_ref().err().or_else(|| ocr.as_ref().and_then(|ocr| ocr.as_ref().err())).map(ToString::to_string);
            tracing::warn!("cannot store order {} credential: {problem:?}", opened.order_id);
            let refs: Vec<String> = translation.iter().chain(ocr.iter().flatten()).cloned().collect();
            let _ = delete_owned_credentials(data_root, &refs, OWNER);
            close_now(&device.relay_url, &device.device_token, &opened.order_id);
            return Err(AppError::internal("cannot store the subscription order credential"));
        }
    };
    Ok(SubscriptionOrder {
        order_id: opened.order_id,
        pages,
        credits_reserved: opened.credits_reserved,
        translation_protocol: opened.endpoints.translation.protocol,
        translation_base_url: opened.endpoints.translation.base_url,
        translation_model: opened.endpoints.translation.model,
        translation_credential_ref: translation_ref,
        ocr_url: opened.endpoints.ocr.url,
        ocr_credential_ref: ocr_ref,
        relay_url: device.relay_url,
        token_budget: opened.token_budget,
        continues,
    })
}

/// 开单；中转说开着的单太多就先结一遍跑完的再开一次。
async fn open_with_room(
    relay: &RelayClient,
    db: &Db,
    data_root: &Path,
    token: &str,
    mode: SubscriptionOrderMode,
    pages: i64,
    job_ref: &str,
) -> Result<RelayOrder, RelayError> {
    match relay.open_order(token, mode.as_str(), pages, job_ref).await {
        Err(RelayError::Api { status: 429, .. }) => {
            settle_briefly(db, data_root).await;
            relay.open_order(token, mode.as_str(), pages, job_ref).await
        }
        result => result,
    }
}

/// 结一遍，等不到就算了（结到一半断开没关系：单在中转那边结掉了的，下一遍看到 409 就忘掉）。
async fn settle_briefly(db: &Db, data_root: &Path) {
    let _ = tokio::time::timeout(SETTLE_BEFORE_OPEN, settle_subscription_orders(db, data_root)).await;
}

/// 任务落库了：记下这单归哪个任务、哪次运行，后台到时候结。
pub fn record_subscription_order(
    data_root: &Path,
    order: &SubscriptionOrder,
    job_id: &str,
    run_generation: u64,
    settle: SubscriptionSettleRule,
) -> Result<(), AppError> {
    let record = OrderRecord {
        schema: RECORD_SCHEMA.to_string(),
        order_id: order.order_id.clone(),
        relay_url: order.relay_url.clone(),
        job_id: job_id.to_string(),
        run_generation,
        settle,
        pages: order.pages,
        credential_refs: vec![order.translation_credential_ref.clone(), order.ocr_credential_ref.clone()],
        opened_at: Utc::now().to_rfc3339_opts(chrono::SecondsFormat::Secs, true),
        token_budget: order.token_budget,
        continues: order.continues,
        refused: None,
    };
    write_record(data_root, &record)
}

fn write_record(data_root: &Path, record: &OrderRecord) -> Result<(), AppError> {
    let dir = orders_dir(data_root);
    let failed = |_| AppError::internal("cannot record the subscription order");
    std::fs::create_dir_all(&dir).map_err(failed)?;
    let text = serde_json::to_vec_pretty(record).map_err(|_| AppError::internal("cannot record the subscription order"))?;
    let path = record_path(data_root, &record.order_id)?;
    let temp = path.with_extension("json.tmp");
    std::fs::write(&temp, text).map_err(failed)?;
    std::fs::rename(&temp, &path).map_err(failed)
}

/// 开了单但任务没建成：马上取消（中转按用量结，没用过就全退），删掉凭证。尽力而为，失败只记日志（中转 24 小时后也会自己收）。
pub fn abandon_subscription_order(data_root: &Path, order: &SubscriptionOrder) {
    let refs = [order.translation_credential_ref.clone(), order.ocr_credential_ref.clone()];
    if let Err(error) = delete_owned_credentials(data_root, &refs, OWNER) {
        tracing::warn!("cannot remove credentials of abandoned order {}: {error}", order.order_id);
    }
    match load_device(data_root) {
        Ok(Some(device)) => close_now(&order.relay_url, &device.device_token, &order.order_id),
        _ => tracing::warn!("cannot cancel abandoned order {}: device not activated", order.order_id),
    }
}

fn close_now(relay_url: &str, device_token: &str, order_id: &str) {
    let (relay_url, token, order) = (relay_url.to_string(), device_token.to_string(), order_id.to_string());
    let result = block_on(async move { RelayClient::new(&relay_url).close_order(&token, &order, None).await });
    if let Err(error) = result {
        tracing::warn!("cannot cancel subscription order {order_id}: {error:?}");
    }
}

/// 这一单怎么结：还没到时候是 None；`Some(Some(页))` 按页结算，`Some(None)` 让中转按用量取消。
fn decide(db: &Db, data_root: &Path, record: &OrderRecord) -> Option<Option<i64>> {
    let job = match db.get_job(&record.job_id) {
        Ok(job) => job,
        Err(error) if AppError::is_record_missing(&error) => return Some(None),
        Err(_) => return None,
    };
    if job.run_generation != record.run_generation {
        // 开单那次运行已经被原地重跑盖过去了：那次的结局看不到了，按用量结
        return Some(None);
    }
    let usage = || charges::job_usage(&job, data_root);
    match job.status {
        JobStatusKind::Succeeded => Some(match record.settle {
            // 译文全在本机缓存里、一次模型都没调：按用量结，中转没看到用量就不扣
            SubscriptionSettleRule::Pages if usage().is_some_and(|usage| usage.requests == 0) => None,
            SubscriptionSettleRule::Pages => Some(record.continues.map_or(record.pages, |continues| continues.pages_left)),
            SubscriptionSettleRule::Usage => None,
        }),
        // 续跑又没做完：中转按用量折的可能超过剩下该扣的，按本机的用量账自己折、封顶
        JobStatusKind::Failed | JobStatusKind::Canceled => Some(match (record.continues, usage()) {
            (Some(continues), Some(JobUsage { tokens, .. })) => Some(record.pages_by_usage(tokens).min(continues.pages_left)),
            _ => None,
        }),
        JobStatusKind::Queued | JobStatusKind::Running => None,
    }
}

/// 看一遍本机还开着的单：任务进了终态就去中转结算（成功按页）或取消（失败、取消、任务没了，中转按用量折算），
/// 结完删掉记录和凭证。中转连不上的下次再试。本机解绑了、设备被后台解绑了的留着，重新激活后接着结（单按账号认，
/// 不按设备）；过了 24 小时中转已经自己收了，就删掉。返回这次结了几单。
pub async fn settle_subscription_orders(db: &Db, data_root: &Path) -> usize {
    let _settling = SETTLING.lock().await;
    let Ok(entries) = std::fs::read_dir(orders_dir(data_root)) else { return 0 };
    let mut closed = 0;
    for entry in entries.flatten() {
        let path = entry.path();
        if path.extension().and_then(|ext| ext.to_str()) != Some("json") {
            continue;
        }
        let Some(record) = std::fs::read_to_string(&path).ok().and_then(|text| serde_json::from_str::<OrderRecord>(&text).ok()) else {
            tracing::warn!("unreadable subscription order record {}", path.display());
            continue;
        };
        let Some(decision) = decide(db, data_root, &record) else { continue };
        let device = match load_device(data_root) {
            Ok(Some(device)) if device.relay_url == record.relay_url => device,
            // 没激活，或激活到别的中转去了（令牌不发给原来那个）
            Ok(_) => {
                wait_for_activation(data_root, &path, record, None);
                continue;
            }
            Err(_) => continue,
        };
        if record.refused_lately(&device) {
            continue;
        }
        let already = record.continues.map_or(0, |continues| continues.already_charged);
        match RelayClient::new(&record.relay_url).close_order(&device.device_token, &record.order_id, decision).await {
            Ok((charged, refunded)) => {
                tracing::info!(
                    "subscription order {} for job {} closed: charged {charged}, refunded {refunded}",
                    record.order_id,
                    record.job_id
                );
                charges::remember(db, data_root, &record.job_id, already + charged);
                forget(data_root, &path, &record);
                closed += 1;
            }
            // 请求在路上时换过令牌（本机解绑又激活）：不是被解绑，下一遍用新令牌结
            Err(RelayError::Api { status: 401, .. }) if token_changed(data_root, &device.device_token) => {
                tracing::info!("subscription token changed while closing order {}; retrying later", record.order_id);
            }
            Err(RelayError::Api { status: 401, .. }) => {
                tracing::warn!("subscription order {} cannot be closed: this device is no longer bound", record.order_id);
                wait_for_activation(data_root, &path, record, Some(&device));
            }
            // 中转说这单已经不开着了（超时被收、后台解绑时结掉）、或不是现在这个账号的：不用再结，扣过的记下来续跑时减
            Err(RelayError::Api { status: 404 | 409, code, credits_charged, .. }) => {
                if let Some(charged) = credits_charged {
                    charges::remember(db, data_root, &record.job_id, already + charged);
                }
                tracing::warn!("subscription order {} not closable ({code}); forgetting it", record.order_id);
                forget(data_root, &path, &record);
            }
            Err(error) => {
                tracing::warn!("cannot close subscription order {} yet: {error:?}", record.order_id);
            }
        }
    }
    closed
}

fn token_sha256(device: &StoredDevice) -> String {
    Sha256::digest(device.device_token.as_bytes()).iter().map(|byte| format!("{byte:02x}")).collect()
}

/// 本机现在存着的设备令牌已经不是 `used` 了（读不出来也当成换过，留着下一遍再看）。
fn token_changed(data_root: &Path, used: &str) -> bool {
    !matches!(load_device(data_root), Ok(Some(device)) if device.device_token == used)
}

/// 后端启动时起：每隔一会儿结一遍（第一遍马上跑，接上崩溃前没结的）。
pub fn spawn_subscription_settler(db: Db, data_root: PathBuf) {
    tokio::spawn(async move {
        loop {
            settle_subscription_orders(&db, &data_root).await;
            let _ = tokio::time::timeout(SETTLE_INTERVAL, SETTLE_NOW.notified()).await;
        }
    });
}

/// 现在结不了，等重新激活：任务已经结束，凭证先从凭据库删掉，记录留着；过期的不留。
fn wait_for_activation(data_root: &Path, path: &Path, mut record: OrderRecord, refused_by: Option<&StoredDevice>) {
    if record.expired() {
        return forget(data_root, path, &record);
    }
    if !record.credential_refs.is_empty() {
        match delete_owned_credentials(data_root, &record.credential_refs, OWNER) {
            Ok(_) => record.credential_refs.clear(),
            Err(error) => tracing::warn!("cannot remove credentials of order {}: {error}", record.order_id),
        }
    } else if refused_by.is_none() {
        return; // 没有要改的，别每 20 秒重写一遍
    }
    if let Some(device) = refused_by {
        record.refused = Some(Refusal { token_sha256: token_sha256(device), at: Utc::now() });
    }
    if let Err(error) = write_record(data_root, &record) {
        tracing::warn!("cannot update the record of order {}: {error}", record.order_id);
    }
}

fn forget(data_root: &Path, path: &Path, record: &OrderRecord) {
    if let Err(error) = delete_owned_credentials(data_root, &record.credential_refs, OWNER) {
        tracing::warn!("cannot remove credentials of order {}: {error}", record.order_id);
    }
    let _ = std::fs::remove_file(path);
}

/// 这个任务还有没结的单。
fn has_open_order(data_root: &Path, job_id: &str) -> bool {
    let Ok(entries) = std::fs::read_dir(orders_dir(data_root)) else { return false };
    entries.flatten().any(|entry| {
        std::fs::read_to_string(entry.path())
            .ok()
            .and_then(|text| serde_json::from_str::<OrderRecord>(&text).ok())
            .is_some_and(|record| record.job_id == job_id)
    })
}

fn orders_dir(data_root: &Path) -> PathBuf {
    data_root.join("subscription").join("orders")
}

fn record_path(data_root: &Path, order_id: &str) -> Result<PathBuf, AppError> {
    if order_id.is_empty() || !order_id.bytes().all(|byte| byte.is_ascii_alphanumeric() || byte == b'_' || byte == b'-') {
        return Err(AppError::internal("unexpected subscription order id"));
    }
    Ok(orders_dir(data_root).join(format!("{order_id}.json")))
}

fn order_error(error: RelayError) -> AppError {
    match error {
        RelayError::Api { status: 402, code, message, .. } => AppError::payment_required_because(
            if code == "no_subscription" { "no_subscription" } else { "insufficient_credits" },
            format!("RetainPDF subscription: {message}"),
        ),
        RelayError::Api { status: 429, message, .. } => {
            AppError::conflict_because("too_many_open_orders", format!("RetainPDF subscription: {message}"))
        }
        RelayError::Api { status: 401, .. } => AppError::conflict_because(
            "device_revoked",
            "this device is no longer bound to the RetainPDF subscription; activate it again",
        ),
        RelayError::Api { status: 503, .. } => {
            AppError::service_unavailable_because("relay_not_configured", "the RetainPDF subscription service is not ready yet")
        }
        RelayError::Api { code, message, .. } => {
            AppError::bad_gateway_because("relay_error", format!("RetainPDF subscription: {code}: {message}"))
        }
        RelayError::Unreachable(detail) => {
            tracing::warn!("subscription relay unreachable: {detail}");
            AppError::bad_gateway_because("relay_unreachable", "cannot reach the RetainPDF subscription service")
        }
    }
}
