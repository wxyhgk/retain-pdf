//! 邀请码激活能安全重试（2026-12-24）：同一把设备密钥再激活换发令牌、旧令牌作废，不多出设备、不动额度和进行中的单；
//! 密钥不同、不带密钥照旧「已绑定」；后台解绑后重新绑定，吊销的令牌不复活；老库打开时补上新列。

use std::path::{Path, PathBuf};

use axum::body::Body;
use axum::http::{Request, StatusCode};
use axum::Router;
use chrono::Utc;
use rusqlite::Connection;
use serde_json::{json, Value};
use tower::util::ServiceExt;

use retainpdf_relay::store::{Route, Store, Unbound};
use retainpdf_relay::{app, AppState};

const KEY_A: &str = "dkey_test_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const KEY_B: &str = "dkey_test_bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";

struct Relay {
    dir: PathBuf,
    store: Store,
    router: Router,
    account: String,
    invite: String,
}

impl Drop for Relay {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.dir);
    }
}

impl Relay {
    fn new(name: &str) -> Self {
        let dir = temp_dir(name);
        let store = Store::open(&dir.join("relay.sqlite")).unwrap();
        let (account, invite) = store.create_account("basic", 1, "test", Utc::now()).unwrap();
        let router = router(&store);
        Self { dir, store, router, account, invite }
    }

    fn db(&self) -> PathBuf {
        self.dir.join("relay.sqlite")
    }

    /// 激活一次：回 (状态, 返回)。
    async fn activate(&self, device_key: Option<&str>) -> (StatusCode, Value) {
        activate(&self.router, &self.invite, device_key).await
    }

    /// 激活成功，回设备令牌。
    async fn token(&self, device_key: Option<&str>) -> String {
        let (status, body) = self.activate(device_key).await;
        assert_eq!(status, StatusCode::OK, "{body}");
        body["device_token"].as_str().unwrap().to_string()
    }

    async fn me(&self, token: &str) -> (StatusCode, Value) {
        call(&self.router, "GET", "/v1/me", Some(token), None).await
    }

    /// 普通翻译一档：每页上限 3 万 token，平常用量 1 万。
    fn set_classic_route(&self) {
        self.store
            .set_route(&Route {
                tier: "classic".into(),
                protocol: "anthropic".into(),
                base_url: "https://upstream.invalid/v1".into(),
                model: "test-model".into(),
                key_env: "RELAY_TEST_UNSET_KEY".into(),
                per_page_tokens: 30_000,
            })
            .unwrap();
    }

    /// (设备一共几行, 没吊销的几行)。
    fn devices(&self) -> (i64, i64) {
        devices(&self.db())
    }
}

fn temp_dir(name: &str) -> PathBuf {
    let mut bytes = [0u8; 8];
    getrandom::getrandom(&mut bytes).unwrap();
    let suffix: String = bytes.iter().map(|b| format!("{b:02x}")).collect();
    let dir = std::env::temp_dir().join(format!("relay-activation-{name}-{suffix}"));
    std::fs::create_dir_all(&dir).unwrap();
    dir
}

fn router(store: &Store) -> Router {
    app(AppState::new(store.clone(), "https://relay.example.com:8443".into()).unwrap())
}

fn devices(db: &Path) -> (i64, i64) {
    Connection::open(db)
        .unwrap()
        .query_row("SELECT COUNT(*), COALESCE(SUM(revoked_at IS NULL), 0) FROM devices", [], |row| Ok((row.get(0)?, row.get(1)?)))
        .unwrap()
}

async fn call(router: &Router, method: &str, uri: &str, token: Option<&str>, body: Option<Value>) -> (StatusCode, Value) {
    let mut request = Request::builder().method(method).uri(uri).header("content-type", "application/json");
    if let Some(token) = token {
        request = request.header("authorization", format!("Bearer {token}"));
    }
    let body = body.map(|value| Body::from(value.to_string())).unwrap_or_else(Body::empty);
    let response = router.clone().oneshot(request.body(body).unwrap()).await.unwrap();
    let status = response.status();
    let bytes = axum::body::to_bytes(response.into_body(), usize::MAX).await.unwrap();
    let text = String::from_utf8_lossy(&bytes).to_string();
    (status, serde_json::from_str(&text).unwrap_or(Value::String(text)))
}

async fn activate(router: &Router, invite: &str, device_key: Option<&str>) -> (StatusCode, Value) {
    let mut body = json!({"invite_code": invite, "device_name": "mac"});
    if let Some(key) = device_key {
        body["device_key"] = key.into();
    }
    call(router, "POST", "/v1/devices/activate", None, Some(body)).await
}

