use retainpdf_core::config::{provider_config, ProviderLimitsConfig};
use retainpdf_api_base::error::AppError;
use axum::http::StatusCode;
use retainpdf_data::credentials::{resolve_credential, CredentialResolveError};
use std::path::Path;

use retainpdf_core::models::domain::{
    OcrProviderKind, UploadRecord, WorkflowKind, PHONE_LAYOUT_MAX_PAGES, RENDER_ENGINES, SOURCE_CLEANUP_STRATEGIES, STUDY_LEVELS, TRANSLATION_CONTEXT_MODES,
    TRANSLATION_GLOSSARY_MODES, TRANSLATION_MATH_MODES, TRANSLATION_MEMORY_MODES,
    TRANSLATION_PREPARATION_MODES, TRANSLATION_REFINE_MODES, TRANSLATION_API_PROTOCOLS,
    TRANSLATION_THINKING_LEVELS, TRANSLATION_ENGINES, TRANSLATION_TABLE_MODES, TRANSLATION_TOC_MODES,
};
use retainpdf_core::models::request::{CreateJobInput, OcrInput, PhoneInput};
use retainpdf_data::ocr_provider::{
    is_configured_command_provider, parse_provider_kind, provider_display_name, provider_token,
    provider_token_field_name, require_supported_provider, server_owned_ocr_options,
    PADDLE_OFFICIAL_CLI_TRANSPORT, PADDLE_OFFICIAL_HTTP_TRANSPORT,
};

const RENDER_MODES: &[&str] = &["auto", "overlay", "typst", "typst_visual", "dual"];
const FONT_UNIFY_MODES: &[&str] = &["role_min", "off"];

// 数字参数的上限（审查 L1）。以前只查下限，请求能写 `workers=100000` 一路传给 Python 的线程池和上游模型。
// 上限都比正常用法宽得多：内置服务商的并发最多 100（`retainpdf-config` 的 `providers.rs`），超时默认 1800 秒。
pub const MAX_TRANSLATION_WORKERS: i64 = 256;
pub const MAX_TRANSLATION_BATCH_SIZE: i64 = 1000;
pub const MAX_RENDER_COMPILE_WORKERS: i64 = 64;
pub const MAX_RENDER_PDF_COMPRESS_DPI: i64 = 1200;
/// 一周。
pub const MAX_RUNTIME_TIMEOUT_SECONDS: i64 = 7 * 24 * 3600;

pub fn validate_provider_credentials(input: &CreateJobInput) -> Result<(), AppError> {
    let provider_kind = require_supported_provider(input.ocr.provider.trim())
        .map_err(|err| AppError::bad_request(err.to_string()))?;
    validate_paddle_transport(input, false)?;
    validate_provider_token(input, &provider_kind)?;
    validate_translation_credentials(input)
}

pub fn validate_translation_credentials(input: &CreateJobInput) -> Result<(), AppError> {
    if let Some(connection) = &input.translation.execution_connection {
        use retainpdf_providers::ModelConnectionPolicy;
        connection
            .validate()
            .map_err(|_| AppError::bad_request("invalid translation.execution_connection"))?;
        if connection.model != input.translation.model
            || connection.base_url.trim_end_matches('/')
                != input.translation.base_url.trim_end_matches('/')
            || connection.credential_ref != input.translation.credential_ref
            || connection.concurrency as i64 != input.translation.workers
            || !input.translation.api_key.is_empty()
            || !input.translation.reviewer_api_key.is_empty()
        {
            return Err(AppError::bad_request("execution_connection must match translation model, endpoint, credential_ref and workers; inline API keys are not allowed"));
        }
        // Rust 执行器只会发 `/chat/completions`；别的协议交给它会静默走错接口。
        let protocol = input.translation.api_protocol.trim();
        if !protocol.is_empty() && protocol != "openai" {
            return Err(AppError::bad_request(format!(
                "execution_connection only supports translation.api_protocol=openai (/chat/completions), got {protocol}"
            )));
        }
    }
    let base_url = input.translation.base_url.trim();
    if base_url.is_empty() {
        return Err(AppError::bad_request("base_url is required"));
    }
    if !(base_url.starts_with("http://") || base_url.starts_with("https://")) {
        return Err(AppError::bad_request(
            "base_url must start with http:// or https://",
        ));
    }

    let api_key = input.translation.api_key.trim();
    let credential_ref = input.translation.credential_ref.trim();
    if api_key.is_empty() && credential_ref.is_empty() {
        return Err(AppError::bad_request(
            "translation.api_key or translation.credential_ref is required",
        ));
    }
    if !api_key.is_empty() && !credential_ref.is_empty() {
        return Err(AppError::bad_request(
            "translation.api_key and translation.credential_ref are mutually exclusive",
        ));
    }
    if !api_key.is_empty() && looks_like_url(api_key) {
        return Err(AppError::bad_request(
            "api_key looks like a URL, not a model API key; check whether frontend fields were mixed up",
        ));
    }
    if input.translation.model.trim().is_empty() {
        return Err(AppError::bad_request("model is required"));
    }
    validate_reviewer_settings(input)
}

