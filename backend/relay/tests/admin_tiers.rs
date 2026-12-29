//! 管理页放多家的 key、给每档排首选和备用：先试再换，试不过就原样不动；key 不回给页面、不进库；换了马上生效；
//! 首选的 key 坏了自动用备用，开着的单不跟着后台改。

use std::sync::Arc;

use axum::body::Body;
use axum::http::{HeaderMap, Request, StatusCode};
use axum::routing::post;
use axum::{Json, Router};
use serde_json::{json, Value};
use tower::util::ServiceExt;

use retainpdf_relay::identity::Identity;
use retainpdf_relay::keys::{Keys, Provider, KEYLESS};
use retainpdf_relay::secrets::hash_token;
use retainpdf_relay::store::{Route, Store};
use retainpdf_relay::{app, AppState};

const PASSWORD: &str = "a-long-test-password";
const GOOD: &str = "good-key-0123456789-tail";
const NEXT: &str = "good-key-9876543210-next";

/// 假服务商：`good-key-…` 才认；模型叫 `no-such-model` 的回 404；报错里故意带上 key 原文。
async fn upstream() -> String {
    // 换凭证：规则叫 fdrl_good 的才给，每次给的不一样
    let count = Arc::new(std::sync::atomic::AtomicUsize::new(1000));
    let token = move |Json(body): Json<Value>| async move {
        if body["federation_rule_id"] != "fdrl_good" || body["assertion"].as_str().unwrap().split('.').count() != 3 {
            return (StatusCode::UNAUTHORIZED, Json(json!({ "error": { "message": "Authentication failed" } })));
        }
        let number = count.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
        (StatusCode::OK, Json(json!({ "access_token": format!("good-key-short-lived-{number}"), "expires_in": 600 })))
    };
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
    let router = Router::new().route("/token", post(token)).route("/a/messages", post(answer)).route("/a2/messages", post(answer)).route("/b/chat/completions", post(answer)).route("/ocr", post(answer));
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
    keys: Keys,
    state: AppState,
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
        keys.set("TIERS_KEY_A2", "good-key-0123456789-spare").unwrap();
        let mut state = AppState::new(store.clone(), "https://relay.example.com".into()).unwrap().with_keys(keys.clone()).with_admin(&hash_token(PASSWORD));
        let mut identity = Identity::open(&dir.join("identity.pem"), "https://relay.example.com").unwrap();
        identity.token_url = format!("{base}/token");
        state = state.with_identity(identity);
        state.providers = Arc::new([
            provider("a", "anthropic", "/a", "TIERS_KEY_A", "m"), provider("b", "openai", "/b", "TIERS_KEY_B", "m"),
            provider("ocr", "glm_ocr", "/ocr", "TIERS_KEY_B", "glm-ocr"),
            provider("a2", "anthropic", "/a2", "TIERS_KEY_A2", "m"),
        ]);
        for (tier, limit) in [("classic", 1000), ("agent", 2000)] {
            let route = Route { tier: tier.into(), protocol: "anthropic".into(), base_url: format!("{base}/a"), model: "m".into(),
                key_env: "TIERS_KEY_A".into(), per_page_tokens: limit };
            store.set_route(&route).unwrap();
        }
        let mut page = Self { dir, store, router: app(state.clone()), cookie: String::new(), keys, state };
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

    /// 回 (状态, 报错)。
    async fn post(&self, path: &str, body: Value) -> (StatusCode, String) {
        let (status, reply, _) = self.send("POST", &format!("/admin/api/{path}"), &[], Some(body)).await;
        (status, reply["error"]["message"].as_str().unwrap_or("").to_owned())
    }

    async fn key(&self, provider: &str, key: &str) -> (StatusCode, String) {
        self.post(&format!("keys/{provider}"), json!({ "key": key, "password": PASSWORD })).await
    }

    async fn change(&self, tier: &str, position: usize, provider: &str, model: &str) -> (StatusCode, String) {
        self.post(&format!("tiers/{tier}"), json!({ "provider": provider, "model": model, "position": position })).await
    }

    /// 激活一台设备，回它的凭证。
    async fn device(&self) -> String {
        let (_, invite) = self.store.create_account("basic", 1, "", chrono::Utc::now()).unwrap();
        let device = self.send("POST", "/v1/devices/activate", &[], Some(json!({ "invite_code": invite }))).await.1;
        format!("Bearer {}", device["device_token"].as_str().unwrap())
    }

    /// 开一单普通翻译，回 (协议, 凭证)。
    async fn order(&self, device: &str) -> (String, String) {
        let order = self.send("POST", "/v1/orders", &[("authorization", device)], Some(json!({ "mode": "classic", "pages": 2 }))).await.1;
        (order["protocol"].as_str().unwrap().to_owned(), order["order_token"].as_str().unwrap().to_owned())
    }

    /// 发一次翻译，回 (状态, 用的哪把 key 的末尾)。
    async fn ask(&self, (protocol, token): &(String, String)) -> (StatusCode, Value) {
        let path = if protocol == "anthropic" { "/relay/anthropic/v1/messages" } else { "/relay/openai/v1/chat/completions" };
        let (status, reply, _) = self.send("POST", path, &[("x-api-key", token)], Some(json!({}))).await;
        (status, reply["answered_with"].clone())
    }

    async fn tiers(&self) -> Value {
        self.send("GET", "/admin/api/tiers", &[], None).await.1
    }
}

