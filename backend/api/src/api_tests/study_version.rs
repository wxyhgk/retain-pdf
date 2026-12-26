//! 端到端：学习版（英语学习，2026-12-25）——从翻好的书建渲染任务、落进单独的译文版本，
//! 不影响自动模式、书卡和覆盖统计；阅读接口给出英文词的位置。换词本身在 Python，另有测试。

use axum::body::Body;
use axum::http::{Request, StatusCode};
use serde_json::{json, Value};
use tower::util::ServiceExt;

use super::job_view_contract::{assert_contract_view, assert_exact_object_keys, contract};
use super::jobs_common::read_json;
use super::jobs_retry::common::hold_job_drivers;
use super::library_documents_contract::assert_request_fields_match;
use super::merged_reading::{seed_document, seed_range_job, state_with_real_pipeline};
use crate::app::build_app;
use crate::models::api::PatchStudySettingsInput;
use crate::models::domain::JobStatusKind;

async fn call(app: &axum::Router, method: &str, uri: &str, body: Value) -> (StatusCode, Value) {
    let request = Request::builder()
        .method(method)
        .uri(uri)
        .header("X-API-Key", "test-key")
        .header("content-type", "application/json")
        .body(if method == "GET" { Body::empty() } else { Body::from(body.to_string()) })
        .unwrap();
    let response = app.clone().oneshot(request).await.unwrap();
    let status = response.status();
    (status, read_json(response).await)
}

async fn ok(app: &axum::Router, method: &str, uri: &str, body: Value) -> Value {
    let (status, payload) = call(app, method, uri, body).await;
    assert_eq!(status, StatusCode::OK, "{method} {uri}: {payload}");
    payload["data"].clone()
}

/// 渲染进程做完的样子：任务自己的 `translated/` 换好了词，PDF 也有了。
fn finish(state: &crate::AppState, job_id: &str) {
    let root = state.config.data_root.join("jobs").join(job_id);
    let source = state.config.data_root.join("jobs/job-book");
    for dir in ["translated", "rendered"] {
        std::fs::create_dir_all(root.join(dir)).unwrap();
    }
    std::fs::copy(source.join("rendered/out.pdf"), root.join("rendered/out.pdf")).unwrap();
    std::fs::copy(source.join("translated/translation-manifest.json"), root.join("translated/translation-manifest.json")).unwrap();
    std::fs::write(
        root.join("translated/page-001-deepseek.json"),
        json!([{
            "item_id": "p001-b001", "page_idx": 0, "bbox": [72.0, 80.0, 300.0, 120.0], "final_status": "translated",
            "translated_text": "这个 hypothesis 成立。",
            "study_words": [{"start": 3, "end": 13, "word": "hypothesis", "lemma": "hypothesis", "zh": "假设", "kind": "general"}],
        }])
        .to_string(),
    )
    .unwrap();
    let mut job = state.db.get_job(job_id).unwrap();
    job.status = JobStatusKind::Succeeded;
    let mut artifacts = state.db.get_job("job-book").unwrap().artifacts.unwrap();
    artifacts.job_root = Some(format!("jobs/{job_id}"));
    artifacts.output_pdf = Some(format!("jobs/{job_id}/rendered/out.pdf"));
    artifacts.translations_dir = Some(format!("jobs/{job_id}/translated"));
    job.artifacts = Some(artifacts);
    job.sync_runtime_state();
    state.db.save_job(&job).unwrap();
}