/// 审校（挑错）模型的配置位。本期只透传，不发请求；全部留空表示回退到翻译模型。
/// key 的两种来源与翻译 key 同一套规则：内联与引用互斥，内联值不能像 URL。
fn validate_reviewer_settings(input: &CreateJobInput) -> Result<(), AppError> {
    let reviewer_base_url = input.translation.reviewer_base_url.trim();
    if !reviewer_base_url.is_empty()
        && !(reviewer_base_url.starts_with("http://") || reviewer_base_url.starts_with("https://"))
    {
        return Err(AppError::bad_request(
            "reviewer_base_url must start with http:// or https://",
        ));
    }
    let reviewer_api_key = input.translation.reviewer_api_key.trim();
    let reviewer_credential_ref = input.translation.reviewer_credential_ref.trim();
    if !reviewer_api_key.is_empty() && !reviewer_credential_ref.is_empty() {
        return Err(AppError::bad_request(
            "translation.reviewer_api_key and translation.reviewer_credential_ref are mutually exclusive",
        ));
    }
    if !reviewer_api_key.is_empty() && looks_like_url(reviewer_api_key) {
        return Err(AppError::bad_request(
            "reviewer_api_key looks like a URL, not a model API key; check whether frontend fields were mixed up",
        ));
    }
    Ok(())
}

pub fn validate_translation_credential_reference(
    input: &CreateJobInput,
    data_root: &Path,
) -> Result<(), AppError> {
    for credential_ref in [
        input.translation.credential_ref.trim(),
        input.translation.reviewer_credential_ref.trim(),
    ] {
        if credential_ref.is_empty() {
            continue;
        }
        resolve_credential(data_root, credential_ref, "translation_api_key")
            .map(|_| ())
            .map_err(map_credential_reference_error)?;
    }
    Ok(())
}

pub fn validate_ocr_credential_reference(
    input: &CreateJobInput,
    data_root: &Path,
) -> Result<(), AppError> {
    let credential_ref = input.ocr.credential_ref.trim();
    if credential_ref.is_empty() {
        return Ok(());
    }
    let resolved = resolve_credential(data_root, credential_ref, "ocr_provider_token")
        .map_err(map_credential_reference_error)?;
    let expected_provider = input.ocr.provider.trim().to_ascii_lowercase();
    let actual_provider = resolved.provider.trim().to_ascii_lowercase();
    if actual_provider != expected_provider {
        return Err(AppError::credential_reference(
            StatusCode::BAD_REQUEST,
            "CREDENTIAL_PROVIDER_MISMATCH",
            format!(
                "OCR credential provider does not match requested provider: expected {expected_provider}, got {actual_provider}"
            ),
        ));
    }
    Ok(())
}