#[tokio::test]
async fn the_same_device_key_gets_a_new_token_and_the_old_one_stops_working() {
    let relay = Relay::new("retry");
    // 第一次的回复丢了：客户端没拿到 lost，用同一把密钥再来
    let lost = relay.token(Some(KEY_A)).await;
    let token = relay.token(Some(KEY_A)).await;
    assert_ne!(lost, token);
    assert_eq!(relay.me(&lost).await.0, StatusCode::UNAUTHORIZED);
    let (status, me) = relay.me(&token).await;
    assert_eq!((status, me["credits_total"].as_i64(), me["credits_left"].as_i64()), (StatusCode::OK, Some(400), Some(400)));
    assert_eq!(relay.devices(), (1, 1));
}

#[tokio::test]
async fn an_order_opened_before_the_token_changed_still_works_and_settles() {
    let relay = Relay::new("order");
    relay.set_classic_route();
    let old = relay.token(Some(KEY_A)).await;
    let (status, order) = call(&relay.router, "POST", "/v1/orders", Some(&old), Some(json!({"mode": "classic", "pages": 10}))).await;
    assert_eq!(status, StatusCode::OK, "{order}");

    let token = relay.token(Some(KEY_A)).await;
    // 预扣还在，单的凭证还认、单还开着
    assert_eq!(relay.me(&token).await.1["credits_left"], 390);
    let opened = relay.store.order_by_token(order["order_token"].as_str().unwrap()).unwrap().unwrap();
    assert_eq!(opened.status, "open");
    // 旧令牌结不了，新令牌结得了，按页扣
    let settle = format!("/v1/orders/{}/settle", order["order_id"].as_str().unwrap());
    let body = json!({"translated_pages": 10});
    assert_eq!(call(&relay.router, "POST", &settle, Some(&old), Some(body.clone())).await.0, StatusCode::UNAUTHORIZED);
    let (status, settled) = call(&relay.router, "POST", &settle, Some(&token), Some(body)).await;
    assert_eq!((status, settled["credits_charged"].as_i64()), (StatusCode::OK, Some(10)));
    assert_eq!(relay.me(&token).await.1["credits_left"], 390);
}

#[tokio::test]
async fn another_key_or_no_key_is_still_already_bound() {
    let relay = Relay::new("other");
    let token = relay.token(Some(KEY_A)).await;
    // 设备名一样也不认
    for key in [Some(KEY_B), None] {
        let (status, body) = relay.activate(key).await;
        assert_eq!((status, body["error"]["code"].as_str()), (StatusCode::CONFLICT, Some("invite_already_bound")));
    }
    assert_eq!(relay.me(&token).await.0, StatusCode::OK);
    assert_eq!(relay.devices(), (1, 1));
}

#[tokio::test]
async fn clients_without_a_device_key_behave_as_before() {
    let relay = Relay::new("legacy");
    let token = relay.token(None).await;
    // 没留密钥的设备谁都顶不掉：不带密钥、带了新密钥都是已绑定
    for key in [None, Some(KEY_A)] {
        assert_eq!(relay.activate(key).await.0, StatusCode::CONFLICT);
    }
    assert_eq!(relay.me(&token).await.0, StatusCode::OK);
    relay.store.unbind_devices(&relay.account, Utc::now()).unwrap();
    relay.token(None).await;
    assert_eq!(relay.devices(), (2, 1));
}

#[tokio::test]
async fn a_malformed_device_key_is_refused_without_echoing_it() {
    let relay = Relay::new("malformed");
    let too_long = "x".repeat(201);
    let with_space = format!("{KEY_A} x");
    for key in ["", "short-key", with_space.as_str(), too_long.as_str()] {
        let (status, body) = relay.activate(Some(key)).await;
        assert_eq!((status, body["error"]["code"].as_str()), (StatusCode::BAD_REQUEST, Some("invalid_request_error")));
        assert!(key.is_empty() || !body.to_string().contains(key), "{body}");
    }
    assert_eq!(relay.devices(), (0, 0));
}

#[tokio::test]
async fn after_an_admin_unbind_the_same_key_binds_again_but_revoked_tokens_stay_dead() {
    let relay = Relay::new("revoked");
    let revoked = relay.token(Some(KEY_A)).await;
    relay.store.unbind_devices(&relay.account, Utc::now()).unwrap();
    let token = relay.token(Some(KEY_A)).await;
    assert_eq!(relay.me(&revoked).await.0, StatusCode::UNAUTHORIZED);
    assert_eq!(relay.me(&token).await.0, StatusCode::OK);
    // 走的是新绑定：吊销的那行留着
    assert_eq!(relay.devices(), (2, 1));

    // 解绑后别的设备先绑上了：原来那把密钥顶不掉它
    relay.store.unbind_devices(&relay.account, Utc::now()).unwrap();
    let other = relay.token(Some(KEY_B)).await;
    assert_eq!(relay.activate(Some(KEY_A)).await.0, StatusCode::CONFLICT);
    assert_eq!(relay.me(&other).await.0, StatusCode::OK);
    for dead in [&revoked, &token] {
        assert_eq!(relay.me(dead).await.0, StatusCode::UNAUTHORIZED);
    }
}

