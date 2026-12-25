//! 「RetainPDF 订阅」的任务（2026-12-04）：本机回环端口起真的中转服务（上游没人听，不调任何模型），走一遍
//! 激活 → 提交（开单预扣、翻译和 OCR 换成中转的）→ 后台结算（成功按选中的页扣、失败按用量退）→ 记录和凭证清掉；
//! 以及额度不够 402、没激活 409 时什么都不留，不走订阅时客户端给的 `ocr.glm_api_url` 被清掉。

use std::path::Path;
use std::sync::Arc;

use axum::body::Body;
use axum::http::Request;
use chrono::Utc;
use retainpdf_data::credentials::resolve_credential;
use retainpdf_relay::store::{Route, Store};
use serde_json::{json, Value};
use tower::util::ServiceExt;

use crate::api_tests::jobs_common::minimal_pdf_bytes;
use crate::api_tests::jobs_retry::common::{hold_job_drivers, seed_ambiguous_translation_request_journal, seed_ocr_checkpoint_files, seed_translation_result_files, source_job_with_artifacts};
use crate::app::{build_jobs_facade_with_launcher, build_state};
use crate::error::AppError;
use crate::models::api::RetryStageRequest;
use crate::models::request::CreateJobInput;
use crate::models::{now_iso, JobArtifacts, JobStatusKind, UploadRecord};
use crate::services::jobs::JobRuntimeLauncher;
use crate::services::providers::{activate_subscription, deactivate_subscription, settle_subscription_orders, ActivateSubscriptionInput};
use crate::test_support::config::TestDirs;
use crate::AppState;

const BASE_URL: &str = "http://retain.test";

struct Fixture {
    state: AppState,
    relay_url: String,
    relay: Store,
    account: String,
    invite: String,
}

impl Fixture {
    async fn new(name: &str) -> Self {
        let dirs = TestDirs::create(&format!("rust-api-subscription-{name}-{}", fastrand::u64(..)));
        let state = build_state(Arc::new(dirs.config())).expect("build state");
        let relay = Store::open(&state.config.data_root.join("relay-test.sqlite")).unwrap();
        let route = |tier: &str, protocol: &str, base_url: &str, model: &str, per_page_tokens: i64| Route {
            tier: tier.into(),
            protocol: protocol.into(),
            base_url: base_url.into(),
            model: model.into(),
            key_env: "RELAY_TEST_UNUSED_KEY".into(),
            per_page_tokens,
        };
        relay.set_route(&route("classic", "openai", "http://127.0.0.1:9/v1", "qwen3.8-flash", 30_000)).unwrap();
        relay.set_route(&route("agent", "anthropic", "http://127.0.0.1:9/v1", "claude-haiku-5-5", 60_000)).unwrap();
        relay.set_route(&route("ocr", "glm_ocr", "http://127.0.0.1:9/layout", "glm-ocr", 0)).unwrap();
        let (account, invite) = relay.create_account("basic", 1, "test", Utc::now()).unwrap();
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let relay_url = format!("http://{}", listener.local_addr().unwrap());
        let router = retainpdf_relay::app(retainpdf_relay::AppState::new(relay.clone(), relay_url.clone()).unwrap());
        tokio::spawn(async move { axum::serve(listener, router).await.unwrap() });
        let activation = ActivateSubscriptionInput { invite_code: invite.clone(), device_name: "test".into() };
        activate_subscription(&state.config.data_root, Some(&relay_url), activation).await.unwrap();
        Self { state, relay_url, relay, account, invite }
    }

    fn data_root(&self) -> &Path {
        &self.state.config.data_root
    }

    fn seed_upload(&self, upload_id: &str, page_count: u32) {
        let dir = self.state.config.uploads_dir.join(upload_id);
        std::fs::create_dir_all(&dir).unwrap();
        let path = dir.join("input.pdf");
        std::fs::write(&path, minimal_pdf_bytes(595, 842)).unwrap();
        let upload = UploadRecord {
            upload_id: upload_id.to_string(),
            filename: "input.pdf".to_string(),
            stored_path: path.to_string_lossy().into_owned(),
            bytes: std::fs::metadata(&path).unwrap().len(),
            page_count,
            uploaded_at: now_iso(),
            developer_mode: false,
            content_hash: format!("doc-{upload_id}"),
        };
        self.state.db.save_upload_with_document_for(&upload, "local").unwrap();
    }

