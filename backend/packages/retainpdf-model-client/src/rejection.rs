//! 4xx 里的业务码：哪些是余额、额度用完，模型不存在，地区不支持，内容审核没过。这些重试没用。
//!
//! 只看状态码不够：好几家把「额度用完」放在 429 里，当限流退避就是白等五分钟再告诉用户「稍后重试」。
//! 认不出的照状态码处理。各家的码来自官方文档（2026-11-23 查），后端 `retainpdf-providers` 的执行器认同一套，改一处要改两处。
use retainpdf_json::Value;
use retainpdf_net::Url;
use retainpdf_py::{str, str_or_empty, strip, truthy};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum RejectionKind {
    /// 余额、额度、预算用完，套餐到期。
    Quota,
    /// 这个 Key 的套餐不能用这个模型。
    Access,
    /// 模型不存在、没开通，或者接口地址写错（404）。
    Model,
    Region,
    /// 内容审核没过：只是这一块，别的块照常翻。
    Content,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Rejection {
    pub kind: RejectionKind,
    pub provider: String,
    /// 服务商的码；只认出说法时写认出的那段。
    pub code: String,
    pub reason: &'static str,
    pub http_status: Option<i64>,
}

impl Rejection {
    /// 给用户看的一段，不含响应体原文：`HTTP 429，OpenAI 业务码 insufficient_quota：额度不足`
    pub fn describe(&self) -> String {
        let provider = match &*self.provider {
            "openai" => "OpenAI",
            "anthropic" => "Anthropic",
            "zhipu" => "智谱",
            "qwen" => "阿里云百炼",
            "opencode" => "OpenCode",
            "" => "上游",
            other => other,
        };
        let status = self.http_status.map_or("?".into(), |status| status.to_string());
        format!("HTTP {status}，{provider} 业务码 {}：{}", self.code, self.reason)
    }

    /// 同一组凭据之后的请求注定也被拒，整份翻译停下。
    pub fn stops_run(&self) -> bool {
        self.kind != RejectionKind::Content
    }
}

/// （码，原因）
type Codes = &'static [(&'static str, &'static str)];
/// （说法，码，原因）
type Phrases = &'static [(&'static str, &'static str, &'static str)];