pub(crate) fn map_credential_reference_error(error: CredentialResolveError) -> AppError {
    match error {
        CredentialResolveError::InvalidReference => AppError::credential_reference(
            StatusCode::BAD_REQUEST,
            "CREDENTIAL_REF_INVALID",
            error.to_string(),
        ),
        CredentialResolveError::NotFound => AppError::credential_reference(
            StatusCode::NOT_FOUND,
            "CREDENTIAL_REF_NOT_FOUND",
            error.to_string(),
        ),
        CredentialResolveError::KindMismatch { .. } => AppError::credential_reference(
            StatusCode::BAD_REQUEST,
            "CREDENTIAL_KIND_MISMATCH",
            error.to_string(),
        ),
        CredentialResolveError::VaultUnreadable
        | CredentialResolveError::VaultUnsafe
        | CredentialResolveError::VaultInvalid => AppError::credential_reference(
            StatusCode::INTERNAL_SERVER_ERROR,
            "CREDENTIAL_VAULT_UNAVAILABLE",
            error.to_string(),
        ),
    }
}

/// 校验 translation 里那几个枚举型字段。
///
/// 在此之前 Rust 侧一个都不校验,填错的值会一路走到 Python 被**静默归一化**成默认值：
/// `context_mode="alll"` 静默变 `needed`、`memory_mode="broad_"` 静默变 `matched`。
/// 用户以为开了某个开关,实际从没生效,而且没有任何提示 —— 比直接报错难查得多。
///
/// 只校验值域封闭的那四个。`mode` 和 `rule_profile_name` 见
/// `TRANSLATION_MATH_MODES` 上面那段注释。
pub fn validate_translation_modes(input: &CreateJobInput) -> Result<(), AppError> {
    validate_allowed_value(
        "translation.math_mode",
        &input.translation.math_mode,
        TRANSLATION_MATH_MODES,
    )?;
    validate_allowed_value(
        "translation.context_mode",
        &input.translation.context_mode,
        TRANSLATION_CONTEXT_MODES,
    )?;
    validate_allowed_value(
        "translation.glossary_mode",
        &input.translation.glossary_mode,
        TRANSLATION_GLOSSARY_MODES,
    )?;
    validate_allowed_value(
        "translation.memory_mode",
        &input.translation.memory_mode,
        TRANSLATION_MEMORY_MODES,
    )?;
    validate_allowed_value(
        "translation.preparation",
        &input.translation.preparation,
        TRANSLATION_PREPARATION_MODES,
    )?;
    validate_allowed_value(
        "translation.refine",
        &input.translation.refine,
        TRANSLATION_REFINE_MODES,
    )?;
    validate_allowed_value(
        "translation.api_protocol",
        &input.translation.api_protocol,
        TRANSLATION_API_PROTOCOLS,
    )?;
    validate_allowed_value(
        "translation.thinking",
        &input.translation.thinking,
        TRANSLATION_THINKING_LEVELS,
    )?;
    validate_allowed_value(
        "translation.engine",
        &input.translation.engine,
        TRANSLATION_ENGINES,
    )?;
    validate_allowed_value(
        "translation.tables",
        &input.translation.tables,
        TRANSLATION_TABLE_MODES,
    )?;
    validate_allowed_value(
        "translation.toc",
        &input.translation.toc,
        TRANSLATION_TOC_MODES,
    )?;
    // 审校的两项留空表示沿用翻译模型的设置。
    if !input.translation.reviewer_api_protocol.is_empty() {
        validate_allowed_value(
            "translation.reviewer_api_protocol",
            &input.translation.reviewer_api_protocol,
            TRANSLATION_API_PROTOCOLS,
        )?;
    }
    if !input.translation.reviewer_thinking.is_empty() {
        validate_allowed_value(
            "translation.reviewer_thinking",
            &input.translation.reviewer_thinking,
            TRANSLATION_THINKING_LEVELS,
        )?;
    }
    for (field, value, max) in [
        ("translation.workers", input.translation.workers, MAX_TRANSLATION_WORKERS),
        ("translation.batch_size", input.translation.batch_size, MAX_TRANSLATION_BATCH_SIZE),
        (
            "translation.classify_batch_size",
            input.translation.classify_batch_size,
            MAX_TRANSLATION_BATCH_SIZE,
        ),
    ] {
        validate_at_most(field, value, max)?;
    }
    for (field, value) in [
        ("translation.refine_max_items", input.translation.refine_max_items),
        ("translation.refine_max_tokens", input.translation.refine_max_tokens),
    ] {
        if value < 0 {
            return Err(AppError::bad_request(format!(
                "{field} must be >= 0 (0 means unlimited)"
            )));
        }
    }
    Ok(())
}