    fn credits_left(&self) -> i64 {
        self.relay.me(&self.account, Utc::now()).unwrap().credits_left
    }

    fn open_records(&self) -> usize {
        std::fs::read_dir(self.data_root().join("subscription/orders")).map(|dir| dir.count()).unwrap_or(0)
    }

    fn credential_count(&self) -> usize {
        crate::services::providers::list_credentials(self.data_root()).map(|view| view.credentials.len()).unwrap_or(0)
    }

    fn finish(&self, job_id: &str, status: JobStatusKind) {
        let mut job = self.state.db.get_job(job_id).unwrap();
        job.status = status;
        self.state.db.save_job(&job).unwrap();
    }

    /// 这个任务调模型用了 `tokens`（都是输入）：中转记上，任务目录的用量账也记一行（和真流水线一样）。
    fn use_tokens(&self, job_id: &str, tokens: i64) {
        let job = self.state.db.get_job(job_id).unwrap();
        let token = resolve_credential(self.data_root(), &job.request_payload.translation.credential_ref, "translation_api_key").unwrap().secret;
        let order = self.relay.order_by_token(&token).unwrap().expect("open order");
        let usage = retainpdf_relay::proxy::Usage { input: tokens, ..Default::default() };
        self.relay.record_usage(&order, "translation", "model", 200, &usage, Utc::now()).unwrap();
        let ledger = self.data_root().join("jobs").join(job_id).join("artifacts/token-usage.v1.jsonl");
        std::fs::create_dir_all(ledger.parent().unwrap()).unwrap();
        // 读缓存的 500 包含在 input 里，不计费
        let line = json!({"stage": "translation", "input": tokens + 500, "output": 0, "cache_hit": 500, "usage_reported": true});
        std::fs::write(ledger, format!("{line}\n")).unwrap();
    }

    /// OCR 做完、翻译到一半停下的样子。
    fn stop_midway(&self, job_id: &str, status: JobStatusKind) {
        let mut job = self.state.db.get_job(job_id).unwrap();
        job.artifacts = source_job_with_artifacts(job_id, JobArtifacts { translations_dir: None, ..translated_artifacts(job_id) }).artifacts;
        job.status = status;
        seed_ocr_checkpoint_files(&self.state, &job);
        self.state.db.save_job(&job).unwrap();
    }

    async fn settle(&self) -> usize {
        settle_subscription_orders(&self.state.db, self.data_root()).await
    }

    /// 续跑计划里要扣多少：(这次, 已经扣的, 一次跑完的价, 还没结完)。
    async fn price_to_resume(&self, job_id: &str) -> (i64, i64, i64, bool) {
        let request = Request::get(format!("/api/v1/jobs/{job_id}/actions/resume")).header("X-API-Key", "test-key").body(Body::empty()).unwrap();
        let response = crate::app::build_app(self.state.clone()).oneshot(request).await.unwrap();
        let body: Value = serde_json::from_slice(&axum::body::to_bytes(response.into_body(), usize::MAX).await.unwrap()).unwrap();
        let charge = &body["data"]["subscription_charge"];
        let int = |key: &str| charge[key].as_i64().unwrap_or_else(|| panic!("{key}: {body}"));
        (int("credits"), int("already_charged"), int("full_price"), charge["settling"].as_bool().unwrap())
    }

    async fn resume(&self, job_id: &str) -> String {
        let (status, body) = self.post(&format!("/api/v1/jobs/{job_id}/actions/resume"), json!({})).await;
        assert_eq!(status, 200, "{body}");
        serde_json::from_str::<Value>(&body).unwrap()["data"]["job_id"].as_str().unwrap().to_string()
    }

    /// 同步的建任务放到阻塞线程上跑（和真接口一样）。
    async fn submit(&self, value: Value) -> Result<String, AppError> {
        let state = self.state.clone();
        tokio::task::spawn_blocking(move || {
            let jobs = build_jobs_facade_with_launcher(&state, JobRuntimeLauncher::new(Arc::new(|_| {})));
            let input = CreateJobInput::from_api_value(value).expect("valid create-job payload");
            jobs.create_submission(BASE_URL, &input).map(|view| view.job_id)
        })
        .await
        .unwrap()
    }