#[tokio::test]
async fn a_study_version_is_its_own_version_and_changes_nothing_else() {
    let mut state = state_with_real_pipeline("study-version");
    hold_job_drivers(&mut state);
    let document_id = seed_document(&state, &["SRC 1"]);
    let app = build_app(state.clone());
    let study_uri = format!("/api/v1/documents/{document_id}/study-version");
    let versions_uri = format!("/api/v1/documents/{document_id}/translation-versions");
    let reading_uri = format!("/api/v1/documents/{document_id}/reading");

    // 还没翻译
    let (status, body) = call(&app, "POST", &study_uri, json!({})).await;
    assert_eq!((status, &body["error"]["details"]["reason"]), (StatusCode::CONFLICT, &json!("not_translated")), "{body}");

    seed_range_job(&state, &document_id, "job-book", "2026-11-01T00:00:00", &[1], &["OLD 1"]);
    let base = state.db.create_translation_version(&document_id, None, "translate").unwrap();
    state.db.add_job_to_translation_version(&base, "job-book").unwrap();
    state.db.set_document_active_job(&document_id, "job-book", None).unwrap();

    // 设置不对
    for bad in [
        json!({"study": {"level": "cet9"}}),
        json!({"study": {"general": false, "terms": false}}),
    ] {
        assert_eq!(call(&app, "POST", &study_uri, bad.clone()).await.0, StatusCode::BAD_REQUEST, "{bad}");
    }
    assert_eq!(call(&app, "POST", &study_uri, json!({"version_id": "tv-nope"})).await.0, StatusCode::NOT_FOUND);

    let created = ok(&app, "POST", &study_uri, json!({"study": {"level": "cet4"}})).await;
    assert_contract_view(&created, "library-documents.v1.schema.json", "StudyVersionCreatedView", "created");
    assert_eq!(created["base_version_id"], json!(base));
    let study = created["version_id"].as_str().unwrap().to_string();
    let job_id = created["job_ids"][0].as_str().unwrap().to_string();
    let job = state.db.get_job(&job_id).unwrap();
    assert_eq!(job.study_options().unwrap().level, "cet4");
    assert_eq!(job.source_job_id(), Some("job-book"));
    // 正在生成时不能再来一次
    let (status, body) = call(&app, "POST", &study_uri, json!({})).await;
    assert_eq!((status, &body["error"]["details"]["reason"]), (StatusCode::CONFLICT, &json!("study_version_running")), "{body}");

    finish(&state, &job_id);
    // 建任务的时间只到秒：把第一次挪早，下面第二次生成才分得出先后
    let mut first = state.db.get_job(&job_id).unwrap();
    first.created_at = "2026-11-02T00:00:00Z".to_string();
    state.db.save_job(&first).unwrap();
    // 自动模式、书卡、有没有新版本、覆盖统计：都和没有学习版一样
    assert_eq!(ok(&app, "GET", &reading_uri, json!({})).await["job_id"], "job-book");
    assert_eq!(ok(&app, "GET", &format!("/api/v1/documents/{document_id}"), json!({})).await["active_job_id"], "job-book");
    let current_uri = format!("/api/v1/documents/{document_id}/translation-version");
    let list = ok(&app, "PUT", &current_uri, json!({"version_id": base})).await;
    assert_eq!(list["has_newer"], false, "{list}");
    let coverage = ok(&app, "GET", &format!("/api/v1/documents/{document_id}/translation-coverage"), json!({})).await;
    assert!(!coverage.to_string().contains(&job_id), "{coverage}");

    // 切过去：读的是学习版，区块里有英文词的位置
    let list = ok(&app, "PUT", &current_uri, json!({"version_id": study})).await;
    let row = list["versions"].as_array().unwrap().iter().find(|v| v["version_id"] == json!(study)).unwrap().clone();
    assert_contract_view(&row, "library-documents.v1.schema.json", "TranslationVersionView", "study version");
    assert_eq!((&row["origin"], &row["name"], &row["base_version_id"]), (&json!("study"), &json!("学习版 · 四级起"), &json!(base)));
    assert_eq!(ok(&app, "GET", &reading_uri, json!({})).await["job_id"], json!(job_id));
    let regions = ok(&app, "GET", &format!("/api/v1/jobs/{job_id}/reader/regions"), json!({})).await;
    let words = regions["items"].as_array().unwrap().iter().find_map(|item| item.get("study_words")).expect("study words").clone();
    assert_contract_view(&words[0], "reader-data.v1.schema.json", "ReaderStudyWord", "study word");
    assert_eq!(words, json!([{"word": "hypothesis", "lemma": "hypothesis", "zh": "假设", "kind": "general", "range": [3, 13]}]));

    // 学习版不能当来源；不写来源时，用的是它的来源版本；换难度进同一个学习版
    assert_eq!(call(&app, "POST", &study_uri, json!({"version_id": study})).await.0, StatusCode::BAD_REQUEST);
    let again = ok(&app, "POST", &study_uri, json!({"study": {"level": "ielts", "terms": false}})).await;
    assert_eq!((&again["version_id"], &again["base_version_id"]), (&json!(study), &json!(base)));
    let again_job = again["job_ids"][0].as_str().unwrap().to_string();
    finish(&state, &again_job);
    assert_eq!(ok(&app, "GET", &reading_uri, json!({})).await["job_id"], json!(again_job));
    let list = ok(&app, "GET", &versions_uri, json!({})).await;
    assert_eq!(list["versions"].as_array().unwrap().len(), 2);
    assert!(list.to_string().contains("学习版 · 雅思起"), "{list}");
}