const OPENAI_QUOTA: Codes = &[
    ("insufficient_quota", "额度不足"),
    ("credit_balance_exhausted", "预付余额已用完"),
    ("organization_spend_limit_exceeded", "组织达到自设的月度消费上限"),
    ("project_spend_limit_exceeded", "项目达到自设的月度消费上限"),
    ("organization_usage_limit_exceeded", "组织达到核定的月度用量上限"),
    ("billing_hard_limit_reached", "达到计费硬上限"),
];
const ANTHROPIC_QUOTA: Codes = &[("enforced_spend_limit_reached", "达到所在用量档位的月度消费封顶")];
const ANTHROPIC_QUOTA_PHRASES: Phrases = &[
    ("credit balance is too low", "credit_balance_too_low", "预付余额用完"),
    ("reached your specified", "spend_limit_reached", "达到自设的消费上限"),
];
const ZHIPU_QUOTA: Codes = &[
    ("1113", "账户欠费或余额不足，也没有可用资源包"),
    ("1308", "达到时间窗口的用量上限，到重置时间后恢复"),
    ("1309", "GLM Coding Plan 套餐已到期"),
    ("1310", "达到每周或每月用量上限，到重置时间后恢复"),
    ("1313", "使用方式不符合公平使用策略，请求频率被平台限制"),
    ("1314", "企业套餐已失效"),
    ("1316", "达到 5 小时用量上限，且主账号余额不足"),
    ("1317", "达到 7 天用量上限，且主账号余额不足"),
    ("1318", "达到 5 小时用量上限，且子账号月消费已到上限"),
    ("1319", "达到 7 天用量上限，且子账号月消费已到上限"),
    ("1320", "达到 5 小时用量上限，且企业级月消费已到上限"),
    ("1321", "达到 7 天用量上限，且企业级月消费已到上限"),
];
const ZHIPU_ACCESS: Codes = &[("1311", "这个 Key 的套餐不包含这个模型"), ("1315", "这个 Key 的类型不能调用这个接口或模型")];
const ZHIPU_MODEL: Codes = &[("1211", "模型不存在，模型名写错了")];
const ZHIPU_CONTENT: Codes = &[("1301", "输入或生成内容被判定可能不安全或敏感，被拦截")];
const QWEN_QUOTA: Codes = &[
    ("CommodityNotPurchased", "业务空间还没订购"),
    ("PrepaidBillOverdue", "业务空间预付费账单已到期"),
    ("PostpaidBillOverdue", "后付费的模型推理商品已失效"),
    ("BudgetLimitExceeded", "预算管理里设的预算用完"),
    ("Arrearage", "阿里云账号欠费"),
    ("AllocationQuota.FreeTierOnly", "免费额度已用完，且开了「免费额度用完即停」"),
];
const QWEN_QUOTA_PHRASES: Phrases = &[
    ("hour allocated quota exceeded", "hour allocated quota exceeded", "Coding Plan 5 小时额度用完"),
    ("week allocated quota exceeded", "week allocated quota exceeded", "Coding Plan 周额度用完"),
    ("month allocated quota exceeded", "month allocated quota exceeded", "Coding Plan 月额度用完"),
    ("usage allocated quota exceeded", "usage allocated quota exceeded", "Coding Plan 短时用量过高被限制，约一小时后恢复"),
];
const OPENCODE_QUOTA_PHRASES: Phrases = &[("policy budget exceeded", "policy_budget_exceeded", "工作区预算用完")];
const FREE_TIER_PHRASES: &[&str] = &["free tier", "free quota", "free allocated", "free trial", "quota exhausted", "免费额度"];
/// 各家独有的码，不看地址。
const MODEL: Codes = &[
    ("model_not_found", "模型不存在，或这个 Key 没有权限用它"),
    ("not_found_error", "请求的模型或接口不存在"),
    ("ModelNotFound", "模型不存在、名字写错、在这个地域不可用或没开通"),
    ("model_not_supported", "这个模型不支持 OpenAI 兼容方式调用"),
    ("WorkSpaceNotFound", "接口地址里的业务空间不存在"),
    ("Endpoint.AccessDenied", "调用端点被拒，多半是这个模型版本已下线"),
];
const MODEL_MISSING_PHRASES: &[&str] = &[
    "not activated", "has not been activated", "not been opened", "未开通", "model not exist", "model does not exist",
    "model not found", "does not exist or you do not have access",
];
const REGION: Codes = &[("unsupported_country_region_territory", "所在国家或地区不受支持")];
const REGION_PHRASES: &[&str] = &[
    "country, region, or territory not supported", "unsupported_country_region_territory", "unsupported region",
    "not available in your region",
];
const CONTENT: Codes = &[
    ("DataInspectionFailed", "输入或输出被阿里云内容安全拦截"),
    ("data_inspection_failed", "输入或输出被阿里云内容安全拦截"),
    ("FaqRuleBlocked", "命中 FAQ 规则干预被拦截"),
    ("invalid_prompt", "提示词被判为不合规"),
    ("bio_policy", "触发生物安全策略被拦截"),
    ("misalignment_policy_violation", "触发安全审查被拦截"),
];

fn reason_of(codes: Codes, code: &str) -> Option<&'static str> {
    codes.iter().find(|(known, _)| *known == code).map(|(_, reason)| *reason)
}

/// 按地址认服务商；自建、中转的是空串，只用各家独有的码判断。
fn provider_of(url: &str) -> &'static str {
    let host = Url::parse(url).map(|url| url.host()).unwrap_or_default();
    let under = |name: &str| host.strip_suffix(name).is_some_and(|rest| rest.is_empty() || rest.ends_with('.'));
    match &*host {
        "api.openai.com" => "openai",
        "api.anthropic.com" => "anthropic",
        _ if host.ends_with("bigmodel.cn") || under("z.ai") => "zhipu",
        _ if host.contains("dashscope") && (host.ends_with("aliyuncs.com") || host.ends_with("aliyun.com")) => "qwen",
        _ if under("opencode.ai") => "opencode",
        _ => "",
    }
}

/// 响应体里写明的码和说明，认 `{"error": {…}}` 和顶层的。
#[derive(Default)]
pub(crate) struct ErrorFields {
    pub codes: Vec<String>,
    pub message: String,
    /// Anthropic 的 `error.details.error_code`，比外面的准。
    detail: String,
}

impl ErrorFields {
    /// `bools`：true、false 当不当码。
    pub fn read(body: &Value, bools: bool) -> Self {
        let mut out = Self::default();
        if body.as_object().is_none() {
            return out;
        }
        let error = &body["error"];
        for place in [error, body].into_iter().filter(|place| place.as_object().is_some()) {
            for value in [&place["code"], &place["type"]] {
                let is_code = !value.is_null() && value.as_str() != Some("") && value.as_array().is_none() && value.as_object().is_none();
                if is_code && (bools || value.as_bool().is_none()) {
                    out.codes.push(strip(&str(value)).to_owned());
                }
            }
            if out.message.is_empty() {
                out.message = place["message"].as_str().unwrap_or_default().to_owned();
            }
            if out.detail.is_empty() && truthy(&place["details"]["error_code"]) {
                out.detail = strip(&str_or_empty(&place["details"]["error_code"])).to_owned();
            }
        }
        if out.message.is_empty() {
            out.message = error.as_str().unwrap_or_default().to_owned();
        }
        out
    }
}

