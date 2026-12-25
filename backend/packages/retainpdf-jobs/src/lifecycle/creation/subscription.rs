//! 「RetainPDF 订阅」的任务（`translation.subscription`，2026-12-04 用户定：在设置里当一个服务商选）：建任务时向中转开单，
//! 把翻译和 OCR 的地址、凭证、模型都换成中转的；任务落库后记下这单，后台按任务结局结算（见 retainpdf-providers 的 subscription）。
//!
//! - 新任务（[`open_for_input`]）在校验参数之前换（否则先因为缺 key 被拒），成功按选中的页结；只做 OCR 的按中转看到的 OCR 页数结
//!   （2026-12-25 用户定：本机缓存里已经有的页没走中转，不扣）。
//! - 原地续跑、精修（[`open_for_relaunch`]）另开一单，成功按这次实际用量结（页在上一次已经结过一部分）。
//! - 只重新渲染的任务不调模型，不开单。
//! - 多用户模式（平台出 key）不走订阅。

use std::path::Path;

use retainpdf_api_base::error::AppError;
use retainpdf_core::models::domain::{CreateJobInput, JobSnapshot, ResolvedJobSpec, WorkflowKind};
use retainpdf_core::models::request::{OcrInput, TranslationInput};
use retainpdf_data::db::Db;
use retainpdf_providers::{
    abandon_subscription_order, continuation_price, open_subscription_order, record_subscription_order, ContinuationPrice, SubscriptionOrder,
    SubscriptionOrderMode, SubscriptionSettleRule,
};

/// 开好、还没记下的单：任务建成了调 [`PendingOrder::record`]，没建成丢掉时自动取消（中转按用量结，没用过全退）。
pub(super) struct PendingOrder<'a> {
    data_root: &'a Path,
    order: Option<SubscriptionOrder>,
    settle: SubscriptionSettleRule,
}

impl<'a> PendingOrder<'a> {
    /// 任务落库了：记下这单归哪个任务、哪次运行。记不下来就当没建成（取消这单），但任务照常跑——下次结算看不到它，
    /// 中转 24 小时后按用量自己收。
    pub(super) fn record(mut self, db: &Db, job_id: &str) {
        let Some(order) = self.order.take() else { return };
        let generation = db.get_job(job_id).map(|job| job.run_generation).unwrap_or_default();
        if let Err(error) = record_subscription_order(self.data_root, &order, job_id, generation, self.settle) {
            tracing::warn!(target: "subscription", "cannot record order {} for job {job_id}: {error}", order.order_id);
        }
    }
}

impl Drop for PendingOrder<'_> {
    fn drop(&mut self) {
        if let Some(order) = self.order.take() {
            abandon_subscription_order(self.data_root, &order);
        }
    }
}

/// 新任务：`continues` 是从哪个没做完的任务续跑（那次扣过的减掉）。走订阅就开单并换掉请求里的翻译、OCR 设置；不走订阅就清掉只许后端填的 `ocr.glm_api_url`。
pub(super) fn open_for_input<'a>(
    db: &Db,
    data_root: &'a Path,
    platform_mode: bool,
    input: &mut CreateJobInput,
    continues: Option<&str>,
) -> Result<Option<PendingOrder<'a>>, AppError> {
    if !input.translation.subscription || platform_mode {
        input.translation.subscription = false;
        input.ocr.glm_api_url.clear();
        return Ok(None);
    }
    if input.workflow == WorkflowKind::Render {
        return Ok(None);
    }
    let spec = ResolvedJobSpec::from_input(input.clone());
    let pages = count_pages(db, &spec)?;
    let mode = order_mode(&spec.workflow, &spec.translation.engine);
    let order = open_subscription_order(db, data_root, mode, pages, "", continues)?;
    apply_order(&mut input.translation, &mut input.ocr, &order);
    let settle = match mode {
        SubscriptionOrderMode::Ocr => SubscriptionSettleRule::Usage,
        SubscriptionOrderMode::Classic | SubscriptionOrderMode::Agent => SubscriptionSettleRule::Pages,
    };
    Ok(Some(PendingOrder { data_root, order: Some(order), settle }))
}