#[tokio::test]
async fn a_disabled_account_cannot_activate_even_with_its_own_key() {
    let relay = Relay::new("disabled");
    let token = relay.token(Some(KEY_A)).await;
    relay.store.set_account_status(&relay.account, "disabled").unwrap();
    let (status, body) = relay.activate(Some(KEY_A)).await;
    assert_eq!((status, body["error"]["code"].as_str()), (StatusCode::UNAUTHORIZED, Some("invalid_invite")));
    // 被拒的那次没有换掉令牌：账号恢复后原来的还能用
    relay.store.set_account_status(&relay.account, "active").unwrap();
    assert_eq!(relay.me(&token).await.0, StatusCode::OK);
}

#[tokio::test]
async fn one_key_on_two_accounts_keeps_them_apart() {
    let relay = Relay::new("accounts");
    let first = relay.token(Some(KEY_A)).await;
    let (_, invite) = relay.store.create_account("pro", 1, "second", Utc::now()).unwrap();
    let (status, body) = activate(&relay.router, &invite, Some(KEY_A)).await;
    assert_eq!(status, StatusCode::OK, "{body}");
    let second = body["device_token"].as_str().unwrap();
    assert_eq!(relay.me(&first).await.1["credits_total"], 400);
    assert_eq!(relay.me(second).await.1["credits_total"], 2400);
}

/// 同时激活：每个请求各用一条数据库连接（像服务和后台命令各开各的），挤在一起跑。
async fn activate_together(relay: &Relay, keys: Vec<&'static str>) -> Vec<(StatusCode, Value)> {
    let barrier = std::sync::Arc::new(tokio::sync::Barrier::new(keys.len()));
    let tasks: Vec<_> = keys
        .into_iter()
        .map(|key| {
            let (router, invite, barrier) = (router(&Store::open(&relay.db()).unwrap()), relay.invite.clone(), barrier.clone());
            tokio::spawn(async move {
                barrier.wait().await;
                activate(&router, &invite, Some(key)).await
            })
        })
        .collect();
    let mut results = Vec::new();
    for task in tasks {
        results.push(task.await.unwrap());
    }
    results
}

#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn concurrent_activations_leave_one_device_and_one_live_token() {
    let relay = Relay::new("race-same");
    let mut live = 0;
    for (status, body) in activate_together(&relay, vec![KEY_A; 6]).await {
        assert_eq!(status, StatusCode::OK, "{body}");
        live += usize::from(relay.me(body["device_token"].as_str().unwrap()).await.0 == StatusCode::OK);
    }
    assert_eq!((live, relay.devices()), (1, (1, 1)));

    let relay = Relay::new("race-different");
    let results = activate_together(&relay, vec![KEY_A, KEY_B, KEY_A, KEY_B]).await;
    let bound = results.iter().filter(|(status, _)| *status == StatusCode::OK).count();
    let refused = results.iter().filter(|(status, _)| *status == StatusCode::CONFLICT).count();
    assert_eq!((bound, refused), (2, 2), "只有先到的那把密钥能激活");
    assert_eq!(relay.devices(), (1, 1));
}

#[tokio::test]
async fn a_database_from_before_device_keys_is_upgraded_in_place() {
    let dir = temp_dir("upgrade");
    let db = dir.join("relay.sqlite");
    let invite = "inv_old_database_test";
    let hash = retainpdf_relay::secrets::hash_token;
    {
        // 2026-12-24 以前的 accounts、devices
        let conn = Connection::open(&db).unwrap();
        conn.execute_batch(
            "CREATE TABLE accounts (
                 account_id TEXT PRIMARY KEY, invite_hash TEXT NOT NULL UNIQUE, plan TEXT NOT NULL,
                 status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
                 note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL);
             CREATE TABLE devices (
                 device_id TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(account_id),
                 token_hash TEXT NOT NULL UNIQUE, name TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL,
                 last_used_at TEXT, revoked_at TEXT);",
        )
        .unwrap();
        conn.execute(
            "INSERT INTO accounts (account_id, invite_hash, plan, created_at) VALUES ('acct_old', ?1, 'basic', '2026-12-01T00:00:00Z')",
            [hash(invite)],
        )
        .unwrap();
        conn.execute(
            "INSERT INTO devices (device_id, account_id, token_hash, created_at) VALUES ('device_old', 'acct_old', ?1, '2026-12-01T00:00:00Z')",
            [hash("dev_old_token")],
        )
        .unwrap();
    }
    // 服务和后台命令同时打开老库也行；再开一次什么都不做
    let opened: Vec<_> = (0..4).map(|_| std::thread::spawn({ let db = db.clone(); move || Store::open(&db).map(|_| ()) })).collect();
    for thread in opened {
        thread.join().unwrap().unwrap();
    }
    let store = Store::open(&db).unwrap();
    let router = router(&store);
    // 老设备照旧能用，没有密钥所以顶不掉
    assert_eq!(call(&router, "GET", "/v1/me", Some("dev_old_token"), None).await.0, StatusCode::OK);
    assert_eq!(activate(&router, invite, Some(KEY_A)).await.0, StatusCode::CONFLICT);
    // 解绑后带密钥激活，之后就能重试
    store.unbind_devices("acct_old", Utc::now()).unwrap();
    for _ in 0..2 {
        assert_eq!(activate(&router, invite, Some(KEY_A)).await.0, StatusCode::OK);
    }
    assert_eq!(devices(&db), (2, 1));
    drop((router, store));
    let _ = std::fs::remove_dir_all(dir);
}

