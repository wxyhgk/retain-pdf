//! 订阅管理页：没配密码就没有；没登录什么都做不了；连错会锁；开户到停用整套走一遍，都记了一条。

use axum::body::Body;
use axum::http::{Request, StatusCode};
use axum::Router;
use serde_json::{json, Value};
use tower::util::ServiceExt;

use retainpdf_relay::secrets::hash_token;
use retainpdf_relay::store::Store;
use retainpdf_relay::{app, AppState};

const PASSWORD: &str = "a-long-test-password";

struct Page {
    dir: std::path::PathBuf,
    store: Store,
    router: Router,
}

impl Drop for Page {
    fn drop(&mut self) {
        _ = std::fs::remove_dir_all(&self.dir);
    }
}

fn page(name: &str, password_hash: &str) -> Page {
    let dir = std::env::temp_dir().join(format!("relay-admin-{name}-{}", std::process::id()));
    _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    let store = Store::open(&dir.join("relay.sqlite")).unwrap();
    let state = AppState::new(store.clone(), "https://relay.example.com".into()).unwrap().with_admin(password_hash);
    Page { dir, store, router: app(state) }
}

impl Page {
    /// 回 (状态, 返回, 新的 cookie)。
    async fn call(&self, method: &str, path: &str, cookie: &str, from: &str, body: Option<Value>) -> (StatusCode, Value, String) {
        let request = Request::builder().method(method).uri(path).header("cookie", cookie).header("x-real-ip", from);
        let request = match body {
            Some(body) => request.header("content-type", "application/json").body(Body::from(body.to_string())),
            None => request.body(Body::empty()),
        };
        let response = self.router.clone().oneshot(request.unwrap()).await.unwrap();
        assert_eq!(response.headers()["cache-control"], "no-store", "{path}");
        let cookie = response.headers().get("set-cookie").map(|value| value.to_str().unwrap().to_owned()).unwrap_or_default();
        let status = response.status();
        let bytes = axum::body::to_bytes(response.into_body(), usize::MAX).await.unwrap();
        (status, serde_json::from_slice(&bytes).unwrap_or(Value::Null), cookie)
    }

    async fn login(&self, password: &str, from: &str) -> (StatusCode, String) {
        let (status, _, cookie) = self.call("POST", "/admin/api/login", "", from, Some(json!({ "password": password }))).await;
        (status, cookie)
    }
}

#[tokio::test]
async fn without_a_password_there_is_no_page() {
    for hash in ["", "not-a-hash"] {
        let page = page("off", hash);
        for path in ["/admin", "/admin/app.js", "/admin/api/accounts"] {
            assert_eq!(page.call("GET", path, "", "1.1.1.1", None).await.0, StatusCode::NOT_FOUND, "{path}");
        }
        assert_eq!(page.login("", "1.1.1.1").await.0, StatusCode::NOT_FOUND);
    }
}