/// 手机版的两份页码：都从 1 开始、不重复、一一对应，最多 [`PHONE_LAYOUT_MAX_PAGES`] 页。
fn validate_phone_pages(input: &CreateJobInput, phone: &PhoneInput) -> Result<(), AppError> {
    if input.workflow != WorkflowKind::Render {
        return Err(AppError::bad_request("render.phone only applies to workflow=render"));
    }
    if input.render.study.is_some() {
        return Err(AppError::bad_request("render.phone and render.study cannot be used together"));
    }
    if phone.document_pages.is_empty() || phone.document_pages.len() != phone.job_pages.len() {
        return Err(AppError::bad_request("render.phone needs the same, non-zero number of document_pages and job_pages"));
    }
    if phone.document_pages.len() > PHONE_LAYOUT_MAX_PAGES {
        return Err(AppError::bad_request(format!(
            "a phone layout takes at most {PHONE_LAYOUT_MAX_PAGES} pages, got {}",
            phone.document_pages.len()
        )));
    }
    for (field, pages) in [("document_pages", &phone.document_pages), ("job_pages", &phone.job_pages)] {
        let mut seen = std::collections::BTreeSet::new();
        if !pages.iter().all(|page| *page >= 1 && seen.insert(*page)) {
            return Err(AppError::bad_request(format!("render.phone.{field} must be distinct page numbers starting at 1")));
        }
    }
    Ok(())
}

pub fn validate_render_options(input: &CreateJobInput) -> Result<(), AppError> {
    validate_optional_output_filename(
        "render.translated_pdf_name",
        &input.render.translated_pdf_name,
    )?;
    validate_allowed_value(
        "render.render_mode",
        &input.render.render_mode,
        RENDER_MODES,
    )?;
    validate_allowed_value(
        "render.font_unify_mode",
        &input.render.font_unify_mode,
        FONT_UNIFY_MODES,
    )?;
    validate_allowed_value(
        "render.source_cleanup_strategy",
        &input.render.source_cleanup_strategy,
        SOURCE_CLEANUP_STRATEGIES,
    )?;
    validate_allowed_value("render.engine", &input.render.engine, RENDER_ENGINES)?;
    if let Some(study) = &input.render.study {
        if input.workflow != WorkflowKind::Render {
            return Err(AppError::bad_request("render.study only applies to workflow=render"));
        }
        validate_allowed_value("render.study.level", &study.level, STUDY_LEVELS)?;
        if !study.general && !study.terms {
            return Err(AppError::bad_request("render.study needs general or terms (or both)"));
        }
    }
    if let Some(phone) = &input.render.phone {
        validate_phone_pages(input, phone)?;
    }
    if input.render.compile_workers < 0 {
        return Err(AppError::bad_request(
            "render.compile_workers must be greater than or equal to 0",
        ));
    }
    if input.render.pdf_compress_dpi < 0 {
        return Err(AppError::bad_request(
            "render.pdf_compress_dpi must be greater than or equal to 0",
        ));
    }
    validate_at_most("render.compile_workers", input.render.compile_workers, MAX_RENDER_COMPILE_WORKERS)?;
    validate_at_most("render.pdf_compress_dpi", input.render.pdf_compress_dpi, MAX_RENDER_PDF_COMPRESS_DPI)?;
    validate_positive_finite(
        "render.body_font_size_factor",
        input.render.body_font_size_factor,
    )?;
    validate_positive_finite(
        "render.body_leading_factor",
        input.render.body_leading_factor,
    )?;
    validate_non_negative_finite(
        "render.inner_bbox_shrink_x",
        input.render.inner_bbox_shrink_x,
    )?;
    validate_non_negative_finite(
        "render.inner_bbox_shrink_y",
        input.render.inner_bbox_shrink_y,
    )?;
    validate_non_negative_finite(
        "render.inner_bbox_dense_shrink_x",
        input.render.inner_bbox_dense_shrink_x,
    )?;
    validate_non_negative_finite(
        "render.inner_bbox_dense_shrink_y",
        input.render.inner_bbox_dense_shrink_y,
    )?;
    Ok(())
}