    /// 一个翻译完、单也结掉了的订阅任务（凭证已从凭据库删掉）。
    async fn translated_subscription_job(&self, upload_id: &str) -> String {
        let job_id = self.submit(subscription_book(upload_id, "legacy")).await.expect("subscription job");
        let mut job = self.state.db.get_job(&job_id).unwrap();
        job.artifacts = source_job_with_artifacts(&job_id, translated_artifacts(&job_id)).artifacts;
        job.status = JobStatusKind::Failed;
        seed_translation_result_files(&self.state, &job);
        self.state.db.save_job(&job).unwrap();
        assert_eq!(settle_subscription_orders(&self.state.db, self.data_root()).await, 1);
        job_id
    }

    /// 用自己的 key 跑、OCR 做完翻译没做的任务，OCR 有前 `pages` 页。
    fn seed_own_key_ocr(&self, job_id: &str, upload_id: &str, pages: u32) {
        let mut job = source_job_with_artifacts(job_id, translated_artifacts(job_id));
        job.status = JobStatusKind::Failed;
        job.request_payload.source.upload_id = upload_id.to_string();
        job.upload_id = Some(upload_id.to_string());
        let artifacts = job.artifacts.as_mut().unwrap();
        artifacts.translations_dir = None;
        artifacts.ocr_page_numbers = (1..=pages).collect();
        seed_ocr_checkpoint_files(&self.state, &job);
        self.state.db.save_job(&job).unwrap();
        self.state.db.link_job_to_document(job_id, upload_id).unwrap();
    }

    async fn post(&self, uri: &str, body: Value) -> (u16, String) {
        let request = Request::post(uri)
            .header("X-API-Key", "test-key")
            .header("content-type", "application/json")
            .body(Body::from(body.to_string()))
            .unwrap();
        let response = crate::app::build_app(self.state.clone()).oneshot(request).await.unwrap();
        let (parts, body) = response.into_parts();
        let body = axum::body::to_bytes(body, usize::MAX).await.unwrap();
        (parts.status.as_u16(), String::from_utf8_lossy(&body).into_owned())
    }

    async fn retry(&self, source: &str, stage: &str, translation: Value) -> Result<String, AppError> {
        let (state, source) = (self.state.clone(), source.to_string());
        let request: RetryStageRequest =
            serde_json::from_value(json!({"stage": stage, "overrides": {"translation": translation}})).unwrap();
        tokio::task::spawn_blocking(move || {
            let jobs = build_jobs_facade_with_launcher(&state, JobRuntimeLauncher::new(Arc::new(|_| {})));
            jobs.retry_stage_submission(BASE_URL, &source, request).map(|view| view.job_id)
        })
        .await
        .unwrap()
    }
}

/// OCR 和译文都在的任务的产物登记（10 页）。
fn translated_artifacts(job_id: &str) -> JobArtifacts {
    JobArtifacts {
        job_root: Some(format!("jobs/{job_id}")),
        source_pdf: Some(format!("jobs/{job_id}/source/input.pdf")),
        normalized_document_json: Some(format!("jobs/{job_id}/ocr/document.v1.json")),
        translations_dir: Some(format!("jobs/{job_id}/translated")),
        ocr_page_numbers: (1..=10).collect(),
        ..JobArtifacts::default()
    }
}

fn subscription_book(upload_id: &str, engine: &str) -> Value {
    json!({
        "workflow": "book",
        "source": { "upload_id": upload_id },
        "ocr": { "provider": "mineru" },
        "translation": { "subscription": true, "engine": engine }
    })
}