#[tokio::test]
async fn nothing_works_before_login_and_wrong_passwords_lock_the_address() {
    let page = page("login", &hash_token(PASSWORD));
    assert_eq!(page.call("GET", "/admin", "", "1.1.1.1", None).await.0, StatusCode::OK);
    // 脚本坏了的时候浏览器会自己提交表单：不能是 GET，密码会进网址和日志
    assert!(include_str!("../src/admin/index.html").contains(r#"<form id="login-form" method="post">"#));
    let account = page.store.create_account("basic", 1, "", chrono::Utc::now()).unwrap().0;
    for (method, path) in [
        ("GET", "accounts".to_owned()), ("POST", "accounts".into()), ("POST", format!("accounts/{account}/renew")),
        ("POST", format!("accounts/{account}/grant")), ("POST", format!("accounts/{account}/unbind")),
        ("POST", format!("accounts/{account}/status")), ("POST", format!("accounts/{account}/note")), ("GET", format!("accounts/{account}/usage")), ("POST", "logout".into()), ("GET", "tiers".into()), ("GET", "orders".into()), ("GET", "days".into()), ("GET", "log".into()), ("GET", "costs".into()), ("POST", "prices".into()), ("POST", "tiers/classic".into()), ("POST", "tiers/classic/first".into()),
        ("POST", "tiers/classic/remove".into()), ("POST", "keys/anthropic".into()), ("POST", "keyless".into()),
    ] {
        for cookie in ["", "relay_admin=", "relay_admin=adm_guess"] {
            let (status, ..) = page.call(method, &format!("/admin/api/{path}"), cookie, "1.1.1.1", Some(json!({ "active": false }))).await;
            assert_eq!(status, StatusCode::UNAUTHORIZED, "{method} {path} {cookie}");
        }
    }
    for _ in 0..5 {
        assert_eq!(page.login("wrong", "6.6.6.6").await.0, StatusCode::UNAUTHORIZED);
    }
    assert_eq!(page.login(PASSWORD, "6.6.6.6").await.0, StatusCode::TOO_MANY_REQUESTS, "锁了以后对的密码也不行");
    let (status, cookie) = page.login(PASSWORD, "1.1.1.1").await;
    assert_eq!(status, StatusCode::OK, "别的地址不受影响");
    assert!(["HttpOnly", "Secure", "SameSite=Strict", "Path=/admin"].iter().all(|part| cookie.contains(part)), "{cookie}");
    assert_eq!(page.call("GET", "/admin/api/accounts", &cookie, "1.1.1.1", None).await.0, StatusCode::OK);
    page.call("POST", "/admin/api/logout", &cookie, "1.1.1.1", None).await;
    assert_eq!(page.call("GET", "/admin/api/accounts", &cookie, "1.1.1.1", None).await.0, StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn an_account_can_be_run_from_the_page() {
    let page = page("run", &hash_token(PASSWORD));
    let cookie = page.login(PASSWORD, "1.1.1.1").await.1;
    let post = |path: String, body: Value| {
        let (page, cookie) = (&page, &cookie);
        async move { page.call("POST", &format!("/admin/api/{path}"), cookie, "1.1.1.1", Some(body)).await }
    };
    let row = || async { page.call("GET", "/admin/api/accounts", &cookie, "1.1.1.1", None).await.1["accounts"][0].clone() };

    let (status, made, _) = post("accounts".into(), json!({ "plan": "basic", "note": " 张三\n<b> " })).await;
    assert_eq!((status, made["credits"].as_i64()), (StatusCode::OK, Some(400)));
    let (account, invite) = (made["account_id"].as_str().unwrap(), made["invite_code"].as_str().unwrap());
    let first = row().await;
    assert_eq!((first["note"].as_str(), first["credits_left"].as_i64(), first["device_name"].is_null()), (Some("张三<b>"), Some(400), true));
    assert!(!first.to_string().contains(invite), "邀请码只给一次");

    let activated = json!({ "invite_code": invite, "device_name": "办公室" });
    let activate = Request::post("/v1/devices/activate").header("content-type", "application/json").body(Body::from(activated.to_string()));
    assert_eq!(page.router.clone().oneshot(activate.unwrap()).await.unwrap().status(), StatusCode::OK);
    assert_eq!(row().await["device_name"], "办公室");
    assert_eq!(post(format!("accounts/{account}/note"), json!({ "note": " 李四 " })).await.0, StatusCode::OK);
    assert_eq!(row().await["note"], "李四");

    assert_eq!(post(format!("accounts/{account}/grant"), json!({ "credits": 50 })).await.0, StatusCode::OK);
    assert_eq!(post(format!("accounts/{account}/renew"), json!({ "plan": "standard" })).await.0, StatusCode::OK);
    assert_eq!(post(format!("accounts/{account}/unbind"), json!({})).await.0, StatusCode::OK);
    assert_eq!(post(format!("accounts/{account}/status"), json!({ "active": false })).await.0, StatusCode::OK);
    let last = row().await;
    assert_eq!((last["credits_left"].as_i64(), last["credits_total"].as_i64()), (Some(450), Some(450)), "续的那期还没开始");
    assert!(last["paid_until"].as_str() > last["period_ends_at"].as_str());
    assert_eq!((last["plan"].as_str(), last["status"].as_str(), last["device_name"].is_null()), (Some("standard"), Some("disabled"), true));

    for (path, body, wanted) in [
        ("accounts".to_owned(), json!({ "plan": "free" }), StatusCode::BAD_REQUEST),
        (format!("accounts/{account}/grant"), json!({ "credits": 0 }), StatusCode::BAD_REQUEST),
        (format!("accounts/{account}/grant"), json!({ "credits": 5001 }), StatusCode::BAD_REQUEST),
        ("accounts/acct_none/renew".into(), json!({ "plan": "basic" }), StatusCode::NOT_FOUND),
        ("accounts/acct_none/grant".into(), json!({ "credits": 5 }), StatusCode::NOT_FOUND),
        ("accounts/acct_none/note".into(), json!({ "note": "x" }), StatusCode::NOT_FOUND),
        ("accounts/acct_none/status".into(), json!({ "active": true }), StatusCode::NOT_FOUND),
    ] {
        assert_eq!(post(path.clone(), body).await.0, wanted, "{path}");
    }
    let log = rusqlite::Connection::open(page.dir.join("relay.sqlite")).unwrap();
    let actions: String = log.query_row("SELECT group_concat(action, ' ') FROM admin_log", [], |row| row.get(0)).unwrap();
    assert_eq!(actions, "login create note grant renew unbind disabled");
}
