//! 和真的中转服务（`retainpdf-relay`，起在本机回环端口）走一遍：激活、查额度、换码要先解绑、令牌只在本机文件里、
//! 后台解绑以后报 `device_revoked`、连不上报 `relay_unreachable`；设备密钥先落盘再发请求、失败重试和本机解绑后都用同一把
//! （2026-12-24）。不调任何真模型。

use std::path::PathBuf;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Arc, Mutex};

use axum::body::Body;
use axum::extract::Request;
use axum::http::StatusCode;
use axum::middleware::{from_fn, Next};
use axum::response::{IntoResponse, Response};
use axum::routing::post;
use axum::{Json, Router};
use chrono::Utc;
use retainpdf_data::db::Db;
use retainpdf_relay::store::{Route, Store};
use serde_json::{json, Value};
use retainpdf_relay::{app, AppState};

use super::*;

struct Root(PathBuf);

impl Drop for Root {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}

fn temp_root(name: &str) -> Root {
    let dir = std::env::temp_dir().join(format!("retainpdf-subscription-{name}-{}-{}", std::process::id(), fastrand::u64(..)));
    std::fs::create_dir_all(&dir).unwrap();
    Root(dir)
}

/// 起一个真的中转服务，回 (地址, 库, 一个 basic 档邀请码, 账号)。
async fn relay(root: &Path) -> (String, Store, String, String) {
    relay_with(root, |router| router).await
}

/// 同 [`relay`]，外面再包一层（模拟回复丢了之类）。
async fn relay_with(root: &Path, wrap: impl FnOnce(Router) -> Router) -> (String, Store, String, String) {
    let store = Store::open(&root.join("relay.sqlite")).unwrap();
    let (account, invite) = store.create_account("basic", 1, "test", Utc::now()).unwrap();
    let url = serve(wrap(app(AppState::new(store.clone(), "http://relay.test".into()).unwrap()))).await;
    (url, store, invite, account)
}

/// 在本机回环端口上起一个服务，回地址。
async fn serve(router: Router) -> String {
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let url = format!("http://{}", listener.local_addr().unwrap());
    tokio::spawn(async move { axum::serve(listener, router).await.unwrap() });
    url
}

fn activation(invite: &str) -> ActivateSubscriptionInput {
    ActivateSubscriptionInput { invite_code: invite.into(), device_name: "mac".into() }
}

fn key_file(root: &Root) -> PathBuf {
    root.0.join("secrets/subscription-device-key.json")
}

fn read_json(path: &Path) -> Value {
    serde_json::from_str(&std::fs::read_to_string(path).unwrap()).unwrap()
}

/// 本机存的设备密钥。
fn stored_key(root: &Root) -> String {
    read_json(&key_file(root))["device_key"].as_str().unwrap().to_string()
}

/// 本机存的设备令牌。
fn stored_token(root: &Root) -> String {
    read_json(&root.0.join("secrets/subscription.json"))["device_token"].as_str().unwrap().to_string()
}

#[cfg(unix)]
fn mode(path: &Path) -> u32 {
    use std::os::unix::fs::PermissionsExt;
    std::fs::metadata(path).unwrap().permissions().mode() & 0o777
}

/// 错误的 (HTTP 状态, details.reason)。
fn status_and_reason(error: &AppError) -> (u16, Option<&'static str>) {
    match error {
        AppError::Reasoned { status, reason, .. } => (status.as_u16(), Some(*reason)),
        _ => (0, None),
    }
}

#[test]
fn relay_url_must_be_http() {
    assert_eq!(normalize_relay_url(" https://relay.example.com:8443/ ").as_deref(), Some("https://relay.example.com:8443"));
    assert_eq!(normalize_relay_url("http://127.0.0.1:8790").as_deref(), Some("http://127.0.0.1:8790"));
    assert_eq!(normalize_relay_url(""), None);
    assert_eq!(normalize_relay_url("relay.example.com"), None);
}

#[tokio::test]
async fn without_a_relay_url_the_subscription_is_unavailable() {
    let root = temp_root("off");
    let status = subscription_status(&root.0, None).await.unwrap();
    assert_eq!((status.available, status.activated, status.account), (false, false, None));
    let input = ActivateSubscriptionInput { invite_code: "inv_x".into(), device_name: String::new() };
    let error = activate_subscription(&root.0, None, input).await.unwrap_err();
    assert_eq!(status_and_reason(&error), (503, Some("subscription_unavailable")));
}