fn refused((status, message): (StatusCode, String), part: &str) {
    assert!(status == StatusCode::BAD_REQUEST && message.contains(part), "{status} {message}");
}

const DONE: (StatusCode, String) = (StatusCode::OK, String::new());

#[tokio::test]
async fn a_new_key_is_tried_first_and_used_at_once() {
    let page = Page::new("key").await;
    let order = page.order(&page.device().await).await;
    assert_eq!(page.ask(&order).await.1, "tail");

    let (status, message) = page.key("a", "wrong-key-0123456789").await;
    assert_eq!(status, StatusCode::BAD_REQUEST);
    assert!(message.contains("不认这把 key") && !message.contains("wrong-key"), "{message}");
    refused(page.key("a", "short").await, "不像一把 key");
    assert_eq!(page.ask(&order).await.1, "tail", "试不过就原样不动");

    assert_eq!(page.key("a", &format!(" {NEXT}\n")).await, DONE);
    assert_eq!(page.ask(&order).await.1, "next", "没重启，开着的单接着用新的");
    let shown = page.tiers().await;
    assert_eq!(shown["providers"][0]["key_tail"], "next");
    assert!(!shown.to_string().contains(NEXT));

    let file = page.dir.join("keys.json");
    assert_eq!(Keys::open(&file).unwrap().get("TIERS_KEY_A").as_deref(), Some(NEXT), "重启后还在");
    #[cfg(unix)]
    assert_eq!(std::os::unix::fs::PermissionsExt::mode(&std::fs::metadata(&file).unwrap().permissions()) & 0o777, 0o600);
    for name in ["relay.sqlite", "relay.sqlite-wal"] {
        let bytes = std::fs::read(page.dir.join(name)).unwrap_or_default();
        assert!(!bytes.windows(NEXT.len()).any(|part| part == NEXT.as_bytes()), "{name} 里有 key 原文");
    }

    let wrong = json!({ "key": NEXT, "password": "wrong" });
    for _ in 0..5 {
        refused(page.post("keys/a", wrong.clone()).await, "密码不对");
    }
    assert_eq!(page.key("a", GOOD).await.0, StatusCode::TOO_MANY_REQUESTS, "猜密码一样会锁");
}

#[tokio::test]
async fn each_tier_takes_several_providers_from_the_list() {
    let page = Page::new("list").await;
    refused(page.change("classic", 1, "b", "m").await, "还没有 key");
    assert_eq!(page.key("b", GOOD).await, DONE);
    refused(page.change("classic", 1, "b", "no-such-model").await, "model not found");
    refused(page.change("classic", 1, "ocr", "glm-ocr").await, "没有这家");
    refused(page.change("ocr", 0, "a", "m").await, "没有这家");
    refused(page.change("classic", 1, "https://evil.example", "m").await, "没有这家");
    refused(page.change("classic", 1, "a", "m").await, "已经在里面");
    refused(page.change("classic", 2, "b", "m").await, "重新打开");
    refused(page.change("classic", 1, "b", "").await, "模型名不对");
    assert_eq!(page.change("other", 0, "a", "m").await.0, StatusCode::NOT_FOUND);

    assert_eq!(page.change("classic", 1, "b", "m2").await, DONE);
    assert_eq!(page.change("classic", 2, "a", "m3").await, DONE);
    assert_eq!(page.change("ocr", 0, "ocr", "glm-ocr").await, DONE, "没配过的档也能配");
    let models = || page.store.tier_routes("classic").unwrap().into_iter().map(|route| route.model).collect::<Vec<_>>();
    assert_eq!(models(), ["m", "m2", "m3"]);
    assert_eq!(page.post("tiers/classic/first", json!({ "position": 1 })).await, DONE);
    assert_eq!(models(), ["m2", "m", "m3"]);
    assert_eq!(page.post("tiers/classic/remove", json!({ "position": 2 })).await, DONE);
    refused(page.post("tiers/classic/remove", json!({ "position": 0 })).await, "没有这个备用");
    assert_eq!(models(), ["m2", "m"]);
    let routes = page.store.tier_routes("classic").unwrap();
    assert!(routes.iter().all(|route| route.per_page_tokens == 1000), "每页上限沿用原来的");
    assert_eq!(page.store.tier_routes("agent").unwrap().len(), 1, "别的档不受影响");
}

