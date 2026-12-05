//! 「RetainPDF 订阅」的任务（2026-12-04）：本机回环端口起真的中转服务（上游没人听，不调任何模型），走一遍
//! 激活 → 提交（开单预扣、翻译和 OCR 换成中转的）→ 后台结算（成功按选中的页扣、失败按用量退）→ 记录和凭证清掉；
//! 以及额度不够 402、没激活 409 时什么都不留，不走订阅时客户端给的 `ocr.glm_api_url` 被清掉。

use std::path::Path;
use std::sync::Arc;

use chrono::Utc;
use retainpdf_relay::store::{Route, Store};
use serde_json::{json, Value};

use crate::api_tests::jobs_common::minimal_pdf_bytes;
use crate::app::{build_jobs_facade_with_launcher, build_state};
use crate::error::AppError;
use crate::models::request::CreateJobInput;
use crate::models::{now_iso, JobStatusKind, UploadRecord};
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
        let activation = ActivateSubscriptionInput { invite_code: invite, device_name: "test".into() };
        activate_subscription(&state.config.data_root, Some(&relay_url), activation).await.unwrap();
        Self { state, relay_url, relay, account }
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
    // 成功：按选中的 10 页扣，记录和两条凭证清掉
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

    // 只做 OCR：10 页预扣 4（每 3 页 1 个）
    let ocr_job = fx
        .submit(json!({"workflow": "ocr", "source": {"upload_id": "up-ten"}, "ocr": {"provider": "mineru"}, "translation": {"subscription": true}}))
        .await
        .expect("ocr subscription job");
    assert_eq!(fx.credits_left(), 386);
    fx.finish(&ocr_job, JobStatusKind::Succeeded);
    settle_subscription_orders(&fx.state.db, fx.data_root()).await;
    assert_eq!(fx.credits_left(), 386);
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