/// 失败过的版本：后来重做好了就是 succeeded；还有页没翻出来的照旧是 failed。
#[tokio::test]
async fn a_version_that_failed_once_and_was_made_again_is_succeeded() {
    let mut state = state_with_real_pipeline("study-version-retried");
    hold_job_drivers(&mut state);
    let document_id = seed_document(&state, &["SRC 1"]);
    seed_range_job(&state, &document_id, "job-book", "2026-11-01T00:00:00", &[1], &["OLD 1"]);
    let base = state.db.create_translation_version(&document_id, None, "translate").unwrap();
    state.db.add_job_to_translation_version(&base, "job-book").unwrap();
    let app = build_app(state.clone());
    let study_uri = format!("/api/v1/documents/{document_id}/study-version");
    let versions_uri = format!("/api/v1/documents/{document_id}/translation-versions");
    let fail = |job_id: &str, created_at: &str| {
        let mut job = state.db.get_job(job_id).unwrap();
        job.status = JobStatusKind::Failed;
        job.created_at = created_at.to_string();
        job.sync_runtime_state();
        state.db.save_job(&job).unwrap();
    };
    let row = |list: &Value| {
        let row = list["versions"].as_array().unwrap().iter().find(|v| v["origin"] == "study").unwrap().clone();
        (row["status"].as_str().unwrap().to_string(), row["name"].as_str().unwrap().to_string())
    };

    // 第一次没生成成
    let first = ok(&app, "POST", &study_uri, json!({"study": {"level": "cet4"}})).await["job_ids"][0].as_str().unwrap().to_string();
    assert_eq!(row(&ok(&app, "GET", &versions_uri, json!({})).await).0, "running");
    fail(&first, "2026-11-02T00:00:00Z");
    assert_eq!(row(&ok(&app, "GET", &versions_uri, json!({})).await), ("failed".to_string(), "学习版 · 四级起".to_string()));

    // 第二次成了
    let second = ok(&app, "POST", &study_uri, json!({"study": {"level": "cet6"}})).await["job_ids"][0].as_str().unwrap().to_string();
    finish(&state, &second);
    let mut job = state.db.get_job(&second).unwrap();
    job.created_at = "2026-11-03T00:00:00Z".to_string();
    state.db.save_job(&job).unwrap();
    assert_eq!(row(&ok(&app, "GET", &versions_uri, json!({})).await), ("succeeded".to_string(), "学习版 · 六级起".to_string()));

    // 再换难度没换成：第二次的还在、照样能读，名字也还是它的
    let third = ok(&app, "POST", &study_uri, json!({"study": {"level": "ielts"}})).await["job_ids"][0].as_str().unwrap().to_string();
    fail(&third, "2026-11-04T00:00:00Z");
    assert_eq!(row(&ok(&app, "GET", &versions_uri, json!({})).await), ("succeeded".to_string(), "学习版 · 六级起".to_string()));
}