#[tokio::test]
async fn a_broken_key_hands_over_to_the_backup() {
    let page = Page::new("backup").await;
    let device = page.device().await;
    assert_eq!(page.key("b", NEXT).await, DONE);
    assert_eq!(page.change("classic", 1, "b", "m").await, DONE);
    let running = page.order(&device).await;
    assert_eq!((running.0.as_str(), page.ask(&running).await.1), ("anthropic", json!("tail")));

    // 首选的 key 被作废：撞上的那一次照实报错（备用是另一种协议，接不上），新单马上用备用
    page.keys.set("TIERS_KEY_A", "revoked-key-0123456789").unwrap();
    assert_eq!(page.ask(&running).await.0, StatusCode::UNAUTHORIZED);
    let next = page.order(&device).await;
    assert_eq!((next.0.as_str(), page.ask(&next).await), ("openai", (StatusCode::OK, json!("next"))));
    let shown = page.tiers().await;
    assert_eq!((&shown["providers"][0]["broken"]["reason"], &shown["tiers"][0]["routes"][0]["usable"]), (&json!("对方不认这把 key"), &json!(false)));

    // 同一种协议的备用：同一次请求里就接上，用户没感觉
    assert_eq!(page.change("classic", 2, "a2", "m").await, DONE);
    assert_eq!(page.ask(&running).await, (StatusCode::OK, json!("pare")));

    // 换上好的 key 就回到首选；开着的单照旧用开单时那家
    assert_eq!(page.key("a", GOOD).await, DONE);
    assert_eq!(page.tiers().await["providers"][0]["broken"], Value::Null);
    assert_eq!(page.ask(&next).await.1, "next");
    let last = page.order(&device).await;
    assert_eq!((last.0.as_str(), page.ask(&last).await.1), ("anthropic", json!("tail")));

    // 坏了的过一阵自己再试，好了就接着用
    page.keys.mark("TIERS_KEY_A", Some("余额不足"));
    retainpdf_relay::admin::tiers::recheck(&page.state).await;
    assert_eq!(page.keys.broken("TIERS_KEY_A"), None);
}

/// Anthropic 不放长期 key：换来的短期凭证能用、只换一次、作废了就再换；登记错了不开；停用后回到 key。
#[tokio::test]
async fn anthropic_works_without_a_long_lived_key() {
    let page = Page::new("keyless").await;
    let base = page.store.route("classic").unwrap().unwrap().base_url;
    let route = Route { key_env: KEYLESS.into(), ..page.store.route("classic").unwrap().unwrap() };
    page.store.set_tier_routes("classic", &[route]).unwrap();
    let mut page = page;
    page.state.providers = Arc::new([Provider { id: "anthropic", label: "Anthropic", protocol: "anthropic", base_url: base, key_env: KEYLESS, model: "m" }]);
    page.router = app(page.state.clone());

    let organization = "00000000-0000-0000-0000-000000000000";
    let set = |rule: &str, password: &str| json!({ "federation": { "organization_id": organization, "federation_rule_id": rule }, "password": password });
    refused(page.post("keyless", set("fdrl_good", "wrong")).await, "密码不对");
    refused(page.post("keyless", set("svac_good", PASSWORD)).await, "规则编号不对");
    refused(page.post("keyless", set("fdrl_other", PASSWORD)).await, "没有认这台服务器");
    assert!(!page.keys.has(KEYLESS), "没成的不留下");
    assert_eq!(page.post("keyless", set("fdrl_good", PASSWORD)).await, DONE);
    let shown = page.tiers().await;
    assert_eq!((&shown["providers"][0]["keyless"], &shown["keyless"]["subject"]), (&json!(true), &json!("retainpdf-relay")));
    assert!(!shown.to_string().contains("short-lived") && !shown.to_string().contains("PRIVATE"));
    refused(page.key("anthropic", GOOD).await, "先停用");

    let order = page.order(&page.device().await).await;
    for _ in 0..3 {
        assert_eq!(page.ask(&order).await, (StatusCode::OK, json!("1000")), "没过期就用同一把");
    }
    page.state.identity.as_ref().unwrap().forget("good-key-short-lived-1000").await;
    assert_eq!(page.ask(&order).await.1, "1001");
    assert!(Keys::open(&page.dir.join("keys.json")).unwrap().has(KEYLESS), "重启后还开着");

    assert_eq!(page.post("keyless", json!({ "federation": null, "password": PASSWORD })).await, DONE);
    assert_eq!(page.key("anthropic", GOOD).await, DONE);
    assert_eq!(page.ask(&order).await.1, "tail");
}

