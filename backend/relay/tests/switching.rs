//! 翻到一半换备用：一家限速、出错、连不上、key 坏了，这一次请求当场换另一家，接口不同也换得过去，客户端看不出来。

use std::sync::atomic::{AtomicU16, AtomicUsize, Ordering};
use std::sync::Arc;

use axum::body::Body;
use axum::http::{HeaderMap, Request, StatusCode};
use axum::response::IntoResponse;
use axum::routing::post;
use axum::{Json, Router};
use chrono::Utc;
use serde_json::{json, Value};
use tower::util::ServiceExt;

use retainpdf_relay::keys::Keys;
use retainpdf_relay::store::{Route, Store};
use retainpdf_relay::{app, AppState};

/// 一家假服务商：回什么状态码随时能改，记着被问了几次。
#[derive(Clone)]
struct Fake {
    status: Arc<AtomicU16>,
    asked: Arc<AtomicUsize>,
}

impl Fake {
    fn new() -> Self {
        Self { status: Arc::new(AtomicU16::new(200)), asked: Arc::default() }
    }

    fn set(&self, status: u16) {
        self.status.store(status, Ordering::Relaxed);
    }

    fn asked(&self) -> usize {
        self.asked.swap(0, Ordering::Relaxed)
    }

    fn answer(&self, reply: Value) -> axum::response::Response {
        self.asked.fetch_add(1, Ordering::Relaxed);
        match self.status.load(Ordering::Relaxed) {
            200 => Json(reply).into_response(),
            status => (StatusCode::from_u16(status).unwrap(), [("retry-after", "7")], Json(json!({ "error": { "message": "no" } }))).into_response(),
        }
    }
}

struct Stage {
    dir: std::path::PathBuf,
    store: Store,
    router: Router,
    keys: Keys,
    claude: Fake,
    chat: Fake,
}

impl Drop for Stage {
    fn drop(&mut self) {
        _ = std::fs::remove_dir_all(&self.dir);
    }
}

impl Stage {
    /// 普通翻译首选 Claude、备用智谱；精翻反过来。
    async fn new(name: &str) -> Self {
        let (claude, chat) = (Fake::new(), Fake::new());
        let (a, b) = (claude.clone(), chat.clone());
        let on_claude = move |Json(body): Json<Value>| async move {
            assert!(body["max_tokens"].is_i64() && body.get("stream").is_none(), "{body}");
            a.answer(json!({ "content": [{ "type": "text", "text": "克劳德译的" }], "stop_reason": "end_turn", "usage": { "input_tokens": 10, "output_tokens": 2 } }))
        };
        let on_chat = move |Json(body): Json<Value>| async move {
            assert_eq!(body["model"], "glm");
            let choice = json!({ "message": { "content": "智谱译的" }, "finish_reason": "stop" });
            b.answer(json!({ "choices": [choice], "usage": { "prompt_tokens": 20, "completion_tokens": 3 } }))
        };
        let upstream = Router::new().route("/a/messages", post(on_claude)).route("/b/chat/completions", post(on_chat));
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let base = format!("http://{}", listener.local_addr().unwrap());
        tokio::spawn(async move { axum::serve(listener, upstream).await.unwrap() });

        let dir = std::env::temp_dir().join(format!("relay-switch-{name}-{}", std::process::id()));
        _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        let store = Store::open(&dir.join("relay.sqlite")).unwrap();
        let keys = Keys::open(&dir.join("keys.json")).unwrap();
        for key in ["SWITCH_KEY_A", "SWITCH_KEY_B"] {
            keys.set(key, "some-key-0123456789").unwrap();
        }
        let route = |tier: &str, protocol: &str, path: &str, model: &str, key: &str| Route {
            tier: tier.into(), protocol: protocol.into(), base_url: format!("{base}{path}"), model: model.into(), key_env: key.into(), per_page_tokens: 100_000,
        };
        let both = |tier| [route(tier, "anthropic", "/a", "claude", "SWITCH_KEY_A"), route(tier, "openai", "/b", "glm", "SWITCH_KEY_B")];
        let [first, second] = both("agent");
        store.set_tier_routes("classic", &both("classic")).unwrap();
        store.set_tier_routes("agent", &[second, first]).unwrap();
        let state = AppState::new(store.clone(), "https://relay.example.com".into()).unwrap().with_keys(keys.clone());
        Self { dir, store, router: app(state), keys, claude, chat }
    }

