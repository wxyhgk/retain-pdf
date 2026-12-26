//! 按本机配置拼「建翻译任务」的请求（`POST /api/v1/jobs`，契约 `create-job.v1`）。
//!
//! 命令行 `retainpdf translate` 用它（2026-11-30）；后端替 AI 交任务（控制树的 `jobs.translate`，2026-12-26）也从这里拼，
//! 两边一样。网页、桌面版的拼法在前端 `features/ingest/domain/workflow/payload.ts`，这里只拼命令行能定的那几项，
//! 别的交给后端的默认值。密钥照建任务的兼容写法内联（`translation.api_key`、OCR 的 token），后端收下导入凭据库、落库前清掉。

use anyhow::{bail, Result};
use serde_json::{json, Map, Value};

use crate::providers::ocr_provider;
use crate::settings::Settings;

/// 这次交任务要的（命令行参数）；没给的照配置。
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct TranslateOptions {
    /// `POST /jobs` 用；给书的入口时留空（不带 `source`）。
    pub upload_id: String,
    /// 只翻这些页（从 1 起、升序、不重复）；空是整本。
    pub pages: Vec<u32>,
    /// `legacy` / `agent`；None 用后端默认（legacy）。
    pub engine: Option<String>,
    /// 表格也翻（`translation.tables = translate`）。
    pub translate_tables: bool,
    /// 盖过配置里的模型。
    pub model: Option<String>,
    /// 盖过配置里的 OCR 服务商。
    pub ocr_provider: Option<String>,
    /// 只翻译不排版（`workflow = translate`）。
    pub no_render: bool,
}

/// `1-5,8,10-12` → `[1,2,3,4,5,8,10,11,12]`。页码从 1 起；最多 10000 页。
pub fn parse_pages(raw: &str) -> Result<Vec<u32>> {
    let mut pages = Vec::new();
    for part in raw.split(',').map(str::trim).filter(|part| !part.is_empty()) {
        let (start, end) = match part.split_once('-') {
            Some((start, end)) => (start.trim(), end.trim()),
            None => (part, part),
        };
        let (Ok(start), Ok(end)) = (start.parse::<u32>(), end.parse::<u32>()) else {
            bail!("页范围写错了：{part}（写成 1-20 或 1-5,8,10-12）");
        };
        if start == 0 || end < start {
            bail!("页范围写错了：{part}（页码从 1 起，前面的不能比后面的大）");
        }
        pages.extend(start..=end);
        if pages.len() > 10_000 {
            bail!("页范围太大（超过 10000 页）");
        }
    }
    pages.sort_unstable();
    pages.dedup();
    Ok(pages)
}

/// 页码列表写回 `1-5,8,10-12`（给 OCR 的 `page_ranges`）。
pub fn format_pages(pages: &[u32]) -> String {
    let mut parts = Vec::new();
    let mut index = 0;
    while index < pages.len() {
        let start = pages[index];
        let mut end = start;
        while index + 1 < pages.len() && pages[index + 1] == end + 1 {
            index += 1;
            end = pages[index];
        }
        parts.push(if start == end { start.to_string() } else { format!("{start}-{end}") });
        index += 1;
    }
    parts.join(",")
}

/// 拼请求。缺翻译密钥、要 token 的 OCR 缺 token 时报错，说清怎么配。
pub fn translate_request(settings: &Settings, options: &TranslateOptions) -> Result<Value> {
    let translation = translation_section(settings, options)?;
    let ocr = ocr_section(settings, options)?;
    let mut request = json!({
        "workflow": if options.no_render { "translate" } else { "book" },
        "ocr": Value::Object(ocr),
        "translation": Value::Object(translation),
    });
    // 给书的入口（`POST /documents/{书}/translate`）时不带 source：原文由书自己的上传提供。
    if !options.upload_id.trim().is_empty() {
        request["source"] = json!({ "upload_id": options.upload_id });
    }
    Ok(request)
}