/// 一个版本分几个任务翻：有一个失败、它那几页还没有译文，版本就是 failed；别的任务翻好了不能盖过去。
#[tokio::test]
async fn a_version_missing_the_failed_pages_stays_failed() {
    let state = state_with_real_pipeline("version-missing-pages");
    let document_id = seed_document(&state, &["SRC 1", "SRC 2"]);
    let version = state.db.create_translation_version(&document_id, None, "translate").unwrap();
    for (job_id, created_at, page) in
        [("job-1", "2026-11-01T00:00:00", 1), ("job-2", "2026-11-02T00:00:00", 2), ("job-2-again", "2026-11-03T00:00:00", 2)]
    {
        seed_range_job(&state, &document_id, job_id, created_at, &[page], &["译文"]);
    }
    let mut failed = state.db.get_job("job-2").unwrap();
    failed.status = JobStatusKind::Failed;
    failed.request_payload.ocr.page_ranges = "2".to_string();
    failed.sync_runtime_state();
    state.db.save_job(&failed).unwrap();
    for job_id in ["job-1", "job-2"] {
        state.db.add_job_to_translation_version(&version, job_id).unwrap();
    }
    let app = build_app(state.clone());
    let uri = format!("/api/v1/documents/{document_id}/translation-versions");
    assert_eq!(ok(&app, "GET", &uri, json!({})).await["versions"][0]["status"], "failed");
    state.db.add_job_to_translation_version(&version, "job-2-again").unwrap();
    assert_eq!(ok(&app, "GET", &uri, json!({})).await["versions"][0]["status"], "succeeded");
}

/// 从别的设备同步来的书：译文在，没有译文版本（版本不同步）。
#[tokio::test]
async fn a_translation_without_a_version_gets_one_first() {
    let mut state = state_with_real_pipeline("study-unversioned");
    hold_job_drivers(&mut state);
    let document_id = seed_document(&state, &["SRC 1"]);
    seed_range_job(&state, &document_id, "job-book", "2026-11-01T00:00:00", &[1], &["OLD 1"]);
    let app = build_app(state.clone());
    let created = ok(&app, "POST", &format!("/api/v1/documents/{document_id}/study-version"), json!({})).await;
    let base = created["base_version_id"].as_str().unwrap();
    assert_eq!(state.db.translation_version_of_job("job-book").unwrap().as_deref(), Some(base));
    assert_eq!(state.db.get_translation_version(base).unwrap().unwrap().origin, "backfill");
}

#[tokio::test]
async fn study_is_refused_outside_render_and_in_retry_overrides() {
    let mut state = state_with_real_pipeline("study-refused");
    hold_job_drivers(&mut state);
    let document_id = seed_document(&state, &["SRC 1"]);
    seed_range_job(&state, &document_id, "job-book", "2026-11-01T00:00:00", &[1], &["OLD 1"]);
    let app = build_app(state);
    let (status, body) = call(
        &app,
        "POST",
        "/api/v1/jobs",
        json!({"workflow": "book", "source": {"upload_id": "up-1"}, "render": {"study": {}}}),
    )
    .await;
    assert_eq!(status, StatusCode::BAD_REQUEST, "{body}");
    assert!(body.to_string().contains("render.study"), "{body}");
    let (status, body) = call(
        &app,
        "POST",
        "/api/v1/jobs/job-book/actions/retry-stage",
        json!({"stage": "render", "overrides": {"render": {"study": {}}}}),
    )
    .await;
    assert_eq!(status, StatusCode::BAD_REQUEST, "{body}");
    assert!(body.to_string().contains("study-version"), "{body}");
}

// ---------------------------------------------------------------- 翻完自动生成（2026-12-26）

/// 一份刚做完的译文，进 `version`。
fn translated(state: &crate::AppState, document_id: &str, version: &str, job_id: &str, created_at: &str, pages: &[u32]) {
    let texts: Vec<String> = pages.iter().map(|page| format!("{job_id} {page}")).collect();
    seed_range_job(state, document_id, job_id, created_at, pages, &texts.iter().map(String::as_str).collect::<Vec<_>>());
    finished_at(state, job_id, 60);
    state.db.add_job_to_translation_version(version, job_id).unwrap();
}

fn finished_at(state: &crate::AppState, job_id: &str, seconds_ago: i64) {
    let mut job = state.db.get_job(job_id).unwrap();
    let at = chrono::Utc::now() - chrono::Duration::seconds(seconds_ago);
    job.finished_at = Some(at.to_rfc3339_opts(chrono::SecondsFormat::Secs, true));
    state.db.save_job(&job).unwrap();
}

/// 后台走一步，返回建了哪几个任务（`None` 是没什么要做的）。
fn step(state: &crate::AppState) -> Option<crate::models::api::StudyVersionCreatedView> {
    crate::app::study_auto::run_once(state, &mut Default::default()).unwrap()
}

