//! 手机版（`render.phone`，2026-12-26）建任务前的检查，[`super::submit_job`] 一进来就调。
//!
//! 手机版走渲染任务，但会调模型、花用户自己 key 的钱：
//!
//! - 只有书库的入口能建（[`super::NewJob::phone_layout_of`]）；`POST /jobs`、重试、续跑带着 `render.phone` 一律 400。
//! - **订阅额度第一版不能用**（2026-12-26 用户定）：走订阅的、凭证是订阅那一单的、地址是中转的都回 409
//!   `subscription_not_supported`，不悄悄换成别的 key。发射时 runner 再查一遍。
//! - 同一本书同时只许做一个（409 `phone_layout_running`），落库时在同一个事务里查，见 `Db::save_phone_layout_as_new_run`。
//! - 密钥只收凭据库里的编号，不收明文；没有就 409，不拿开发默认值、别的 key 顶上。

use std::path::Path;

use retainpdf_api_base::error::AppError;
use retainpdf_core::models::request::{CreateJobInput, OcrInput};
use retainpdf_data::credentials::resolve_credential;

pub const SUBSCRIPTION_NOT_SUPPORTED: &str = "subscription_not_supported";
pub const CONNECTION_UNAVAILABLE: &str = "connection_unavailable";
/// 这本书已经有一个手机版在做（排队、在跑）。
pub const PHONE_LAYOUT_RUNNING: &str = "phone_layout_running";

pub(crate) fn subscription_not_supported() -> AppError {
    AppError::conflict_because(
        SUBSCRIPTION_NOT_SUPPORTED,
        "phone layouts cannot use the RetainPDF subscription yet; choose a saved connection with your own API key",
    )
}

pub(crate) fn connection_unavailable(message: &str) -> AppError {
    AppError::conflict_because(CONNECTION_UNAVAILABLE, message)
}

/// `allowed`：书库的入口建的。不是手机版什么都不做。
pub(super) fn check_phone_layout_input(
    input: &mut CreateJobInput,
    data_root: &Path,
    allowed: bool,
    platform_mode: bool,
    relay_url: Option<&str>,
) -> Result<(), AppError> {
    if input.render.phone.is_none() {
        return Ok(());
    }
    if !allowed {
        return Err(AppError::bad_request(
            "render.phone cannot be set here; phone layouts are made from the book, not from a job request",
        ));
    }
    if platform_mode {
        // 渲染任务按 0 页计费，平台出 key 时等于白用。多用户版已停，不为它做计费。
        return Err(AppError::bad_request("phone layouts are not available in multi-user mode"));
    }
    let translation = &mut input.translation;
    let credential_ref = translation.credential_ref.trim();
    let is_order_credential = !credential_ref.is_empty()
        && resolve_credential(data_root, credential_ref, "translation_api_key").is_ok_and(|credential| credential.subscription_order);
    if translation.subscription || is_order_credential || points_at(&translation.base_url, relay_url) {
        return Err(subscription_not_supported());
    }
    if translation.execution_connection.is_some() {
        return Err(connection_unavailable("phone layouts cannot use a Rust model execution_connection"));
    }
    if !translation.api_key.trim().is_empty() {
        return Err(AppError::bad_request("phone layouts only accept translation.credential_ref, not an inline API key"));
    }
    if credential_ref.is_empty() {
        return Err(connection_unavailable("phone layouts need a saved connection; choose one with its credential_ref"));
    }
    // 不用审校、不做 OCR：那两份密钥一概不带。
    translation.reviewer_api_key.clear();
    translation.reviewer_credential_ref.clear();
    translation.reviewer_model.clear();
    translation.reviewer_base_url.clear();
    input.ocr = OcrInput::default();
    Ok(())
}