    async fn send(&self, path: &str, token: &str, body: Value) -> (StatusCode, HeaderMap, String) {
        let request = Request::builder().method("POST").uri(path).header("content-type", "application/json");
        let request = request.header("authorization", format!("Bearer {token}")).body(Body::from(body.to_string())).unwrap();
        let response = self.router.clone().oneshot(request).await.unwrap();
        let (status, headers) = (response.status(), response.headers().clone());
        let bytes = axum::body::to_bytes(response.into_body(), usize::MAX).await.unwrap();
        (status, headers, String::from_utf8(bytes.to_vec()).unwrap())
    }

    /// 开一单，回它的令牌。
    async fn order(&self, mode: &str) -> String {
        let (_, invite) = self.store.create_account("basic", 1, "测试", Utc::now()).unwrap();
        let read = |body: String, key: &str| serde_json::from_str::<Value>(&body).unwrap()[key].as_str().unwrap().to_owned();
        let device = read(self.send("/v1/devices/activate", "", json!({ "invite_code": invite })).await.2, "device_token");
        read(self.send("/v1/orders", &device, json!({ "mode": mode, "pages": 5 })).await.2, "order_token")
    }

    async fn ask_claude(&self, token: &str) -> (StatusCode, HeaderMap, Value) {
        let body = json!({ "model": "x", "max_tokens": 100, "messages": [{ "role": "user", "content": "hi" }] });
        let (status, headers, body) = self.send("/relay/anthropic/v1/messages", token, body).await;
        (status, headers, serde_json::from_str(&body).unwrap())
    }
}

#[tokio::test]
async fn a_busy_claude_hands_over_to_a_chat_model_in_the_same_request() {
    let stage = Stage::new("claude").await;
    let order = stage.order("classic").await;
    assert_eq!(stage.ask_claude(&order).await.2["content"][0]["text"], "克劳德译的");
    assert_eq!((stage.claude.asked(), stage.chat.asked()), (1, 0));

    stage.claude.set(429);
    let (status, _, reply) = stage.ask_claude(&order).await;
    assert_eq!((status, &reply["content"][0]["text"], &reply["usage"]["input_tokens"]), (StatusCode::OK, &json!("智谱译的"), &json!(20)));
    assert_eq!((stage.claude.asked(), stage.chat.asked()), (1, 1));

    // 歇着的时候不去碰它；备用也不行了才再试它
    stage.claude.set(200);
    assert_eq!(stage.ask_claude(&order).await.2["content"][0]["text"], "智谱译的");
    assert_eq!((stage.claude.asked(), stage.chat.asked()), (0, 1));
    stage.chat.set(500);
    assert_eq!(stage.ask_claude(&order).await.2["content"][0]["text"], "克劳德译的");

    // 用量记在真正用了的那家名下，失败的那次也记着
    let models = stage.store.model_costs(chrono::DateTime::UNIX_EPOCH).unwrap();
    let requests: std::collections::BTreeMap<_, _> = models.iter().map(|it| (it.model.as_str(), it.requests)).collect();
    assert_eq!(requests, [("claude", 2), ("glm", 2)].into());
}

#[tokio::test]
async fn a_broken_chat_model_hands_over_to_claude_even_when_streaming() {
    let stage = Stage::new("chat").await;
    let order = stage.order("agent").await;
    stage.chat.set(401);
    let body = json!({ "model": "x", "stream": true, "messages": [{ "role": "system", "content": "规则" }, { "role": "user", "content": "hi" }] });
    let (status, headers, text) = stage.send("/relay/openai/v1/chat/completions", &order, body.clone()).await;
    assert_eq!(status, StatusCode::OK);
    assert!(headers["content-type"].to_str().unwrap().starts_with("text/event-stream"));
    assert!(text.contains("克劳德译的") && text.ends_with("data: [DONE]\n\n"), "{text}");
    assert!(stage.keys.broken("SWITCH_KEY_B").is_some());
}

#[tokio::test]
async fn which_error_comes_back_when_nothing_works() {
    let stage = Stage::new("errors").await;
    let order = stage.order("classic").await;
    // 请求本身不对：不换
    stage.claude.set(400);
    assert_eq!(stage.ask_claude(&order).await.0, StatusCode::BAD_REQUEST);
    assert_eq!(stage.chat.asked(), 0);
    // 一家 key 坏了、一家太忙：回太忙的，客户端等一等会再来，不会整本停下
    stage.claude.set(401);
    stage.chat.set(429);
    let (status, headers, _) = stage.ask_claude(&order).await;
    assert_eq!((status, headers["retry-after"].to_str().unwrap()), (StatusCode::TOO_MANY_REQUESTS, "7"));
}