fn sources(state: &crate::AppState, created: &crate::models::api::StudyVersionCreatedView) -> Vec<String> {
    created.job_ids.iter().map(|id| state.db.get_job(id).unwrap().source_job_id().unwrap().to_string()).collect()
}

fn set_status(state: &crate::AppState, job_id: &str, status: JobStatusKind) {
    let mut job = state.db.get_job(job_id).unwrap();
    job.status = status;
    job.sync_runtime_state();
    state.db.save_job(&job).unwrap();
}

#[tokio::test]
async fn a_finished_translation_gets_a_study_version_that_follows_it() {
    let mut state = state_with_real_pipeline("study-auto");
    hold_job_drivers(&mut state);
    let document_id = seed_document(&state, &["SRC 1", "SRC 2"]);
    let first = state.db.create_translation_version(&document_id, None, "translate").unwrap();
    translated(&state, &document_id, &first, "job-book", "2026-11-01T00:00:00Z", &[1, 2]);

    // 书上还有任务在跑：等它
    set_status(&state, "job-book", JobStatusKind::Running);
    assert!(step(&state).is_none());
    set_status(&state, "job-book", JobStatusKind::Succeeded);

    let created = step(&state).expect("a study version");
    assert_eq!((created.base_version_id.as_str(), sources(&state, &created)), (first.as_str(), vec!["job-book".to_string()]));
    assert_eq!(state.db.get_job(&created.job_ids[0]).unwrap().study_options().unwrap().level, "cet6");
    // 两处任务列表都认得出哪个是学习版（前端不为它弹「做好了」），别的任务没有这个键
    let app = build_app(state.clone());
    for uri in ["/api/v1/jobs".to_string(), format!("/api/v1/documents/{document_id}/jobs")] {
        let listed = ok(&app, "GET", &uri, Value::Null).await;
        let study = |id: &str| {
            let items = listed["items"].as_array().unwrap();
            items.iter().find(|item| item["job_id"] == id).unwrap().get("study").cloned()
        };
        assert_eq!((study(&created.job_ids[0]), study("job-book")), (Some(json!(true)), None), "{uri}");
    }
    // 正在做、做完了，都不再来一次；用户在读什么也没变
    assert!(step(&state).is_none());
    finish(&state, &created.job_ids[0]);
    assert!(step(&state).is_none());
    assert_eq!(state.db.document_current_translation_version(&document_id).unwrap(), None);

    // 只重翻第 2 页：原来那个学习版接到新的译文上，只补这一个任务，难度照旧
    let second = state.db.create_translation_version(&document_id, Some(&first), "retranslate").unwrap();
    translated(&state, &document_id, &second, "job-page-2", "2026-11-05T00:00:00Z", &[2]);
    let followed = step(&state).expect("the study version follows");
    assert_eq!((&followed.version_id, followed.base_version_id.as_str()), (&created.version_id, second.as_str()));
    assert_eq!(sources(&state, &followed), ["job-page-2"]);
    assert_eq!(state.db.get_translation_version(&created.version_id).unwrap().unwrap().base_version_id.as_deref(), Some(second.as_str()));

    // 没做成也不来回试；译文后来又重排过才再做
    set_status(&state, &followed.job_ids[0], JobStatusKind::Failed);
    assert!(step(&state).is_none());
    finished_at(&state, "job-page-2", -5);
    assert_eq!(sources(&state, &step(&state).expect("made again")), ["job-page-2"]);
}

#[tokio::test]
async fn an_automatic_study_version_uses_the_level_the_user_chose_last() {
    let mut state = state_with_real_pipeline("study-auto-level");
    hold_job_drivers(&mut state);
    let document_id = seed_document(&state, &["SRC 1"]);
    let version = state.db.create_translation_version(&document_id, None, "translate").unwrap();
    translated(&state, &document_id, &version, "job-book", "2026-11-01T00:00:00Z", &[1]);
    let app = build_app(state.clone());
    let uri = format!("/api/v1/documents/{document_id}/study-version");
    let made = ok(&app, "POST", &uri, json!({"study": {"level": "ielts", "terms": false}})).await;
    finish(&state, made["job_ids"][0].as_str().unwrap());

    // 整本换了个引擎重翻，和原来那份没有来源关系：另做一个学习版，难度照用户上次选的
    let other = state.db.create_translation_version(&document_id, None, "retranslate").unwrap();
    translated(&state, &document_id, &other, "job-again", "2026-11-05T00:00:00Z", &[1]);
    let created = step(&state).expect("a study version");
    assert_ne!(created.version_id, made["version_id"].as_str().unwrap());
    let options = state.db.get_job(&created.job_ids[0]).unwrap().study_options().unwrap().clone();
    assert_eq!((options.level.as_str(), options.general, options.terms), ("ielts", true, false));
}