/// 「总览」「翻译记录」「操作记录」：失败的请求、没译成的单、正在翻的都看得到；按账号筛、往前翻页。
#[tokio::test]
async fn the_page_shows_what_happened() {
    let page = Page::new("shown").await;
    let get = |path: &str| {
        let (page, path) = (&page, format!("/admin/api/{path}"));
        async move { page.send("GET", &path, &[], None).await.1 }
    };
    let device = page.device().await;
    let open = |mode: &str, pages: i64| json!({ "mode": mode, "pages": pages });
    let first = page.send("POST", "/v1/orders", &[("authorization", &device)], Some(open("classic", 2))).await.1;
    let token = (first["protocol"].as_str().unwrap().to_owned(), first["order_token"].as_str().unwrap().to_owned());
    assert_eq!(page.ask(&token).await.0, StatusCode::OK);
    page.keys.set("TIERS_KEY_A", "wrong-key-0123456789").unwrap();
    assert_eq!(page.ask(&token).await.0, StatusCode::UNAUTHORIZED);
    let settle = format!("/v1/orders/{}/settle", first["order_id"].as_str().unwrap());
    assert_eq!(page.send("POST", &settle, &[("authorization", &device)], Some(json!({ "translated_pages": 0 }))).await.0, StatusCode::OK);
    page.keys.set("TIERS_KEY_A", GOOD).unwrap();
    page.keys.mark("TIERS_KEY_A", None);
    let other = page.device().await;
    page.order(&other).await;

    let orders = get("orders").await;
    let (now, done) = (&orders["orders"][0], &orders["orders"][1]);
    assert_eq!((&now["status"], &now["requests"], &now["model"], &orders["more"]), (&json!("open"), &json!(0), &json!("m"), &json!(false)));
    assert_eq!((&done["status"], &done["translated_pages"], &done["requests"]), (&json!("settled"), &json!(0), &json!(2)));
    assert_eq!((&done["failed_requests"], &done["last_failure"]), (&json!(1), &json!(401)));
    let account = done["account_id"].as_str().unwrap();
    assert_eq!(get(&format!("orders?account={account}")).await["orders"].as_array().unwrap().len(), 1);
    assert_eq!(get(&format!("orders?before={}", now["row"])).await["orders"][0]["row"], done["row"]);

    let days = get("days").await;
    assert_eq!((&days["days"][0]["orders"], &days["days"][0]["unfinished"], &days["days"][0]["accounts"]), (&json!(2), &json!(1), &json!(2)));
    assert_eq!((&days["days"][0]["open"], &days["days"][0]["agent_pages"]), (&json!(1), &json!(0)));
    let open: Vec<_> = get("accounts").await["accounts"].as_array().unwrap().iter().map(|row| row["open_orders"].as_i64().unwrap()).collect();
    assert_eq!(open.iter().sum::<i64>(), 1);
    assert_eq!(get(&format!("accounts/{account}/usage")).await["grants"][0]["credits"], 400);
    assert_eq!(get("log").await["log"][0]["action"], "login");
}

/// 费用当场按单价算好存下；没有单价的说得出来，填了就补上；改单价默认不动以前的。
#[tokio::test]
async fn every_request_is_priced() {
    let page = Page::new("priced").await;
    let get = |path: &str| {
        let (page, path) = (&page, format!("/admin/api/{path}"));
        async move { page.send("GET", &path, &[], None).await.1 }
    };
    let order = page.order(&page.device().await).await;
    page.ask(&order).await;
    let model = get("costs").await["models"][0].clone();
    assert_eq!((&model["model"], &model["cost_micro"], &model["unpriced"]), (&json!("m"), &json!(0), &json!(1)));

    let price = |input: f64, all: bool| json!({ "price": { "model": "m", "input": input, "cache_read": 0, "cache_write": 0, "output": 50, "rate": 2 }, "all": all });
    refused(page.post("prices", price(-1.0, false)).await, "单价不对");
    assert_eq!(page.post("prices", price(10.0, false)).await, DONE);
    assert_eq!(get("costs").await["models"][0]["cost_micro"], 120, "1 × 10 + 1 × 50，乘汇率 2");
    assert_eq!(page.post("prices", price(100.0, false)).await, DONE);
    page.ask(&order).await;
    assert_eq!(get("orders").await["orders"][0]["cost_micro"], 120 + 300, "以前的不动，新的按新价");
    assert_eq!(page.post("prices", price(100.0, true)).await, DONE);
    assert_eq!(get("days").await["days"][0]["cost_micro"], 600);
    let account = &get("accounts").await;
    assert_eq!((&account["accounts"][0]["cost_micro"], &account["credit_micro"]), (&json!(600), &json!(25_000)));
}