fn validate_optional_output_filename(field: &str, value: &str) -> Result<(), AppError> {
    let trimmed = value.trim();
    if trimmed.is_empty() {
        return Ok(());
    }
    let path = Path::new(trimmed);
    if path.is_absolute()
        || path.components().count() != 1
        || trimmed.contains('/')
        || trimmed.contains('\\')
    {
        return Err(AppError::bad_request(format!(
            "{field} must be a file name, not a path"
        )));
    }
    Ok(())
}

/// 所有工作流共用的 runtime 参数校验。
///
/// `timeout_seconds` 原先只在 `validate_ocr_provider_request` 里查，而那个函数
/// 只被 OCR-only 的创建路径调用。另外三条（full pipeline / translate-only /
/// render-only）从不校验，multipart 的 `parse_i64_like` 也没有范围检查——于是
/// `timeout_seconds=0` 能一路打到 runner，在
/// `job_runner/process_runner/execution.rs` 落进 `timeout_secs > 0` 的 else 分支，
/// 走裸 `child.wait().await?`，**完全没有超时**，进程可以永远挂着。
///
/// 所以这条校验必须挂在所有创建路径的公共入口上，而不是某一条路径里。
pub fn validate_runtime_limits(input: &CreateJobInput) -> Result<(), AppError> {
    if input.runtime.timeout_seconds <= 0 {
        return Err(AppError::bad_request(
            "timeout_seconds must be a positive integer",
        ));
    }
    // 与 timeout_seconds 不同,这个允许 0——那是"关闭空闲检测"的意思,也是默认值。
    // 但负数没有任何解释,只能是调用方算错了。
    if input.runtime.no_output_timeout_seconds < 0 {
        return Err(AppError::bad_request(
            "no_output_timeout_seconds must be zero (disabled) or a positive integer",
        ));
    }
    validate_at_most("timeout_seconds", input.runtime.timeout_seconds, MAX_RUNTIME_TIMEOUT_SECONDS)?;
    validate_at_most(
        "no_output_timeout_seconds",
        input.runtime.no_output_timeout_seconds,
        MAX_RUNTIME_TIMEOUT_SECONDS,
    )?;
    Ok(())
}

/// `ocr.options` 里只能服务器定的选项（本地 OCR 要执行的命令 `command`、原始结果的转换器名
/// `raw_provider`、配置里带 `env` 的）不许出现在请求里（审计 A2，2026-10-22）。以前它们原样盖在
/// 配置默认值上，流水线拿 `command` 去执行——能调 `POST /jobs` 的就能让服务器跑任意程序。
///
/// 和 `validate_runtime_limits` 一样挂在所有建任务路径的公共入口（`job_builders`）上，`submit_job`
/// 的每个调用方都经过；重试的 overrides 另外在合并后查一次（`stage_retry_overrides`）。重跑、阶段
/// 重试复制源任务的请求时先去掉老任务里存着的这类键（`strip_server_owned_ocr_options`），不会因此 400。
pub fn validate_client_ocr_options(ocr: &OcrInput) -> Result<(), AppError> {
    let keys = server_owned_ocr_options(ocr);
    if keys.is_empty() {
        return Ok(());
    }
    let fields = keys
        .iter()
        .map(|key| format!("ocr.options.{key}"))
        .collect::<Vec<_>>()
        .join(", ");
    let verb = if keys.len() == 1 { "is" } else { "are" };
    Err(AppError::bad_request(format!(
        "{fields} {verb} server-owned; configure it on the server (backend/config/ocr_providers.json or the option's environment variable), not in the request"
    )))
}