#[tokio::test]
async fn activate_check_credits_and_deactivate() {
    let root = temp_root("flow");
    let (url, store, invite, account) = relay(&root.0).await;
    let relay_url = Some(url.as_str());

    // 没激活：能用、没激活、不查额度
    let status = subscription_status(&root.0, relay_url).await.unwrap();
    assert_eq!((status.available, status.activated, status.account.is_none()), (true, false, true));

    // 错的邀请码：400 invalid_invite，本机不算激活
    let wrong = ActivateSubscriptionInput { invite_code: "inv_wrong".into(), device_name: "mac".into() };
    let error = activate_subscription(&root.0, relay_url, wrong).await.unwrap_err();
    assert_eq!(status_and_reason(&error), (400, Some("invalid_invite")));
    assert!(!root.0.join("secrets/subscription.json").exists());

    // 激活：回档位和额度；令牌存在本机 600 的文件里，不在返回里
    let input = ActivateSubscriptionInput { invite_code: format!(" {invite} "), device_name: "张三的 Mac".into() };
    let view = activate_subscription(&root.0, relay_url, input).await.unwrap();
    assert_eq!((view.activated, view.device_name.as_str()), (true, "张三的 Mac"));
    let account_view = view.account.clone().unwrap();
    assert_eq!((account_view.plan.as_str(), account_view.credits_total, account_view.credits_left), ("basic", 400, 400));
    let file = root.0.join("secrets/subscription.json");
    let stored = std::fs::read_to_string(&file).unwrap();
    let token = serde_json::from_str::<serde_json::Value>(&stored).unwrap()["device_token"].as_str().unwrap().to_string();
    assert!(!token.is_empty() && !serde_json::to_string(&view).unwrap().contains(&token));
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        assert_eq!(std::fs::metadata(&file).unwrap().permissions().mode() & 0o777, 0o600);
    }

    // 再激活（换码）要先解绑
    let again = ActivateSubscriptionInput { invite_code: invite.clone(), device_name: String::new() };
    let error = activate_subscription(&root.0, relay_url, again).await.unwrap_err();
    assert_eq!(status_and_reason(&error), (409, Some("subscription_already_activated")));

    // 查状态：额度照中转的
    assert_eq!(subscription_status(&root.0, relay_url).await.unwrap().account, Some(account_view));

    // 后台解绑了这台设备：状态照回本机的，错误是 device_revoked
    store.unbind_devices(&account, Utc::now()).unwrap();
    let status = subscription_status(&root.0, relay_url).await.unwrap();
    assert_eq!((status.activated, status.account.is_none()), (true, true));
    assert_eq!(status.error.unwrap().code, "device_revoked");

    // 本机解绑：文件删掉
    let view = deactivate_subscription(&root.0, relay_url).unwrap();
    assert_eq!((view.available, view.activated), (true, false));
    assert!(!file.exists());
    // 再解绑一次也没事
    deactivate_subscription(&root.0, relay_url).unwrap();
}

#[tokio::test]
async fn an_unreachable_relay_is_reported_not_fatal() {
    let root = temp_root("down");
    let (url, _store, invite, _) = relay(&root.0).await;
    let input = ActivateSubscriptionInput { invite_code: invite, device_name: "mac".into() };
    activate_subscription(&root.0, Some(&url), input).await.unwrap();
    // 激活过以后中转换到一个没人听的地址：本机文件里记的是激活时的地址，所以改文件模拟中转下线
    let file = root.0.join("secrets/subscription.json");
    let mut stored: serde_json::Value = serde_json::from_str(&std::fs::read_to_string(&file).unwrap()).unwrap();
    stored["relay_url"] = "http://127.0.0.1:9".into();
    std::fs::write(&file, stored.to_string()).unwrap();
    let status = subscription_status(&root.0, Some(&url)).await.unwrap();
    assert_eq!((status.activated, status.error.unwrap().code.as_str()), (true, "relay_unreachable"));
}

#[tokio::test]
async fn the_device_key_is_on_disk_before_the_request_and_reused_after_a_failure() {
    let root = temp_root("key-first");
    // 假中转：记下收到请求那一刻请求里的密钥和盘上的密钥，一律回 500
    let seen: Arc<Mutex<Vec<(Value, Value)>>> = Arc::default();
    let (log, file) = (seen.clone(), key_file(&root));
    let failing = post(move |Json(body): Json<Value>| async move {
        let on_disk = std::fs::read_to_string(&file).ok().and_then(|text| serde_json::from_str::<Value>(&text).ok());
        log.lock().unwrap().push((body["device_key"].clone(), on_disk.map(|value| value["device_key"].clone()).unwrap_or_default()));
        (StatusCode::INTERNAL_SERVER_ERROR, Json(json!({"error": {"code": "boom", "message": "boom"}})))
    });
    let url = serve(Router::new().route("/v1/devices/activate", failing)).await;
    for _ in 0..2 {
        let error = activate_subscription(&root.0, Some(&url), activation("inv_x")).await.unwrap_err();
        assert_eq!(status_and_reason(&error), (502, Some("relay_error")));
    }
    let seen = seen.lock().unwrap();
    let key = seen[0].0.as_str().expect("the request carries the device key");
    // 32 字节随机数的十六进制
    let random = key.strip_prefix("dkey_").unwrap();
    assert!(random.len() == 64 && random.bytes().all(|byte| byte.is_ascii_hexdigit()), "{} chars", random.len());
    for (sent, on_disk) in seen.iter() {
        assert!(sent == key && on_disk == key, "收到请求时盘上已经是同一把");
    }
    assert!(!root.0.join("secrets/subscription.json").exists());
}