fn reason(error: &AppError) -> (u16, Option<&'static str>) {
    match error {
        AppError::Reasoned { status, reason, .. } => (status.as_u16(), Some(*reason)),
        _ => (0, None),
    }
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_subscription_job_opens_an_order_and_is_settled_by_its_outcome() {
    let fx = Fixture::new("flow").await;
    fx.seed_upload("up-ten", 10);
    assert_eq!(fx.credits_left(), 400);

    // 提交：预扣 10 页；翻译和 OCR 都换成中转的，客户端没给 key 也能建
    let job_id = fx.submit(subscription_book("up-ten", "legacy")).await.expect("subscription job");
    assert_eq!(fx.credits_left(), 390);
    let job = fx.state.db.get_job(&job_id).unwrap();
    let request = &job.request_payload;
    assert_eq!(request.translation.base_url, format!("{}/relay/openai/v1", fx.relay_url));
    assert_eq!((request.translation.api_protocol.as_str(), request.translation.model.as_str()), ("openai", "qwen3.8-flash"));
    assert!(request.translation.api_key.is_empty() && !request.translation.credential_ref.is_empty());
    assert_eq!(request.ocr.provider, "glm_ocr");
    assert_eq!(job.glm_ocr_api_url(), Some(format!("{}/relay/glm/api/paas/v4/layout_parsing", fx.relay_url).as_str()));
    assert_eq!((fx.open_records(), fx.credential_count()), (1, 2));

    // 还在跑：不结
    assert_eq!(settle_subscription_orders(&fx.state.db, fx.data_root()).await, 0);
    // 成功：按选中的 10 页扣（用了多少都一样），记录和两条凭证清掉
    fx.use_tokens(&job_id, 100);
    fx.finish(&job_id, JobStatusKind::Succeeded);
    assert_eq!(settle_subscription_orders(&fx.state.db, fx.data_root()).await, 1);
    assert_eq!((fx.credits_left(), fx.open_records(), fx.credential_count()), (390, 0, 0));

    // agent 翻译 10 页预扣 30；失败了按用量退（没用 token，全退）
    let agent_job = fx.submit(subscription_book("up-ten", "agent")).await.expect("agent subscription job");
    assert_eq!(fx.credits_left(), 360);
    let agent = fx.state.db.get_job(&agent_job).unwrap();
    assert_eq!(agent.request_payload.translation.base_url, format!("{}/relay/anthropic/v1", fx.relay_url));
    fx.finish(&agent_job, JobStatusKind::Failed);
    assert_eq!(settle_subscription_orders(&fx.state.db, fx.data_root()).await, 1);
    assert_eq!((fx.credits_left(), fx.open_records(), fx.credential_count()), (390, 0, 0));
}

/// 只做 OCR：10 页预扣 4（每 3 页 1 个），成功按中转看到的 OCR 页数扣；本机缓存里已经有的页没走中转，不扣。
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn an_ocr_only_job_pays_only_for_pages_the_relay_recognized() {
    let fx = Fixture::new("ocr-only").await;
    fx.seed_upload("up-ten", 10);
    // （中转看到的页数，扣几个）：全在本机缓存里、只缺 4 页、全新的
    for (seen, charged) in [(0, 0), (4, 2), (10, 4)] {
        let before = fx.credits_left();
        let job_id = fx
            .submit(json!({"workflow": "ocr", "source": {"upload_id": "up-ten"}, "ocr": {}, "translation": {"subscription": true}}))
            .await
            .expect("ocr subscription job");
        assert_eq!(fx.credits_left(), before - 4, "预扣");
        if seen > 0 {
            let credential_ref = fx.state.db.get_job(&job_id).unwrap().request_payload.ocr.credential_ref.clone();
            let token = resolve_credential(fx.data_root(), &credential_ref, "ocr_provider_token").unwrap().secret;
            let order = fx.relay.order_by_token(&token).unwrap().expect("open order");
            let usage = retainpdf_relay::proxy::Usage { ocr_pages: seen, ..Default::default() };
            fx.relay.record_usage(&order, "ocr", "glm-ocr", 200, &usage, Utc::now()).unwrap();
        }
        fx.finish(&job_id, JobStatusKind::Succeeded);
        assert_eq!(settle_subscription_orders(&fx.state.db, fx.data_root()).await, 1);
        assert_eq!(fx.credits_left(), before - charged, "中转看到 {seen} 页");
        assert_eq!((fx.open_records(), fx.credential_count()), (0, 0));
    }
}

/// 从结完单的订阅任务派生（那一单的凭证已经从凭据库删了）：重新翻译另开一单，只重新渲染的不开单；
/// 换回自己的 key 要给全连接，少了 400，不会把用户的 key 发到中转的地址。
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_retry_of_a_settled_subscription_job_does_not_reuse_its_connection() {
    let fx = Fixture::new("derived").await;
    fx.seed_upload("up-ten", 10);
    let own_key = json!({"subscription": false, "base_url": "https://api.deepseek.com/v1", "model": "deepseek-flash", "api_key": "sk-user-key"});
    // （重试哪个阶段，overrides.translation，开不开单）
    let cases = [("render", json!({}), false), ("translation", json!({}), true), ("translation", own_key, false)];
    for (stage, translation, opens_order) in cases {
        let source = fx.translated_subscription_job("up-ten").await;
        let before = fx.credits_left();
        let job_id = fx.retry(&source, stage, translation).await.expect("retry");
        let job = fx.state.db.get_job(&job_id).unwrap();
        let request = &job.request_payload;
        assert_eq!(before - fx.credits_left(), if opens_order { 10 } else { 0 }, "{stage}");
        assert_eq!(request.translation.base_url.starts_with(&fx.relay_url), stage == "render" || opens_order, "{stage}");
        if stage == "translation" && !opens_order {
            assert!(!job.uses_subscription());
            assert_eq!(request.translation.base_url, "https://api.deepseek.com/v1");
            assert_eq!(request.translation.api_protocol, CreateJobInput::default().translation.api_protocol);
        }
        fx.finish(&job_id, JobStatusKind::Failed);
        settle_subscription_orders(&fx.state.db, fx.data_root()).await;
    }
    let source = fx.translated_subscription_job("up-ten").await;
    let key_only = json!({"subscription": false, "api_key": "sk-user-key"});
    let error = fx.retry(&source, "translation", key_only).await.unwrap_err();
    assert!(matches!(&error, AppError::BadRequest(message) if message.contains("base_url")), "{error:?}");
}

/// 续跑：原任务用自己的 key，这次可以改走订阅；`subscription: false` 不收（要给全连接，走 retry-stage）。
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn resume_can_switch_an_own_key_job_to_the_subscription() {
    let mut fx = Fixture::new("resume").await;
    hold_job_drivers(&mut fx.state);
    fx.seed_upload("up-ten", 10);
    fx.seed_own_key_ocr("src-own-key", "up-ten", 10);
    let resume = |subscription: bool| {
        let body = json!({"overrides": {"translation": {"subscription": subscription}}});
        fx.post("/api/v1/jobs/src-own-key/actions/resume", body)
    };
    let (status, message) = resume(false).await;
    assert_eq!(status, 400, "{message}");
    assert_eq!(fx.credits_left(), 400);
    let (status, message) = resume(true).await;
    assert_eq!(status, 200, "{message}");
    assert_eq!(fx.credits_left(), 390);
}

/// 书库里挑页翻译，挑的页不在已有的 OCR 里、要补识别：走订阅的不用给 OCR 设置，不因为「OCR 设置不完整」被拒。
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn pages_without_reusable_ocr_need_no_ocr_settings_on_the_subscription() {
    let mut fx = Fixture::new("fresh-ocr").await;
    hold_job_drivers(&mut fx.state);
    fx.seed_upload("up-ten", 10);
    fx.seed_own_key_ocr("src-three-pages", "up-ten", 3);
    let body = json!({
        "workflow": "translate",
        "source": {"artifact_job_id": "src-three-pages"},
        "translation": {"subscription": true, "page_ranges": [4, 5]}
    });
    let document_id = fx.state.db.document_id_for_job("src-three-pages").unwrap().expect("document");
    let (status, message) = fx.post(&format!("/api/v1/documents/{document_id}/translate"), body).await;
    assert_eq!(status, 200, "{message}");
    assert_eq!(fx.credits_left(), 398);
}

/// 取消以后接着跑（2026-12-25 用户定）：减掉取消那次已经扣的，合起来不超过一次跑完的价；续跑又取消、再续也一样。
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn resuming_a_canceled_job_never_costs_more_than_one_full_run() {
    let mut fx = Fixture::new("resume-price").await;
    hold_job_drivers(&mut fx.state);
    fx.seed_upload("up-ten", 10);
    // agent 10 页一次跑完 30；每页平常 2 万 token。用了 3 万：折 2 页，扣 6
    let first = fx.submit(subscription_book("up-ten", "agent")).await.expect("agent job");
    fx.use_tokens(&first, 30_000);
    fx.stop_midway(&first, JobStatusKind::Canceled);
    // 刚停，单还没结：先按 0 算，标着还没结完
    assert_eq!(fx.price_to_resume(&first).await, (30, 0, 30, true));
    // 不等后台，马上续：先把那一单结掉
    let second = fx.resume(&first).await;
    assert_eq!(fx.price_to_resume(&first).await, (24, 6, 30, false));
    assert_eq!(fx.credits_left(), 400 - 6 - 30, "单照样按 10 页开，token 上限才够");

    // 续跑又取消，这次用得很多（按用量折 10 页）：只扣到封顶
    fx.use_tokens(&second, 200_000);
    fx.stop_midway(&second, JobStatusKind::Canceled);
    assert_eq!(fx.settle().await, 1);
    assert_eq!(fx.credits_left(), 370);
    // 全价已经扣满：再续不扣
    assert_eq!(fx.price_to_resume(&second).await, (0, 30, 30, false));
    let third = fx.resume(&second).await;
    fx.use_tokens(&third, 50_000);
    fx.finish(&third, JobStatusKind::Succeeded);
    assert_eq!(fx.settle().await, 1);
    assert_eq!((fx.credits_left(), fx.open_records()), (370, 0));
}

/// 一般情况：取消扣 3，续跑成功扣剩下的 7。剩的页额度不够全书预扣、但够这次要扣的，也能续。
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_resume_needs_only_the_credits_it_still_costs() {
    let mut fx = Fixture::new("resume-few-credits").await;
    hold_job_drivers(&mut fx.state);
    fx.seed_upload("up-ten", 10);
    fx.seed_upload("up-most", 390);
    let first = fx.submit(subscription_book("up-ten", "legacy")).await.expect("classic job");
    fx.use_tokens(&first, 25_000);
    fx.stop_midway(&first, JobStatusKind::Failed);
    assert_eq!(fx.settle().await, 1);
    assert_eq!(fx.credits_left(), 397);
    // 花到只剩 7 个
    let other = fx.submit(subscription_book("up-most", "legacy")).await.expect("big job");
    fx.use_tokens(&other, 100);
    fx.finish(&other, JobStatusKind::Succeeded);
    assert_eq!(fx.settle().await, 1);
    assert_eq!(fx.credits_left(), 7);

    assert_eq!(fx.price_to_resume(&first).await, (7, 3, 10, false));
    let second = fx.resume(&first).await;
    fx.use_tokens(&second, 50_000);
    fx.finish(&second, JobStatusKind::Succeeded);
    assert_eq!(fx.settle().await, 1);
    assert_eq!((fx.credits_left(), fx.open_records()), (0, 0));
}

/// 任务在跑时后台解绑：单由中转按用量结掉，任务随之失败。还在这台电脑上重新激活再续跑，照样减掉那时扣的。
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn credits_charged_by_an_admin_unbind_count_towards_the_resume_price() {
    let mut fx = Fixture::new("unbind-resume").await;
    hold_job_drivers(&mut fx.state);
    fx.seed_upload("up-ten", 10);
    let job_id = fx.submit(subscription_book("up-ten", "agent")).await.expect("agent job");
    fx.use_tokens(&job_id, 30_000);
    fx.relay.unbind_devices(&fx.account, Utc::now()).unwrap();
    assert_eq!(fx.credits_left(), 394, "当场按用量结：2 页扣 6");
    fx.stop_midway(&job_id, JobStatusKind::Failed);
    assert_eq!((fx.settle().await, fx.open_records()), (0, 1), "令牌不认了，先留着");

    deactivate_subscription(fx.data_root(), Some(&fx.relay_url)).unwrap();
    let activation = ActivateSubscriptionInput { invite_code: fx.invite.clone(), device_name: "test".into() };
    activate_subscription(fx.data_root(), Some(&fx.relay_url), activation).await.unwrap();
    assert_eq!((fx.settle().await, fx.open_records()), (0, 0));
    assert_eq!(fx.price_to_resume(&job_id).await, (24, 6, 30, false));
}

/// 译文全在本机缓存里、一次模型都没调的不扣（2026-12-25 用户定）；调过一次就照旧按选中的页扣。
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_job_served_entirely_from_the_local_cache_is_free() {
    let fx = Fixture::new("cached").await;
    fx.seed_upload("up-ten", 10);
    for (tokens, charged) in [(None, 0), (Some(1), 30)] {
        let before = fx.credits_left();
        let job_id = fx.submit(subscription_book("up-ten", "agent")).await.expect("agent job");
        if let Some(tokens) = tokens {
            fx.use_tokens(&job_id, tokens);
        }
        fx.finish(&job_id, JobStatusKind::Succeeded);
        assert_eq!(fx.settle().await, 1);
        assert_eq!(before - fx.credits_left(), charged, "{tokens:?}");
    }
}

/// 取消时有请求发出去了没收到结果：走订阅的直接能续（重发不多扣用户的），用自己 key 的照旧要先确认可能重复计费。
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_subscription_job_resumes_without_confirming_duplicate_requests() {
    let mut fx = Fixture::new("resume-ambiguous").await;
    hold_job_drivers(&mut fx.state);
    fx.seed_upload("up-ten", 10);
    let subscribed = fx.submit(subscription_book("up-ten", "legacy")).await.expect("subscription job");
    fx.stop_midway(&subscribed, JobStatusKind::Canceled);
    fx.seed_own_key_ocr("own-key", "up-ten", 10);
    for job_id in [subscribed.as_str(), "own-key"] {
        seed_ambiguous_translation_request_journal(&fx.state, &fx.state.db.get_job(job_id).unwrap());
    }

    let resumed = fx.resume(&subscribed).await;
    let resumed = fx.state.db.get_job(&resumed).unwrap();
    assert!(resumed.request_payload.translation.accepted_ambiguous_request_risk);
    let (status, body) = fx.post("/api/v1/jobs/own-key/actions/resume", json!({})).await;
    assert!(status == 409 && body.contains("ambiguous_translation_request"), "{status} {body}");
    // 这次改走订阅也一样：没收到结果的那次请求花的是用户自己的
    let switch = json!({"overrides": {"translation": {"subscription": true}}});
    let (status, body) = fx.post("/api/v1/jobs/own-key/actions/resume", switch).await;
    assert!(status == 409 && body.contains("ambiguous_translation_request"), "{status} {body}");
}

/// 中转一个账号最多同时开 3 单。前面的任务已经跑完、只是还没轮到后台结单时，再提交会先结一遍再开，不会被拒；真有 3 个在跑才 409。
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn finished_jobs_do_not_count_towards_the_three_open_orders() {
    let fx = Fixture::new("slots").await;
    fx.seed_upload("up-ten", 10);
    let mut running = Vec::new();
    for _ in 0..3 {
        running.push(fx.submit(subscription_book("up-ten", "legacy")).await.expect("subscription job"));
    }
    let error = fx.submit(subscription_book("up-ten", "legacy")).await.unwrap_err();
    assert_eq!(reason(&error), (409, Some("too_many_open_orders")));
    assert_eq!((fx.credits_left(), fx.open_records()), (370, 3));

    fx.use_tokens(&running[0], 100);
    fx.finish(&running[0], JobStatusKind::Succeeded);
    fx.finish(&running[1], JobStatusKind::Canceled);
    fx.submit(subscription_book("up-ten", "legacy")).await.expect("a finished job frees its slot at once");
    // 成功的扣 10、取消的没用过全退、在跑的两单各预扣 10
    assert_eq!((fx.credits_left(), fx.open_records()), (370, 2));
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn refused_subscription_jobs_leave_nothing_behind() {
    let fx = Fixture::new("refused").await;
    fx.seed_upload("up-big", 500);
    // 额度不够：402，不建任务、不留单、不留凭证
    let error = fx.submit(subscription_book("up-big", "legacy")).await.unwrap_err();
    assert_eq!(reason(&error), (402, Some("insufficient_credits")));
    assert_eq!((fx.credits_left(), fx.open_records(), fx.credential_count()), (400, 0, 0));
    assert!(fx.state.db.list_jobs(10, 0, None, None).unwrap().is_empty());

    // 本机解绑了：409 subscription_not_activated
    deactivate_subscription(fx.data_root(), Some(&fx.relay_url)).unwrap();
    fx.seed_upload("up-small", 3);
    let error = fx.submit(subscription_book("up-small", "legacy")).await.unwrap_err();
    assert_eq!(reason(&error), (409, Some("subscription_not_activated")));
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_client_cannot_point_glm_ocr_somewhere_else() {
    let fx = Fixture::new("glm-url").await;
    fx.seed_upload("up-own", 3);
    let job_id = fx
        .submit(json!({
            "workflow": "book",
            "source": { "upload_id": "up-own" },
            "ocr": { "provider": "glm_ocr", "glm_api_url": "http://evil.example/layout", "options": {"credential": "zhipu-user-key"} },
            "translation": { "model": "deepseek-flash", "base_url": "https://api.deepseek.com/v1", "api_key": "sk-user-key" }
        }))
        .await
        .expect("own-key job");
    let job = fx.state.db.get_job(&job_id).unwrap();
    assert_eq!(job.glm_ocr_api_url(), None);
    assert!(!job.uses_subscription());
    // 自带 key 的任务不开单
    assert_eq!((fx.credits_left(), fx.open_records()), (400, 0));
}