/// 请求的 `ocr` 一段：配置里的 OCR 服务商和 token，加上只识别哪些页。
pub fn ocr_section(settings: &Settings, options: &TranslateOptions) -> Result<Map<String, Value>> {
    let mut ocr = Map::new();
    let provider = options.ocr_provider.as_deref().map(str::trim).filter(|id| !id.is_empty()).unwrap_or(&settings.ocr_provider);
    ocr.insert("provider".into(), json!(provider));
    if !options.pages.is_empty() {
        ocr.insert("page_ranges".into(), json!(format_pages(&options.pages)));
    }
    if let Some(known) = ocr_provider(provider) {
        // 当前这家用生效的 token（环境变量优先）；`--ocr` 临时换一家时用 credentials.toml 里那家自己的。
        let token = if provider == settings.ocr_provider {
            settings.ocr_token.as_deref()
        } else {
            settings.ocr_tokens.get(provider).map(String::as_str)
        };
        match token.map(str::trim).filter(|token| !token.is_empty()) {
            Some(token) => match known.id.as_str() {
                // GLM-OCR 没有专用字段，内联 key 放 options.credential；不给时后端借智谱翻译的 key。
                "glm_ocr" => {
                    ocr.insert("options".into(), json!({ "credential": token }));
                }
                id => {
                    ocr.insert(format!("{id}_token"), json!(token));
                }
            },
            None if known.id == "glm_ocr" => {}
            None => bail!("OCR 服务商 {provider} 要 token：retainpdf config set ocr.{} <token>", known.token_key),
        }
        if known.id == "paddle" {
            ocr.insert("paddle_api_url".into(), json!("https://paddleocr.aistudio-app.com"));
        }
    }
    Ok(ocr)
}

/// 请求的 `translation` 一段：配置里的翻译服务商（密钥内联），加上这次翻译的选项。
pub fn translation_section(settings: &Settings, options: &TranslateOptions) -> Result<Map<String, Value>> {
    let translation = &settings.translation;
    let Some(api_key) = translation.api_key.as_deref().map(str::trim).filter(|key| !key.is_empty()) else {
        bail!(
            "还没配翻译服务商（{}）的 API Key：先跑 retainpdf setup，或 retainpdf config set providers.{}.api_key <密钥>",
            translation.provider,
            translation.provider
        );
    };
    let model = options.model.as_deref().map(str::trim).filter(|model| !model.is_empty()).unwrap_or(&translation.model);
    if model.is_empty() || translation.base_url.is_empty() {
        bail!("翻译服务商 {} 没有模型或接口地址：retainpdf config show 看一下", translation.provider);
    }

    let mut translation_input = Map::new();
    translation_input.insert("model".into(), json!(model));
    translation_input.insert("base_url".into(), json!(translation.base_url));
    translation_input.insert("api_protocol".into(), json!(translation.protocol));
    translation_input.insert("thinking".into(), json!(translation.thinking));
    translation_input.insert("api_key".into(), json!(api_key));
    if translation.workers > 0 {
        translation_input.insert("workers".into(), json!(translation.workers));
    }
    if let Some(batch_size) = settings.translation_batch_size.filter(|size| *size > 0) {
        translation_input.insert("batch_size".into(), json!(batch_size));
    }
    translation_options(&mut translation_input, options)?;
    Ok(translation_input)
}