#[tokio::test]
async fn a_lost_activation_reply_can_simply_be_retried() {
    let root = temp_root("lost-reply");
    // 真中转照常激活，但第一次的回复正文断在半路
    let calls = Arc::new(AtomicUsize::new(0));
    let counter = calls.clone();
    let (url, store, invite, _) = relay_with(&root.0, |router| {
        router.layer(from_fn(move |request: Request, next: Next| {
            let counter = counter.clone();
            async move {
                let activating = request.uri().path().ends_with("/activate");
                let reply = next.run(request).await;
                if activating && counter.fetch_add(1, Ordering::SeqCst) == 0 {
                    assert_eq!(reply.status(), StatusCode::OK);
                    let broken = futures_util::stream::iter([Err::<Vec<u8>, _>(std::io::Error::other("connection lost"))]);
                    return Response::new(Body::from_stream(broken));
                }
                reply.into_response()
            }
        }))
    })
    .await;
    let error = activate_subscription(&root.0, Some(&url), activation(&invite)).await.unwrap_err();
    assert_eq!(status_and_reason(&error), (502, Some("relay_unreachable")));
    assert!(!subscription_status(&root.0, Some(&url)).await.unwrap().activated);

    let view = activate_subscription(&root.0, Some(&url), activation(&invite)).await.unwrap();
    assert_eq!((view.activated, view.account.unwrap().credits_left, view.error), (true, 400, None));
    assert_eq!(calls.load(Ordering::SeqCst), 2);
    assert!(store.authenticate_device(&stored_token(&root), Utc::now()).unwrap().is_some());

    // 别的电脑（另一把密钥）拿同一个邀请码照旧激活不了
    let other = temp_root("lost-reply-other");
    let error = activate_subscription(&other.0, Some(&url), activation(&invite)).await.unwrap_err();
    assert_eq!(status_and_reason(&error), (409, Some("invite_already_bound")));
}

#[tokio::test]
async fn deactivating_keeps_the_device_key_so_the_same_machine_can_activate_again() {
    let root = temp_root("again");
    let (url, store, invite, account) = relay(&root.0).await;
    let relay_url = Some(url.as_str());
    let view = activate_subscription(&root.0, relay_url, activation(&invite)).await.unwrap();
    let (key, first) = (stored_key(&root), stored_token(&root));
    assert!(!serde_json::to_string(&view).unwrap().contains(&key));
    #[cfg(unix)]
    {
        assert_eq!(mode(&key_file(&root)), 0o600);
        assert_eq!(mode(&root.0.join("secrets")), 0o700);
    }

    deactivate_subscription(&root.0, relay_url).unwrap();
    assert_eq!(stored_key(&root), key);
    let view = activate_subscription(&root.0, relay_url, activation(&invite)).await.unwrap();
    assert_eq!((view.activated, view.error), (true, None));
    let second = stored_token(&root);
    assert!(stored_key(&root) == key && second != first);
    assert!(store.authenticate_device(&first, Utc::now()).unwrap().is_none(), "旧令牌作废");

    // 后台解绑：先在本机解绑，再激活是新绑定
    store.unbind_devices(&account, Utc::now()).unwrap();
    assert_eq!(subscription_status(&root.0, relay_url).await.unwrap().error.unwrap().code, "device_revoked");
    deactivate_subscription(&root.0, relay_url).unwrap();
    let view = activate_subscription(&root.0, relay_url, activation(&invite)).await.unwrap();
    assert_eq!((view.activated, view.error), (true, None));
    assert!(store.authenticate_device(&second, Utc::now()).unwrap().is_none(), "吊销的令牌不复活");
    // 临时文件不留
    let left: Vec<_> = std::fs::read_dir(root.0.join("secrets")).unwrap().map(|entry| entry.unwrap().file_name()).collect();
    assert_eq!(left.len(), 2, "{left:?}");
}