/// 从走订阅的任务复制请求（重试、续跑）时去掉那一单留下的连接。还走订阅的由 [`open_for_input`] 换上新单的；改用自己 key 的
/// （`subscription: false`）要给全地址、模型和 key：少了照建任务的规则 400，不会把用户的 key 发到中转的地址，
/// 也不会报一个用户没见过的凭证编号找不到（单结掉以后凭证就从凭据库删了）。只重新渲染的不调模型，留着给任务详情看。
pub(crate) fn forget_source_order(input: &mut CreateJobInput) {
    if !input.translation.subscription || input.workflow == WorkflowKind::Render {
        return;
    }
    input.ocr.credential_ref.clear();
    input.ocr.glm_api_url.clear();
    input.translation.credential_ref.clear();
    input.translation.base_url.clear();
    input.translation.api_protocol = TranslationInput::default().api_protocol;
    input.translation.model.clear();
}

/// 原地续跑、精修：走订阅的任务另开一单，成功按用量结。只重新渲染的不开。
pub(super) fn open_for_relaunch<'a>(db: &Db, data_root: &'a Path, job: &mut JobSnapshot) -> Result<Option<PendingOrder<'a>>, AppError> {
    if !job.uses_subscription() || *job.requested_workflow() == WorkflowKind::Render {
        return Ok(None);
    }
    let pages = count_pages(db, &job.request_payload)?;
    let mode = order_mode(job.requested_workflow(), job.translation_engine());
    let order = open_subscription_order(db, data_root, mode, pages, &job.job_id, None)?;
    super::ocr_credentials::swap_in_subscription_order(job, &order);
    Ok(Some(PendingOrder { data_root, order: Some(order), settle: SubscriptionSettleRule::Usage }))
}

/// 从 `source` 续跑（[`open_for_input`] 带 `continues`）要扣多少；不走订阅、数不出页数是 None。
pub(crate) fn price_to_continue(db: &Db, data_root: &Path, source: &JobSnapshot) -> Option<ContinuationPrice> {
    if !source.uses_subscription() {
        return None;
    }
    let pages = count_pages(db, &source.request_payload).ok()?;
    let mode = order_mode(&WorkflowKind::Book, source.translation_engine());
    Some(continuation_price(data_root, mode, pages, &source.job_id))
}

fn order_mode(workflow: &WorkflowKind, engine: &str) -> SubscriptionOrderMode {
    match workflow {
        WorkflowKind::Ocr => SubscriptionOrderMode::Ocr,
        _ if engine.trim() == "agent" => SubscriptionOrderMode::Agent,
        _ => SubscriptionOrderMode::Classic,
    }
}

/// 这个任务按页算几页（和多用户的页数额度同一套算法：OCR 选页，再按翻译选页）。
fn count_pages(db: &Db, spec: &ResolvedJobSpec) -> Result<i64, AppError> {
    let source = db
        .billing_source(&spec.source.upload_id, &spec.source.artifact_job_id)
        .map_err(|error| AppError::storage("cannot read the source page count", error))?;
    let pages = source.map(|source| retainpdf_accounts::billable_pages(spec, source.page_count)).unwrap_or(0);
    if pages == 0 {
        return Err(AppError::bad_request_because(
            "subscription_pages_unknown",
            "RetainPDF subscription needs an uploaded PDF with a known page count",
        ));
    }
    Ok(i64::from(pages))
}

/// 翻译、OCR 都换成这单的：地址、协议、模型、凭证；客户端给的 key、复核模型、执行器连接、别家 OCR 的设置都丢掉。
pub(super) fn apply_order(translation: &mut TranslationInput, ocr: &mut OcrInput, order: &SubscriptionOrder) {
    translation.subscription = true;
    translation.api_key.clear();
    translation.credential_ref = order.translation_credential_ref.clone();
    translation.base_url = order.translation_base_url.clone();
    translation.api_protocol = order.translation_protocol.clone();
    translation.model = if order.translation_model.trim().is_empty() {
        "retainpdf-subscription".to_string()
    } else {
        order.translation_model.clone()
    };
    translation.execution_connection = None;
    translation.reviewer_api_key.clear();
    translation.reviewer_credential_ref.clear();
    translation.reviewer_model.clear();
    translation.reviewer_base_url.clear();
    translation.reviewer_api_protocol.clear();
    translation.reviewer_thinking.clear();
    ocr.provider = "glm_ocr".to_string();
    ocr.credential_ref = order.ocr_credential_ref.clone();
    ocr.mineru_token.clear();
    ocr.paddle_token.clear();
    ocr.paddle_api_url.clear();
    ocr.options.clear();
    ocr.glm_api_url = order.ocr_url.clone();
}
