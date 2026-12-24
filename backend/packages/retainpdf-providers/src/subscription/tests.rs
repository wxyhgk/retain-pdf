//! 和真的中转服务（`retainpdf-relay`，起在本机回环端口）走一遍：激活、查额度、换码要先解绑、令牌只在本机文件里、
//! 后台解绑以后报 `device_revoked`、连不上报 `relay_unreachable`。不调任何真模型。

use std::path::PathBuf;

use chrono::Utc;
use retainpdf_relay::store::Store;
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
    let store = Store::open(&root.join("relay.sqlite")).unwrap();
    let (account, invite) = store.create_account("basic", 1, "test", Utc::now()).unwrap();
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let url = format!("http://{}", listener.local_addr().unwrap());
    let router = app(AppState::new(store.clone(), url.clone()).unwrap());
    tokio::spawn(async move { axum::serve(listener, router).await.unwrap() });
    (url, store, invite, account)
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

    // 错的邀请码：400 invalid_invite，本机什么都不存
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