#[tokio::test]
async fn the_database_keeps_only_the_hash_of_the_device_key() {
    let relay = Relay::new("hashes");
    let first = relay.token(Some(KEY_A)).await;
    let second = relay.token(Some(KEY_A)).await;
    let mut bytes = std::fs::read(relay.db()).unwrap();
    bytes.extend(std::fs::read(relay.dir.join("relay.sqlite-wal")).unwrap_or_default());
    let text = String::from_utf8_lossy(&bytes);
    for secret in [KEY_A, &first, &second] {
        assert!(!text.contains(secret), "stored in clear");
    }
    assert!(text.contains(&retainpdf_relay::secrets::hash_token(KEY_A)));
}

/// 换电脑：后台解绑时，旧电脑没结的单当场按用量结掉，新电脑马上有全部名额和没用掉的页；旧单的凭证不能再用。
#[tokio::test]
async fn an_admin_unbind_closes_open_orders_so_a_new_computer_starts_clean() {
    let relay = Relay::new("unbind-orders");
    relay.set_classic_route();
    let (bystander, invite) = relay.store.create_account("basic", 1, "other", Utc::now()).unwrap();
    let other = activate(&relay.router, &invite, Some(KEY_B)).await.1["device_token"].as_str().unwrap().to_string();
    let open = |token: String, pages: i64| {
        let router = relay.router.clone();
        async move { call(&router, "POST", "/v1/orders", Some(&token), Some(json!({"mode": "classic", "pages": pages}))).await }
    };
    assert_eq!(open(other.clone(), 5).await.0, StatusCode::OK);

    let old = relay.token(Some(KEY_A)).await;
    let mut orders = Vec::new();
    for _ in 0..3 {
        orders.push(open(old.clone(), 10).await.1);
    }
    assert_eq!(open(old.clone(), 10).await.0, StatusCode::TOO_MANY_REQUESTS);
    // 第一单用了 2.5 万 token：折 3 页
    let used = relay.store.order_by_token(orders[0]["order_token"].as_str().unwrap()).unwrap().unwrap();
    let usage = retainpdf_relay::proxy::Usage { input: 25_000, ..Default::default() };
    relay.store.record_usage(&used, "classic", "test-model", 200, &usage, Utc::now()).unwrap();

    assert_eq!(relay.store.unbind_devices(&relay.account, Utc::now()).unwrap(), Unbound { devices: 1, orders: 3 });
    // 再来一次什么都不剩；别人的单没动
    assert_eq!(relay.store.unbind_devices(&relay.account, Utc::now()).unwrap(), Unbound { devices: 0, orders: 0 });
    assert_eq!(relay.store.me(&bystander, Utc::now()).unwrap().credits_left, 395);

    let new = relay.token(Some(KEY_B)).await;
    assert_eq!(relay.me(&new).await.1["credits_left"], 397);
    for _ in 0..3 {
        assert_eq!(open(new.clone(), 10).await.0, StatusCode::OK);
    }
    // 旧单：凭证作废；再结是 409，带上解绑时扣了多少
    let token = orders[0]["order_token"].as_str().unwrap();
    let (status, _) = call(&relay.router, "POST", "/relay/anthropic/v1/messages", Some(token), Some(json!({"messages": []}))).await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);
    for (order, charged) in [(&orders[0], 3), (&orders[1], 0)] {
        let uri = format!("/v1/orders/{}/settle", order["order_id"].as_str().unwrap());
        let (status, body) = call(&relay.router, "POST", &uri, Some(&new), Some(json!({"translated_pages": 10}))).await;
        assert_eq!((status, body["error"]["code"].as_str()), (StatusCode::CONFLICT, Some("order_closed")));
        assert_eq!(body["error"]["credits_charged"], charged, "{body}");
    }
    assert_eq!(relay.me(&new).await.1["credits_left"], 367);
}
