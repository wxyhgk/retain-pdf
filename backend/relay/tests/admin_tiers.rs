//! 管理页换服务商、模型、key：先试再换，试不过就原样不动；key 不回给页面、不进库；换了马上生效。

use std::sync::Arc;

use axum::body::Body;
use axum::http::{HeaderMap, Request, StatusCode};
use axum::routing::post;
use axum::{Json, Router};
use serde_json::{json, Value};
use tower::util::ServiceExt;

use retainpdf_relay::keys::{Keys, Provider};
use retainpdf_relay::secrets::hash_token;
use retainpdf_relay::store::{Route, Store};
use retainpdf_relay::{app, AppState};

const PASSWORD: &str = "a-long-test-password";
const GOOD: &str = "good-key-0123456789-tail";
const NEXT: &str = "good-key-9876543210-next";

/// 假服务商：`good-key-…` 才认；模型叫 `no-such-model` 的回 404；报错里故意带上 key 原文。
async fn upstream() -> String {
    let answer = |headers: HeaderMap, Json(body): Json<Value>| async move {
        let key = headers.get("x-api-key").or(headers.get("authorization")).unwrap().to_str().unwrap().replace("Bearer ", "");
        if !key.starts_with("good-key-") {
            return (StatusCode::UNAUTHORIZED, Json(json!({ "error": { "code": "1000", "message": format!("bad key {key}") } })));
        }
        match body["model"].as_str() {
            Some("no-such-model") => (StatusCode::NOT_FOUND, Json(json!({ "error": { "message": "model not found" } }))),
            Some("glm-ocr") => (StatusCode::BAD_REQUEST, Json(json!({ "error": { "code": "1214", "message": "bad file" } }))),
            _ => (StatusCode::OK, Json(json!({ "answered_with": key[key.len() - 4..], "usage": { "input_tokens": 1, "output_tokens": 1 } }))),
        }
    };
    let router = Router::new().route("/a/messages", post(answer)).route("/b/chat/completions", post(answer)).route("/ocr", post(answer));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let base = format!("http://{}", listener.local_addr().unwrap());
    tokio::spawn(async move { axum::serve(listener, router).await.unwrap() });
    base
}

struct Page {
    dir: std::path::PathBuf,
    store: Store,
    router: Router,
    cookie: String,
}

impl Drop for Page {
    fn drop(&mut self) {
        _ = std::fs::remove_dir_all(&self.dir);
    }
}

impl Page {
    async fn new(name: &str) -> Self {
        let base = upstream().await;
        let dir = std::env::temp_dir().join(format!("relay-tiers-{name}-{}", std::process::id()));
        _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        let store = Store::open(&dir.join("relay.sqlite")).unwrap();
        let provider = |id, protocol, path: &str, key_env, model| Provider { id, label: id, protocol, base_url: format!("{base}{path}"), key_env, model };
        let keys = Keys::open(&dir.join("keys.json")).unwrap();
        keys.set("TIERS_KEY_A", GOOD).unwrap();
        let mut state = AppState::new(store.clone(), "https://relay.example.com".into()).unwrap().with_keys(keys).with_admin(&hash_token(PASSWORD));
        state.providers = Arc::new([
            provider("a", "anthropic", "/a", "TIERS_KEY_A", "m"), provider("b", "openai", "/b", "TIERS_KEY_B", "m"),
            provider("ocr", "glm_ocr", "/ocr", "TIERS_KEY_B", "glm-ocr"),
        ]);
        for (tier, limit) in [("classic", 1000), ("agent", 2000)] {
            let route = Route { tier: tier.into(), protocol: "anthropic".into(), base_url: format!("{base}/a"), model: "m".into(),
                key_env: "TIERS_KEY_A".into(), per_page_tokens: limit };
            store.set_route(&route).unwrap();
        }
        let mut page = Self { dir, store, router: app(state), cookie: String::new() };
        let login = page.send("POST", "/admin/api/login", &[], Some(json!({ "password": PASSWORD }))).await;
        page.cookie = login.2;
        page
    }

    async fn send(&self, method: &str, path: &str, headers: &[(&str, &str)], body: Option<Value>) -> (StatusCode, Value, String) {
        let mut request = Request::builder().method(method).uri(path).header("cookie", &self.cookie).header("content-type", "application/json");
        for (name, value) in headers {
            request = request.header(*name, *value);
        }
        let response = self.router.clone().oneshot(request.body(Body::from(body.map(|body| body.to_string()).unwrap_or_default())).unwrap()).await.unwrap();
        let cookie = response.headers().get("set-cookie").map(|value| value.to_str().unwrap().to_owned()).unwrap_or_default();
        let status = response.status();
        let bytes = axum::body::to_bytes(response.into_body(), usize::MAX).await.unwrap();
        (status, serde_json::from_slice(&bytes).unwrap_or(Value::Null), cookie)
    }