/// 这次翻译的选项（页、引擎、表格）写进 `translation` 一段；连接（模型、密钥）不管。
pub fn translation_options(translation: &mut Map<String, Value>, options: &TranslateOptions) -> Result<()> {
    if !options.pages.is_empty() {
        translation.insert("page_ranges".into(), json!(options.pages));
    }
    if let Some(engine) = options.engine.as_deref() {
        if !matches!(engine, "legacy" | "agent") {
            bail!("--engine 只能是 legacy 或 agent");
        }
        translation.insert("engine".into(), json!(engine));
    }
    if options.translate_tables {
        translation.insert("tables".into(), json!("translate"));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::ConfigHome;

    fn settings_with(lines: &[(&str, &str)]) -> Settings {
        let dir = std::env::temp_dir().join(format!("retainpdf-job-request-{:016x}", fastrand::u64(..)));
        let home = ConfigHome::at(&dir);
        for (key, value) in lines {
            home.set(key, value).unwrap();
        }
        let settings = home.settings().unwrap();
        let _ = std::fs::remove_dir_all(&dir);
        settings
    }

    #[test]
    fn pages_parse_and_format_round_trip() {
        assert_eq!(parse_pages("3-5, 1,4,10").unwrap(), vec![1, 3, 4, 5, 10]);
        assert_eq!(format_pages(&[1, 3, 4, 5, 10]), "1,3-5,10");
        assert_eq!(parse_pages("").unwrap(), Vec::<u32>::new());
        for bad in ["0", "5-3", "a-b", "1-"] {
            assert!(parse_pages(bad).is_err(), "{bad}");
        }
    }

    #[test]
    fn request_uses_the_configured_provider_and_inlines_the_keys() {
        let settings = settings_with(&[
            ("translation.provider", "deepseek"),
            ("providers.deepseek.api_key", "sk-test-0000"),
            ("providers.deepseek.workers", "8"),
            ("ocr.provider", "paddle"),
            ("ocr.paddle_token", "pt-0000"),
        ]);
        let options = TranslateOptions {
            upload_id: "u-1".into(),
            pages: vec![1, 2, 3, 7],
            engine: Some("agent".into()),
            translate_tables: true,
            ..Default::default()
        };
        let request = translate_request(&settings, &options).unwrap();
        assert_eq!(request["workflow"], "book");
        assert_eq!(request["source"], json!({"upload_id": "u-1"}));
        assert_eq!(request["ocr"]["provider"], "paddle");
        assert_eq!(request["ocr"]["paddle_token"], "pt-0000");
        assert_eq!(request["ocr"]["page_ranges"], "1-3,7");
        let translation = &request["translation"];
        assert_eq!(translation["api_key"], "sk-test-0000");
        assert_eq!(translation["model"], json!(settings.translation.model));
        assert_eq!(translation["base_url"], json!(settings.translation.base_url));
        assert_eq!(translation["api_protocol"], json!(settings.translation.protocol));
        assert_eq!(translation["workers"], 8);
        assert_eq!(translation["page_ranges"], json!([1, 2, 3, 7]));
        assert_eq!(translation["engine"], "agent");
        assert_eq!(translation["tables"], "translate");
    }

    #[test]
    fn missing_keys_say_how_to_configure_them() {
        let settings = settings_with(&[("translation.provider", "deepseek")]);
        let error = translate_request(&settings, &TranslateOptions::default()).unwrap_err().to_string();
        assert!(error.contains("retainpdf setup"), "{error}");

        let settings = settings_with(&[("providers.deepseek.api_key", "sk-1"), ("ocr.provider", "mineru")]);
        let error = translate_request(&settings, &TranslateOptions::default()).unwrap_err().to_string();
        assert!(error.contains("mineru"), "{error}");

        let options = TranslateOptions { engine: Some("fast".into()), ..Default::default() };
        let settings = settings_with(&[("providers.deepseek.api_key", "sk-1"), ("ocr.provider", "paddle"), ("ocr.paddle_token", "t")]);
        assert!(translate_request(&settings, &options).is_err());
    }

    /// `--ocr` 临时换一家：用那家自己的 token，不拿当前这家的去顶。
    #[test]
    fn another_ocr_provider_uses_its_own_token() {
        let lines = [
            ("providers.deepseek.api_key", "sk-1"),
            ("ocr.provider", "mineru"),
            ("ocr.mineru_token", "m-1"),
            ("ocr.paddle_token", "p-1"),
        ];
        let with_ocr = |id: &str| TranslateOptions { ocr_provider: Some(id.into()), ..Default::default() };
        let request = translate_request(&settings_with(&lines), &with_ocr("paddle")).unwrap();
        assert_eq!(request["ocr"]["provider"], "paddle");
        assert_eq!(request["ocr"]["paddle_token"], "p-1");
        assert!(request["ocr"].get("mineru_token").is_none(), "{request}");

        let settings = settings_with(&lines[..3]);
        let error = translate_request(&settings, &with_ocr("paddle")).unwrap_err().to_string();
        assert!(error.contains("ocr.paddle_token") && !error.contains("m-1"), "{error}");
        // GLM-OCR 没配自己的 key 也能交（后端借智谱翻译的）。
        let request = translate_request(&settings, &with_ocr("glm_ocr")).unwrap();
        assert!(request["ocr"].get("options").is_none(), "{request}");
    }

    #[test]
    fn glm_ocr_puts_its_key_in_options_and_may_go_without() {
        let settings = settings_with(&[("providers.deepseek.api_key", "sk-1"), ("ocr.provider", "glm_ocr")]);
        let request = translate_request(&settings, &TranslateOptions { no_render: true, ..Default::default() }).unwrap();
        assert_eq!(request["workflow"], "translate");
        assert!(request["ocr"].get("options").is_none());
        assert!(request.get("source").is_none(), "没有 upload_id 就不带 source（书的入口）");

        let settings = settings_with(&[
            ("providers.deepseek.api_key", "sk-1"),
            ("ocr.provider", "glm_ocr"),
            ("ocr.glm_ocr_token", "g-1"),
        ]);
        let request = translate_request(&settings, &TranslateOptions::default()).unwrap();
        assert_eq!(request["ocr"]["options"], json!({"credential": "g-1"}));
    }
}