pub fn validate_ocr_provider_request(input: &CreateJobInput) -> Result<(), AppError> {
    let provider = input.ocr.provider.trim();
    if provider.is_empty() {
        return Err(AppError::bad_request("provider is required"));
    }
    let provider_kind = require_supported_provider(provider)
        .map_err(|err| AppError::bad_request(err.to_string()))?;
    validate_paddle_transport(input, true)?;
    validate_provider_token(input, &provider_kind)?;
    if !input.source.source_url.trim().is_empty()
        && !(input.source.source_url.starts_with("http://")
            || input.source.source_url.starts_with("https://"))
    {
        return Err(AppError::bad_request(
            "source_url must start with http:// or https://",
        ));
    }
    Ok(())
}

fn validate_paddle_transport(
    input: &CreateJobInput,
    allow_official_cli: bool,
) -> Result<(), AppError> {
    if !matches!(
        parse_provider_kind(&input.ocr.provider),
        OcrProviderKind::Paddle
    ) {
        return Ok(());
    }
    let Some(raw_transport) = input.ocr.options.get("transport") else {
        return Ok(());
    };
    let Some(transport) = raw_transport.as_str().map(str::trim) else {
        return Err(AppError::bad_request(
            "ocr.options.transport must be a string",
        ));
    };
    if transport.is_empty() || transport.eq_ignore_ascii_case(PADDLE_OFFICIAL_HTTP_TRANSPORT) {
        return Ok(());
    }
    if transport.eq_ignore_ascii_case(PADDLE_OFFICIAL_CLI_TRANSPORT) {
        if allow_official_cli {
            return Ok(());
        }
        return Err(AppError::bad_request(
            "ocr.options.transport=official_cli is only supported for workflow=ocr because the CLI result does not provide the bbox/prunedResult contract required by translation and render",
        ));
    }
    Err(AppError::bad_request(format!(
        "ocr.options.transport must be one of: {PADDLE_OFFICIAL_HTTP_TRANSPORT}, {PADDLE_OFFICIAL_CLI_TRANSPORT}"
    )))
}

/// `ocr_then_translation`：OCR 之后紧接着翻译的任务（整本翻译）。只有这种任务的 OCR 会一片片公布，
/// 清单里 `streams_pages = chunked_upload` 的服务商才按片上传；纯 OCR 任务照旧整份提交。
pub fn validate_mineru_upload_limits(
    input: &CreateJobInput,
    upload: &UploadRecord,
    limits: &ProviderLimitsConfig,
    ocr_then_translation: bool,
) -> Result<(), AppError> {
    // 上限写在服务商清单的 `limits` 里（环境变量覆盖），没写的服务商不限。
    let provider = input.ocr.provider.trim().to_ascii_lowercase();
    let Some(provider_limits) = limits.for_provider(&provider) else {
        return Ok(());
    };
    let provider_name = provider_config::ocr_provider_definition(&provider)
        .and_then(|definition| {
            definition
                .get("display_name")
                .and_then(serde_json::Value::as_str)
                .map(str::trim)
                .filter(|name| !name.is_empty())
                .map(ToString::to_string)
        })
        .unwrap_or_else(|| provider.clone());
    // 按片上传时整份文件多大都行，每片自己有服务商的上限（Paddle「本地文件 ≤50MB」落在每一片上）。
    let uploads_in_chunks = ocr_then_translation
        && provider_config::configured_streams_pages(&provider) == provider_config::StreamsPages::ChunkedUpload
        && input.ocr.chunk_eligible();
    let max_file_bytes = if uploads_in_chunks && provider_limits.max_file_bytes_chunked_upload_exempt {
        0
    } else {
        provider_limits.max_file_bytes
    };
    validate_upload_limit(
        upload,
        &provider_name,
        max_file_bytes,
        provider_limits.max_pages,
        provider_limits.max_file_bytes_inclusive,
    )
}