#[tokio::test]
async fn an_automatic_study_version_is_only_made_when_wanted() {
    let mut state = state_with_real_pipeline("study-auto-wanted");
    hold_job_drivers(&mut state);
    let document_id = seed_document(&state, &["SRC 1"]);
    let old = state.db.create_translation_version(&document_id, None, "translate").unwrap();
    translated(&state, &document_id, &old, "job-book", "2026-11-01T00:00:00Z", &[1]);
    // 很久以前做完的不补
    finished_at(&state, "job-book", 8 * 24 * 3600);
    assert!(step(&state).is_none());

    // 用户选着旧的那份在读：新的先不做，换过去了再做
    let new = state.db.create_translation_version(&document_id, None, "retranslate").unwrap();
    translated(&state, &document_id, &new, "job-new", "2026-11-05T00:00:00Z", &[1]);
    state.db.set_document_current_translation_version(&document_id, Some(&old)).unwrap();
    assert!(step(&state).is_none());
    state.db.set_document_current_translation_version(&document_id, Some(&new)).unwrap();
    let created = step(&state).expect("made once the user reads it");
    finish(&state, &created.job_ids[0]);

    // 用户把学习版隐藏了：以后重排、重翻都不再做
    state.db.set_translation_version_hidden(&created.version_id, true).unwrap();
    finished_at(&state, "job-new", -5);
    assert!(step(&state).is_none());
    state.db.set_translation_version_hidden(&created.version_id, false).unwrap();
    assert!(step(&state).is_some());

    // 有别的任务在排队（刚建的这个就是）：不抢
    finished_at(&state, "job-new", -10);
    assert!(step(&state).is_none());
}

#[tokio::test]
async fn the_user_can_turn_the_automatic_study_version_off_and_on() {
    let mut state = state_with_real_pipeline("study-auto-switch");
    hold_job_drivers(&mut state);
    let contract = contract("library-documents.v1.schema.json");
    assert_request_fields_match::<PatchStudySettingsInput>(&contract, "PatchStudySettingsInput");
    let document_id = seed_document(&state, &["SRC 1"]);
    let version = state.db.create_translation_version(&document_id, None, "translate").unwrap();
    translated(&state, &document_id, &version, "job-book", "2026-11-01T00:00:00Z", &[1]);
    let app = build_app(state.clone());
    let uri = "/api/v1/study-settings";

    let fresh = ok(&app, "GET", uri, Value::Null).await;
    assert_eq!(fresh, json!({"auto_generate": true, "updated_at": null}));
    for wrong in [json!({"auto_generate": "no"}), json!({"auto": false})] {
        assert_eq!(call(&app, "PATCH", uri, wrong).await.0, StatusCode::BAD_REQUEST);
    }

    // 关掉：马上不做了；手动生成照旧能用
    let off = ok(&app, "PATCH", uri, json!({"auto_generate": false})).await;
    assert_exact_object_keys(&off, &contract, "StudySettingsRecord", "settings");
    assert_eq!((&off["auto_generate"], off["updated_at"].is_string()), (&json!(false), true));
    assert_eq!(ok(&app, "PATCH", uri, json!({})).await, off);
    assert!(step(&state).is_none());
    let made = ok(&app, "POST", &format!("/api/v1/documents/{document_id}/study-version"), json!({})).await;
    finish(&state, made["job_ids"][0].as_str().unwrap());

    // 关着时做完的，再打开也不补；打开以后做完的才做
    finished_at(&state, "job-book", 30);
    ok(&app, "PATCH", uri, json!({"auto_generate": true})).await;
    assert_eq!(ok(&app, "GET", uri, Value::Null).await["auto_generate"], true);
    assert!(step(&state).is_none());
    finished_at(&state, "job-book", -5);
    assert!(step(&state).is_some());
}