#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn activating_twice_at_once_leaves_the_live_token_on_disk() {
    let root = temp_root("twice");
    let (url, store, invite, _) = relay(&root.0).await;
    let tasks: Vec<_> = (0..4)
        .map(|_| {
            let (root, url, invite) = (root.0.clone(), url.clone(), invite.clone());
            tokio::spawn(async move { activate_subscription(&root, Some(&url), activation(&invite)).await })
        })
        .collect();
    let mut activated = 0;
    for task in tasks {
        match task.await.unwrap() {
            Ok(_) => activated += 1,
            Err(error) => assert_eq!(status_and_reason(&error), (409, Some("subscription_already_activated"))),
        }
    }
    assert_eq!(activated, 1);
    assert!(store.authenticate_device(&stored_token(&root), Utc::now()).unwrap().is_some());
}

/// 密钥文件不对劲就不发请求，也不悄悄换一把（换了中转就不认这台设备了）。
#[tokio::test]
async fn an_unsafe_or_damaged_key_file_stops_the_activation() {
    let root = temp_root("bad-key");
    let (url, store, invite, _) = relay(&root.0).await;
    activate_subscription(&root.0, Some(&url), activation(&invite)).await.unwrap();
    let token = stored_token(&root);
    deactivate_subscription(&root.0, Some(&url)).unwrap();
    let file = key_file(&root);
    let good = std::fs::read_to_string(&file).unwrap();
    let key = stored_key(&root);

    let damaged = good.replace(&key, &key[..20]);
    for text in ["{", damaged.as_str()] {
        std::fs::write(&file, text).unwrap();
        let error = activate_subscription(&root.0, Some(&url), activation(&invite)).await.unwrap_err();
        assert!(matches!(error, AppError::Internal(_)) && !format!("{error:?}").contains(&key[..20]), "{error:?}");
        assert_eq!(std::fs::read_to_string(&file).unwrap(), text);
    }
    std::fs::write(&file, &good).unwrap();
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        std::fs::set_permissions(&file, std::fs::Permissions::from_mode(0o644)).unwrap();
        activate_subscription(&root.0, Some(&url), activation(&invite)).await.unwrap_err();
        std::fs::set_permissions(&file, std::fs::Permissions::from_mode(0o600)).unwrap();
        // 符号链接也不跟
        let real = root.0.join("elsewhere.json");
        std::fs::rename(&file, &real).unwrap();
        std::os::unix::fs::symlink(&real, &file).unwrap();
        activate_subscription(&root.0, Some(&url), activation(&invite)).await.unwrap_err();
        std::fs::remove_file(&file).unwrap();
        std::fs::rename(&real, &file).unwrap();
    }
    assert!(store.authenticate_device(&token, Utc::now()).unwrap().is_some(), "上面几次都没有到中转");
    activate_subscription(&root.0, Some(&url), activation(&invite)).await.unwrap();
}

#[tokio::test]
async fn debug_output_never_shows_the_device_token() {
    let root = temp_root("debug");
    let (url, _store, invite, _) = relay(&root.0).await;
    activate_subscription(&root.0, Some(&url), activation(&invite)).await.unwrap();
    let shown = format!("{:?}", load_device(&root.0).unwrap().unwrap());
    assert!(shown.contains(&url) && !shown.contains(&stored_token(&root)));
}

fn set_routes(store: &Store) {
    for (tier, protocol) in [("classic", "anthropic"), ("ocr", "glm_ocr")] {
        store
            .set_route(&Route {
                tier: tier.into(),
                protocol: protocol.into(),
                base_url: "http://127.0.0.1:9".into(),
                model: "test-model".into(),
                key_env: "RELAY_TEST_UNUSED_KEY".into(),
                per_page_tokens: 30_000,
            })
            .unwrap();
    }
}

/// 开一单 10 页、归一个已经不在的任务（下一遍就按用量结，没用过全退）。
fn open_order_of_a_gone_job(db: &Db, root: &Root) {
    let order = open_subscription_order(db, &root.0, SubscriptionOrderMode::Classic, 10, "job", None).unwrap();
    record_subscription_order(&root.0, &order, "job-gone", 1, SubscriptionSettleRule::Pages).unwrap();
}