fn validate_upload_limit(
    upload: &UploadRecord,
    provider_name: &str,
    max_bytes: u64,
    max_pages: u32,
    bytes_inclusive: bool,
) -> Result<(), AppError> {
    // 0 = 不限
    let too_large = max_bytes > 0
        && if bytes_inclusive {
            upload.bytes > max_bytes
        } else {
            upload.bytes >= max_bytes
        };
    if too_large {
        let relation = if bytes_inclusive {
            "不超过"
        } else {
            "小于"
        };
        return Err(AppError::bad_request(format!(
            "{provider_name} API 限制：PDF 文件大小必须{relation} {:.0}MB；当前文件为 {:.2}MB",
            max_bytes as f64 / 1024.0 / 1024.0,
            upload.bytes as f64 / 1024.0 / 1024.0
        )));
    }
    if max_pages > 0 && upload.page_count > max_pages {
        return Err(AppError::bad_request(format!(
            "{provider_name} API 限制：PDF 页数必须不超过 {max_pages} 页；当前文件为 {} 页",
            upload.page_count
        )));
    }
    Ok(())
}

fn looks_like_url(value: &str) -> bool {
    let value = value.trim().to_ascii_lowercase();
    value.starts_with("http://") || value.starts_with("https://")
}

fn validate_allowed_value(field: &str, value: &str, allowed: &[&str]) -> Result<(), AppError> {
    let normalized = value.trim().to_ascii_lowercase();
    if allowed.iter().any(|candidate| *candidate == normalized) {
        return Ok(());
    }
    Err(AppError::bad_request(format!(
        "{field} must be one of: {}",
        allowed.join(", ")
    )))
}

fn validate_at_most(field: &str, value: i64, max: i64) -> Result<(), AppError> {
    if value > max {
        return Err(AppError::bad_request(format!("{field} must be at most {max}")));
    }
    Ok(())
}

fn validate_positive_finite(field: &str, value: f64) -> Result<(), AppError> {
    if value.is_finite() && value > 0.0 {
        return Ok(());
    }
    Err(AppError::bad_request(format!(
        "{field} must be a positive finite number"
    )))
}

fn validate_non_negative_finite(field: &str, value: f64) -> Result<(), AppError> {
    if value.is_finite() && value >= 0.0 {
        return Ok(());
    }
    Err(AppError::bad_request(format!(
        "{field} must be a non-negative finite number"
    )))
}

fn validate_provider_token(
    input: &CreateJobInput,
    provider_kind: &OcrProviderKind,
) -> Result<(), AppError> {
    let is_configured = is_configured_command_provider(&input.ocr.provider);
    let configured_token = configured_provider_inline_token(input);
    let token = if is_configured {
        configured_token
    } else {
        provider_token(provider_kind, &input.ocr)
    };
    let credential_ref = input.ocr.credential_ref.trim();
    if !token.is_empty() && !credential_ref.is_empty() {
        return Err(AppError::bad_request(
            "OCR inline credential and ocr.credential_ref are mutually exclusive",
        ));
    }
    if !credential_ref.is_empty() {
        return Ok(());
    }
    if matches!(provider_kind, OcrProviderKind::Local) {
        return Ok(());
    }
    let field_name = provider_token_field_name(provider_kind).unwrap_or("provider_token");
    let display_name = provider_display_name(provider_kind).unwrap_or("Provider");
    if token.is_empty() {
        return Err(AppError::bad_request(format!("{field_name} is required")));
    }
    if looks_like_url(token) {
        return Err(AppError::bad_request(format!(
            "{field_name} looks like a URL, not a {display_name} API key; check whether frontend fields were mixed up",
        )));
    }
    Ok(())
}

fn configured_provider_inline_token(input: &CreateJobInput) -> &str {
    ["credential", "token", "api_key"]
        .into_iter()
        .find_map(|key| {
            input
                .ocr
                .options
                .get(key)
                .and_then(serde_json::Value::as_str)
                .map(str::trim)
                .filter(|value| !value.is_empty())
        })
        .unwrap_or("")
}

#[cfg(test)]
mod tests;