/// 一次 4xx 是不是重试没用。`header` 按名字（小写）取响应头，没有的是空串。
pub fn classify_rejection(status: i64, body: &str, url: &str, header: impl Fn(&str) -> String) -> Option<Rejection> {
    use RejectionKind::*;
    if !(400..500).contains(&status) {
        return None;
    }
    let provider = provider_of(url);
    let fields = ErrorFields::read(&retainpdf_json::parse(body).unwrap_or_default(), true);
    let text = format!("{}\n{body}", fields.message).to_lowercase();
    let says = |phrases: &[&str]| phrases.iter().any(|phrase| text.contains(phrase));
    let or = |other: &'static str| if provider.is_empty() { other } else { provider };
    let hit = |kind, provider: &str, code: &str, reason| {
        Some(Rejection { kind, provider: provider.into(), code: code.into(), reason, http_status: Some(status) })
    };
    let codes = || fields.codes.iter().map(String::as_str);
    let by_code = |kind, provider: &str, known: Codes| {
        codes().find_map(|code| hit(kind, provider, code, reason_of(known, code)?))
    };
    let by_phrase = |provider: &str, known: Phrases| {
        known.iter().find(|(phrase, ..)| text.contains(phrase)).and_then(|(_, code, reason)| hit(Quota, provider, code, reason))
    };
    // 同一张响应里有几个码时，先出现的码说了算
    let first_of = |choices: [(RejectionKind, Codes); 2]| {
        codes().find_map(|code| choices.iter().find_map(|(kind, known)| hit(*kind, provider, code, reason_of(known, code)?)))
    };

    if provider == "zhipu" {
        if let found @ Some(_) = first_of([(Content, ZHIPU_CONTENT), (Model, ZHIPU_MODEL)]) {
            return found;
        }
    }
    if let found @ Some(_) = by_code(Content, provider, CONTENT) {
        return found;
    }
    if status == 403 {
        let phrase = || says(REGION_PHRASES).then(|| hit(Region, or("openai"), "unsupported_region", "所在国家或地区不受支持"))?;
        if let found @ Some(_) = by_code(Region, or("openai"), REGION).or_else(phrase) {
            return found;
        }
    }
    for code in codes() {
        if let Some(reason) = reason_of(MODEL, code) {
            return hit(Model, provider, code, reason);
        }
        // 笼统的参数错，说了模型没开通才算
        if code == "invalid_parameter_error" && says(MODEL_MISSING_PHRASES) {
            return hit(Model, or("qwen"), code, "模型还没在百炼模型市场开通");
        }
    }

    if let Some(reason) = reason_of(ANTHROPIC_QUOTA, &fields.detail) {
        return hit(Quota, "anthropic", &fields.detail, reason);
    }
    if fields.detail == "ramp_limit_exceeded" {
        return None;
    }
    if provider == "zhipu" {
        if let found @ Some(_) = first_of([(Access, ZHIPU_ACCESS), (Quota, ZHIPU_QUOTA)]) {
            return found;
        }
    }
    if let found @ Some(_) = by_code(Quota, "qwen", QWEN_QUOTA).or_else(|| by_phrase("qwen", QWEN_QUOTA_PHRASES)) {
        return found;
    }
    for code in codes() {
        // 百炼的 insufficient_quota 是每分钟 token 限流，说免费额度用完的才是额度
        if code == "Throttling.AllocationQuota" || (provider == "qwen" && code == "insufficient_quota") {
            return if says(FREE_TIER_PHRASES) { hit(Quota, "qwen", code, "免费额度用完") } else { None };
        }
        if let Some(reason) = reason_of(OPENAI_QUOTA, code) {
            return hit(Quota, or("openai"), code, reason);
        }
    }
    if let found @ Some(_) = by_phrase("opencode", OPENCODE_QUOTA_PHRASES) {
        return found;
    }
    match status {
        400 => by_phrase(or("anthropic"), ANTHROPIC_QUOTA_PHRASES),
        // 文档：限流的 429 带 retry-after，消费封顶的不带。同时在跑的请求太多也不带，那是等一等就好的
        429 if provider == "anthropic" && !says(&["concurrent requests"]) && strip(&header("retry-after")).is_empty() => {
            hit(Quota, provider, "429_without_retry_after", "429 没有 retry-after（消费封顶）")
        }
        // 对话接口回 404，不是模型名写错就是接口地址写错，每个块都会一样被拒
        404 => hit(Model, provider, "http_404", "模型或接口地址不存在"),
        _ => None,
    }
}