/// 结算正在路上时换了令牌（本机解绑又激活）：旧令牌的 401 不能把这单忘掉，下一遍用新令牌结。
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn an_order_survives_the_token_changing_while_it_is_being_settled() {
    let root = temp_root("settle");
    let changing = Arc::new(Mutex::new(None::<(PathBuf, String, String)>));
    let swap = changing.clone();
    let (url, store, invite, account) = relay_with(&root.0, |router| {
        router.layer(from_fn(move |request: Request, next: Next| {
            let swap = swap.clone();
            async move {
                if request.uri().path().ends_with("/cancel") {
                    let change = swap.lock().unwrap().take();
                    if let Some((root, url, invite)) = change {
                        deactivate_subscription(&root, Some(&url)).unwrap();
                        activate_subscription(&root, Some(&url), activation(&invite)).await.unwrap();
                    }
                }
                next.run(request).await
            }
        }))
    })
    .await;
    set_routes(&store);
    activate_subscription(&root.0, Some(&url), activation(&invite)).await.unwrap();
    let db = Db::new(root.0.join("db/jobs.db"), root.0.clone());
    db.init().unwrap();
    open_order_of_a_gone_job(&db, &root);
    let credits_left = || store.me(&account, Utc::now()).unwrap().credits_left;
    assert_eq!(credits_left(), 390);

    *changing.lock().unwrap() = Some((root.0.clone(), url.clone(), invite.clone()));
    assert_eq!(settle_subscription_orders(&db, &root.0).await, 0);
    assert_eq!(credits_left(), 390);
    // 任务不在了：按用量取消，没用过全退
    assert_eq!(settle_subscription_orders(&db, &root.0).await, 1);
    assert_eq!(credits_left(), 400);
}

/// 任务刚跑完、还没结单时中转不认这台设备了（账号停用），或在本机解绑：单留着、凭证先删，重新激活后接着结，不会在中转那边一直
/// 开着占名额；中转不认的令牌不会每 20 秒再问一遍；过了 24 小时中转自己收了，记录才删。
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn an_order_left_open_by_an_unbind_is_closed_after_activating_again() {
    let root = temp_root("unbind");
    let closes = Arc::new(AtomicUsize::new(0));
    let counter = closes.clone();
    let (url, store, invite, account) = relay_with(&root.0, |router| {
        router.layer(from_fn(move |request: Request, next: Next| {
            if request.uri().path().ends_with("/cancel") {
                counter.fetch_add(1, Ordering::SeqCst);
            }
            next.run(request)
        }))
    })
    .await;
    set_routes(&store);
    let db = Db::new(root.0.join("db/jobs.db"), root.0.clone());
    db.init().unwrap();
    let credits_left = || store.me(&account, Utc::now()).unwrap().credits_left;
    let records = || std::fs::read_dir(root.0.join("subscription/orders")).unwrap().map(|entry| entry.unwrap().path()).collect::<Vec<_>>();
    let credentials = || crate::list_credentials(&root.0).unwrap().credentials.len();
    activate_subscription(&root.0, Some(&url), activation(&invite)).await.unwrap();

    for refused_by_relay in [true, false] {
        open_order_of_a_gone_job(&db, &root);
        assert_eq!(credentials(), 2);
        let token = stored_token(&root);
        let asked = closes.load(Ordering::SeqCst);
        if refused_by_relay {
            store.set_account_status(&account, "disabled").unwrap();
        } else {
            deactivate_subscription(&root.0, Some(&url)).unwrap();
        }
        for _ in 0..3 {
            assert_eq!(settle_subscription_orders(&db, &root.0).await, 0);
        }
        assert_eq!((credits_left(), records().len(), credentials()), (390, 1, 0));
        assert_eq!(closes.load(Ordering::SeqCst) - asked, usize::from(refused_by_relay), "不认的令牌只问一次");
        assert!(!std::fs::read_to_string(&records()[0]).unwrap().contains(&token), "记录里没有令牌");

        if refused_by_relay {
            store.set_account_status(&account, "active").unwrap();
            deactivate_subscription(&root.0, Some(&url)).unwrap();
        }
        activate_subscription(&root.0, Some(&url), activation(&invite)).await.unwrap();
        assert_eq!(settle_subscription_orders(&db, &root.0).await, 1);
        assert_eq!((credits_left(), records().len()), (400, 0));
    }

    // 一直没再激活：过了 24 小时不留
    open_order_of_a_gone_job(&db, &root);
    deactivate_subscription(&root.0, Some(&url)).unwrap();
    assert_eq!(settle_subscription_orders(&db, &root.0).await, 0);
    let path = records().remove(0);
    let mut record = read_json(&path);
    record["opened_at"] = json!((Utc::now() - chrono::TimeDelta::hours(25)).to_rfc3339());
    std::fs::write(&path, record.to_string()).unwrap();
    settle_subscription_orders(&db, &root.0).await;
    assert_eq!(records().len(), 0);
}
