//! 订阅契约 `subscription.v1` 的生产者锁（2026-12-04）。
//!
//! 打真实接口（测试里没设中转地址：`available: false`），对着 backend-root/contracts 里的定义核对类型和键集合；
//! 带档位和错误的那种返回用类型本身写出来核对（真的激活、查额度在 retainpdf-providers 的 subscription 测试里，对真的中转服务）。

use axum::http::StatusCode;
use serde_json::json;

use super::credentials_contract::{assert_exact, ok_data};
use super::job_view_contract::contract;
use super::jobs_common::test_state;
use super::library_documents_contract::assert_request_fields_match;
use super::library_paging::send;
use crate::services::providers::{ActivateSubscriptionInput, RelayAccount, SubscriptionProblem, SubscriptionView};

const CONTRACT: &str = "subscription.v1.schema.json";

#[tokio::test]
async fn subscription_views_match_published_schema() {
    let state = test_state("subscription-contract");
    let contract = contract(CONTRACT);

    let status = ok_data(&state, "GET", "/api/v1/subscription", None).await;
    assert_exact(&status, &contract, "SubscriptionView", "get(unavailable)");
    assert_eq!((status["available"].as_bool(), status["activated"].as_bool()), (Some(false), Some(false)));

    // 没配中转：激活 503 subscription_unavailable
    let (code, payload) = send(&state, "POST", "/api/v1/subscription/activate", Some(json!({"invite_code": "inv_x"}))).await;
    assert_eq!(code, StatusCode::SERVICE_UNAVAILABLE, "{payload}");
    assert_eq!(payload["error"]["details"]["reason"], "subscription_unavailable");
    // 多一个键 400
    let (code, _) = send(&state, "POST", "/api/v1/subscription/activate", Some(json!({"invite_code": "inv_x", "plan": "pro"}))).await;
    assert_eq!(code, StatusCode::BAD_REQUEST);

    let deleted = ok_data(&state, "DELETE", "/api/v1/subscription", None).await;
    assert_exact(&deleted, &contract, "SubscriptionView", "delete");

    // 激活过、查到额度和查不到额度的两种返回
    let full = SubscriptionView {
        available: true,
        activated: true,
        device_name: "mac".into(),
        activated_at: Some("2026-12-04T00:00:00Z".into()),
        account: Some(RelayAccount { plan: "basic".into(), period_ends_at: Some("2027-01-03T00:00:00Z".into()), credits_total: 400, credits_left: 390 }),
        error: None,
    };
    let value = serde_json::to_value(&full).unwrap();
    assert_exact(&value, &contract, "SubscriptionView", "view(account)");
    assert_exact(&value["account"], &contract, "SubscriptionAccount", "view.account");
    let failed = SubscriptionView {
        account: None,
        error: Some(SubscriptionProblem { code: "device_revoked".into(), message: "activate again".into() }),
        ..full
    };
    let value = serde_json::to_value(&failed).unwrap();
    assert_exact(&value, &contract, "SubscriptionView", "view(error)");
    assert_exact(&value["error"], &contract, "SubscriptionProblem", "view.error");
}

#[test]
fn the_activation_body_accepts_exactly_the_contract_fields() {
    assert_request_fields_match::<ActivateSubscriptionInput>(&contract(CONTRACT), "ActivateSubscriptionInput");
}