/// `base_url` 是不是中转的地址（自己填中转地址也不行）。
fn points_at(base_url: &str, relay_url: Option<&str>) -> bool {
    let origin = |url: &str| -> Option<String> {
        let (scheme, rest) = url.trim().split_once("://")?;
        let host = rest.split(['/', '?', '#']).next()?.rsplit('@').next()?;
        (!host.is_empty()).then(|| format!("{scheme}://{host}").to_ascii_lowercase())
    };
    relay_url.and_then(origin).is_some_and(|relay| origin(base_url).as_ref() == Some(&relay))
}

#[cfg(test)]
mod tests {
    use super::*;
    use retainpdf_core::models::domain::WorkflowKind;
    use retainpdf_core::models::request::PhoneInput;

    fn phone_input() -> CreateJobInput {
        let mut input = CreateJobInput { workflow: WorkflowKind::Render, ..Default::default() };
        input.render.phone = Some(PhoneInput { document_pages: vec![3], job_pages: vec![1] });
        input.translation.credential_ref = "cred_mine".to_string();
        input.translation.base_url = "https://api.example.test/v1".to_string();
        input.translation.model = "some-model".to_string();
        input
    }

    fn check(input: &mut CreateJobInput) -> Result<(), AppError> {
        check_phone_layout_input(input, Path::new("/nonexistent"), true, false, Some("https://relay.example.test:8443"))
    }

    fn reason(error: AppError) -> &'static str {
        match error {
            AppError::Reasoned { reason, .. } => reason,
            other => panic!("expected a reason, got {other:?}"),
        }
    }

    #[test]
    fn only_the_book_entry_may_ask_for_a_phone_layout() {
        let mut input = phone_input();
        let refused = check_phone_layout_input(&mut input, Path::new("/nonexistent"), false, false, None);
        assert!(matches!(refused, Err(AppError::BadRequest(_))), "{refused:?}");
        assert!(check_phone_layout_input(&mut input, Path::new("/nonexistent"), true, true, None).is_err(), "多用户模式不做");
        assert!(check(&mut input).is_ok());
        let mut plain = CreateJobInput::default();
        plain.translation.subscription = true;
        assert!(check_phone_layout_input(&mut plain, Path::new("/nonexistent"), false, true, None).is_ok(), "别的任务不管");
    }

    #[test]
    fn the_subscription_and_its_relay_are_refused() {
        let mut subscribed = phone_input();
        subscribed.translation.subscription = true;
        assert_eq!(reason(check(&mut subscribed).unwrap_err()), SUBSCRIPTION_NOT_SUPPORTED);
        for url in ["https://relay.example.test:8443/v1", " HTTPS://Relay.Example.test:8443"] {
            let mut relayed = phone_input();
            relayed.translation.base_url = url.to_string();
            assert_eq!(reason(check(&mut relayed).unwrap_err()), SUBSCRIPTION_NOT_SUPPORTED, "{url}");
        }
    }

    /// 没有凭据编号就停：明文 key 不收，也不拿审校、OCR 的密钥顶上（那两份连带都不要）。
    #[test]
    fn only_a_saved_credential_is_accepted_and_the_others_are_dropped() {
        let mut nothing = phone_input();
        nothing.translation.credential_ref.clear();
        nothing.translation.reviewer_credential_ref = "cred_reviewer".to_string();
        assert_eq!(reason(check(&mut nothing).unwrap_err()), CONNECTION_UNAVAILABLE);
        let mut inline = phone_input();
        inline.translation.api_key = "sk-inline".to_string();
        assert!(matches!(check(&mut inline), Err(AppError::BadRequest(_))));

        let mut input = phone_input();
        input.translation.reviewer_credential_ref = "cred_reviewer".to_string();
        input.translation.reviewer_api_key = "sk-reviewer".to_string();
        input.ocr.credential_ref = "cred_ocr".to_string();
        input.ocr.paddle_token = "ocr-token".to_string();
        check(&mut input).unwrap();
        assert_eq!(input.translation.credential_ref, "cred_mine");
        let text = serde_json::to_string(&input).unwrap();
        for secret in ["cred_reviewer", "sk-reviewer", "cred_ocr", "ocr-token"] {
            assert!(!text.contains(secret), "{secret}");
        }
    }
}