    async fn change(&self, tier: &str, provider: &str, model: &str, key: &str) -> (StatusCode, String) {
        let body = json!({ "provider": provider, "model": model, "key": key, "password": PASSWORD });
        let (status, reply, _) = self.send("POST", &format!("/admin/api/tiers/{tier}"), &[], Some(body)).await;
        (status, reply["error"]["message"].as_str().unwrap_or("").to_owned())
    }

    async fn tiers(&self) -> Value {
        self.send("GET", "/admin/api/tiers", &[], None).await.1
    }
}

#[tokio::test]
async fn a_new_key_is_tried_first_and_used_at_once() {
    let page = Page::new("key").await;
    let (_, invite) = page.store.create_account("basic", 1, "", chrono::Utc::now()).unwrap();
    let device = page.send("POST", "/v1/devices/activate", &[], Some(json!({ "invite_code": invite }))).await.1;
    let bearer = format!("Bearer {}", device["device_token"].as_str().unwrap());
    let order = page.send("POST", "/v1/orders", &[("authorization", &bearer)], Some(json!({ "mode": "classic", "pages": 2 }))).await.1;
    let token = order["order_token"].as_str().unwrap().to_owned();
    let ask = || async { page.send("POST", "/relay/anthropic/v1/messages", &[("x-api-key", &token)], Some(json!({}))).await.1["answered_with"].clone() };
    assert_eq!(ask().await, "tail");

    let (status, message) = page.change("classic", "a", "m", "wrong-key-0123456789").await;
    assert_eq!(status, StatusCode::BAD_REQUEST);
    assert!(message.contains("不认这把 key") && !message.contains("wrong-key"), "{message}");
    assert_eq!(ask().await, "tail", "试不过就原样不动");

    assert_eq!(page.change("classic", "a", "m", &format!(" {NEXT}\n")).await, (StatusCode::OK, String::new()));
    assert_eq!(ask().await, "next", "没重启，开着的单接着用新的");
    let shown = page.tiers().await;
    assert_eq!((&shown["tiers"][0]["key_tail"], &shown["tiers"][1]["key_tail"], &shown["tiers"][0]["running"]), (&json!("next"), &json!("next"), &json!(1)));
    assert!(!shown.to_string().contains(NEXT));
    assert_eq!(page.store.route("classic").unwrap().unwrap().per_page_tokens, 1000, "每页上限不动");

    let file = page.dir.join("keys.json");
    assert_eq!(Keys::open(&file).unwrap().get("TIERS_KEY_A").as_deref(), Some(NEXT), "重启后还在");
    #[cfg(unix)]
    assert_eq!(std::os::unix::fs::PermissionsExt::mode(&std::fs::metadata(&file).unwrap().permissions()) & 0o777, 0o600);
    for name in ["relay.sqlite", "relay.sqlite-wal"] {
        let bytes = std::fs::read(page.dir.join(name)).unwrap_or_default();
        assert!(!bytes.windows(NEXT.len()).any(|part| part == NEXT.as_bytes()), "{name} 里有 key 原文");
    }
}

#[tokio::test]
async fn the_provider_can_be_switched_only_to_one_on_the_list() {
    let page = Page::new("provider").await;
    let refused = |(status, message): (StatusCode, String), part: &str| assert!(status == StatusCode::BAD_REQUEST && message.contains(part), "{status} {message}");
    refused(page.change("classic", "b", "m", "").await, "还没有 key");
    refused(page.change("classic", "b", "no-such-model", GOOD).await, "model not found");
    refused(page.change("classic", "ocr", "glm-ocr", GOOD).await, "没有这家");
    refused(page.change("ocr", "a", "m", "").await, "没有这家");
    refused(page.change("classic", "https://evil.example", "m", "").await, "没有这家");
    refused(page.change("classic", "a", "m", "short").await, "不像一把 key");
    refused(page.change("classic", "a", "", "").await, "模型名不对");
    assert_eq!(page.change("other", "a", "m", "").await.0, StatusCode::NOT_FOUND);
    assert_eq!(page.tiers().await["providers"][1]["key_tail"], Value::Null, "没换成的不留下 key");

    assert_eq!(page.change("classic", "b", "m2", GOOD).await.0, StatusCode::OK);
    assert_eq!(page.change("ocr", "ocr", "glm-ocr", "").await.0, StatusCode::OK, "同一把 key 不用再填");
    let route = page.store.route("classic").unwrap().unwrap();
    assert_eq!((route.protocol.as_str(), route.model.as_str(), route.per_page_tokens), ("openai", "m2", 1000));
    assert_eq!(page.tiers().await["tiers"][2]["provider"], "ocr");

    let wrong = json!({ "provider": "a", "model": "m", "password": "wrong" });
    for _ in 0..5 {
        assert_eq!(page.send("POST", "/admin/api/tiers/classic", &[], Some(wrong.clone())).await.0, StatusCode::BAD_REQUEST);
    }
    assert_eq!(page.change("classic", "a", "m", "").await.0, StatusCode::TOO_MANY_REQUESTS, "猜密码一样会锁");
}