/// 翻译 agent 自己发的请求用：（`quota`、`auth`、`model`、`region`、`content`，说明）。
pub fn classify_for_agent(status: i64, body: &str, url: &str, header: impl Fn(&str) -> String) -> Option<(&'static str, String)> {
    let rejection = classify_rejection(status, body, url, header)?;
    let kind = match rejection.kind {
        RejectionKind::Quota => "quota",
        RejectionKind::Access => "auth",
        RejectionKind::Model => "model",
        RejectionKind::Region => "region",
        RejectionKind::Content => "content",
    };
    Some((kind, rejection.describe()))
}

/// 单次请求太长（400、413）：同样的请求再发也一样，拆小了再发。返回认出的码。
pub(crate) fn too_long_code(status: i64, body: &str) -> Option<String> {
    if !matches!(status, 400 | 413) {
        return None;
    }
    // 千问那个码字面是参数不对，多半是输入超长
    const CODES: [&str; 4] = ["context_length_exceeded", "request_too_large", "1261", "InternalError.Algo.InvalidParameter"];
    const PHRASES: [(&str, &str); 6] = [
        ("prompt is too long", "prompt_too_long"),
        ("exceed context limit", "prompt_too_long"),
        ("maximum context length", "context_length_exceeded"),
        ("context_length_exceeded", "context_length_exceeded"),
        ("range of input length", "input_length_out_of_range"),
        ("input is too long", "input_too_long"),
    ];
    let fields = ErrorFields::read(&retainpdf_json::parse(body).unwrap_or_default(), false);
    let text = format!("{}\n{body}", fields.message).to_lowercase();
    let by_code = fields.codes.into_iter().find(|code| CODES.contains(&&**code));
    let by_phrase = || PHRASES.iter().find(|(phrase, _)| text.contains(phrase)).map(|(_, code)| (*code).to_owned());
    by_code.or_else(by_phrase).or_else(|| (status == 413).then(|| "http_413".into()))
}

/// 200 但没写完：半截译文不收。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum IncompleteKind {
    Truncated,
    ContentFilter,
    Interrupted,
    Other,
}

impl IncompleteKind {
    pub fn name(self) -> &'static str {
        match self {
            Self::Truncated => "truncated",
            Self::ContentFilter => "content_filter",
            Self::Interrupted => "interrupted",
            Self::Other => "incomplete",
        }
    }

    pub(crate) fn label(self) -> &'static str {
        match self {
            Self::Truncated => "输出到上限被截断",
            Self::ContentFilter => "被内容过滤中止",
            Self::Interrupted => "服务商中途停止生成",
            Self::Other => "回答没有写完",
        }
    }

    /// Chat Completions 的 `finish_reason`，含智谱、DeepSeek 自己加的。
    pub(crate) fn of_finish_reason(reason: &str) -> Option<Self> {
        Some(match reason {
            "length" | "model_context_window_exceeded" => Self::Truncated,
            "content_filter" | "sensitive" => Self::ContentFilter,
            "insufficient_system_resource" | "network_error" => Self::Interrupted,
            _ => return None,
        })
    }

    fn of_stop_reason(reason: &str) -> Option<Self> {
        Some(match reason {
            "max_tokens" | "model_context_window_exceeded" => Self::Truncated,
            "refusal" => Self::ContentFilter,
            _ => return None,
        })
    }
}

/// 回答为什么没写完，和已经写出来的半截。
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Incomplete {
    pub kind: IncompleteKind,
    pub field: &'static str,
    pub reason: String,
    /// 批量翻译从里面捡已经写完的块。
    pub partial: String,
}

impl Incomplete {
    pub(crate) fn chat(finish_reason: &str, partial: String) -> Option<Self> {
        let reason = strip(finish_reason);
        Some(Self { kind: IncompleteKind::of_finish_reason(reason)?, field: "finish_reason", reason: reason.into(), partial })
    }

    pub(crate) fn responses(reply: &Value, partial: String) -> Option<Self> {
        if str_or_empty(&reply["status"]) != "incomplete" {
            return None;
        }
        let reason = str_or_empty(&reply["incomplete_details"]["reason"]);
        let kind = match &*reason {
            "max_output_tokens" => IncompleteKind::Truncated,
            "content_filter" => IncompleteKind::ContentFilter,
            _ => IncompleteKind::Other,
        };
        let reason = if reason.is_empty() { "unknown".into() } else { reason.into_owned() };
        Some(Self { kind, field: "incomplete_details.reason", reason, partial })
    }

    pub(crate) fn anthropic(reply: &Value, partial: String) -> Option<Self> {
        let reason = str_or_empty(&reply["stop_reason"]);
        let reason = strip(&reason);
        Some(Self { kind: IncompleteKind::of_stop_reason(reason)?, field: "stop_reason", reason: reason.into(), partial })
    }
}
