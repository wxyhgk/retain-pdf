//! 一次请求发什么：地址、头、体；发之前的检查，和错误状态码怎么写成错误。
use crate::client::{Call, Client};
use crate::connections::Connection;
use crate::error::{Error, Result};
use retainpdf_model_wire::rejection::too_long_code;
use retainpdf_json::{object, to_string, Object, Style, Value};
use retainpdf_model_wire::{self as wire, Candidates, Headers, Protocol, Shape};
use retainpdf_net::{hostname, Response, Url};
use retainpdf_py::{self as py, squeeze, strip, Py};
use retainpdf_stage_base::error::Response as ErrorResponse;
use retainpdf_translation_core::hash::sha256;

/// 一次请求发什么；服务商不认哪个字段就改掉重拼。
pub(crate) struct Plan<'a> {
    pub call: &'a Call<'a>,
    pub protocol: Protocol,
    pub endpoint: String,
    pub headers: Headers,
    pub stream: bool,
    pub cache: bool,
    pub thinking: Candidates,
    /// 正在用第几组思考字段。
    pub thinking_at: usize,
    pub with_temperature: bool,
    /// 回答格式里的 `maxLength` 发不发。
    pub with_length_caps: bool,
    /// 服务商不认 `json_schema` 时换成 `json_object`。
    pub plain_json: bool,
    pub has_tried_plain_json: bool,
    pub body: Value,
}

impl<'a> Plan<'a> {
    pub fn new(client: &Client, call: &'a Call<'a>) -> Result<Self> {
        let connection = Connection { base_url: call.base_url, model: call.model, protocol: call.protocol, thinking: call.thinking };
        let profile = client.connections.resolve(connection);
        let (endpoint, headers) = match profile.protocol {
            Protocol::Anthropic => {
                (format!("{}/messages", wire::anthropic_base(call.base_url)), wire::anthropic_headers(call.api_key))
            }
            Protocol::Responses => {
                (wire::responses_url(call.base_url), wire::openai_headers(call.api_key, call.base_url, &client.session))
            }
            Protocol::OpenAi => (wire::chat_url(call.base_url), wire::openai_headers(call.api_key, call.base_url, &client.session)),
        };
        let thinking = wire::setting_candidates(profile.protocol, call.model, call.base_url, profile.thinking);
        // DeepSeek 不认 json_schema，不去挨那次 400
        let is_deepseek = wire::openai_base(call.base_url).to_lowercase().contains("api.deepseek.com")
            || strip(call.model).to_lowercase().starts_with("deepseek");
        let mut plan = Self {
            call,
            protocol: profile.protocol,
            endpoint,
            headers,
            stream: profile.protocol == Protocol::OpenAi && client.settings.stream,
            cache: client.settings.prompt_cache,
            thinking: client.connections.accepted_thinking(thinking, call.base_url, call.model),
            thinking_at: 0,
            with_temperature: client.connections.takes_temperature(call.base_url, call.model),
            with_length_caps: profile.protocol == Protocol::OpenAi
                && call.format.is_some_and(wire::has_length_caps)
                && client.connections.takes_length_caps(call.base_url, call.model),
            plain_json: is_deepseek,
            has_tried_plain_json: false,
            body: Value::Null,
        };
        plan.build()?;
        Ok(plan)
    }

    fn wants_schema(&self) -> bool {
        self.call.format.is_some_and(|format| format.label("type").is_ok_and(|kind| kind == "json_schema"))
    }

    pub fn can_try_plain_json(&self) -> bool {
        self.protocol != Protocol::Anthropic && !self.has_tried_plain_json && !self.plain_json && self.wants_schema()
    }

    pub fn build(&mut self) -> Result<()> {
        let call = self.call;
        let plain = object! { "type" => "json_object" };
        let uncapped = call.format.filter(|_| !self.with_length_caps).map(wire::without_length_caps);
        let own = uncapped.as_ref().or(call.format);
        let format = if self.plain_json && self.wants_schema() { Some(&plain) } else { own };
        let temperature = self.with_temperature.then_some(call.temperature);
        let fields = &self.thinking[self.thinking_at];
        let body = match self.protocol {
            Protocol::Anthropic => {
                let shape = Shape { format: own, requested: None, temperature };
                wire::anthropic_body(call.model, call.messages, fields, shape, self.cache)?
            }
            Protocol::Responses => {
                let shape = Shape { format, requested: own, temperature };
                wire::responses_body(call.model, &wire::merge_system(call.messages), fields, shape)?
            }
            Protocol::OpenAi => {
                let messages = wire::merge_system(call.messages);
                let mut body: Object = [("model", Value::from(call.model)), ("messages", messages.into())].into_iter().collect();
                if let Some(temperature) = temperature {
                    body.insert("temperature", temperature);
                }
                wire::extend(&mut body, fields);
                if self.stream {
                    body.insert("stream", true);
                    // 不要求就不给用量
                    body.insert("stream_options", object! { "include_usage" => true });
                }
                if let Some(format) = format {
                    body.insert("response_format", format.clone());
                }
                body
            }
        };
        self.body = body.into();
        Ok(())
    }

    /// 请求日志里的键：同样的请求再发一次，键一样。
    pub fn journal_key(&self) -> String {
        let what = object! { "endpoint" => self.endpoint.as_str(), "body" => self.body.clone() };
        sha256(to_string(&what, &Style { sort_keys: true, separators: Style::COMPACT, ..Style::utf8(None) }))
    }

    /// 发了什么，写进报错里；不含内容。
    fn meta(&self) -> String {
        let messages = self.call.messages;
        let chars: usize = messages.iter().filter_map(|it| wire::content_text(&it["content"]).ok()).map(|text| text.chars().count()).sum();
        let bytes = to_string(&self.body, &Style::utf8(None)).len();
        let (field, format) = match self.body["text"].get("format") {
            Some(format) if self.body.get("response_format").is_none() => ("text.format", format),
            _ => ("response_format", &self.body["response_format"]),
        };
        let kind = format["type"].as_str().filter(|kind| !kind.is_empty()).unwrap_or("none");
        let stream = if self.stream { "True" } else { "False" };
        format!(
            "model={} messages={} message_chars={chars} body_bytes={bytes} stream={stream} {field}={kind}",
            self.call.model,
            messages.len()
        )
    }

    /// 错误状态码 → 错误。`excerpt` 是正文读不出来时的说法。
    pub fn status_error(&self, response: Response, body: String, excerpt: Option<String>) -> Error {
        let or = |text: &str, other: &str| if text.is_empty() { other.to_owned() } else { text.to_owned() };
        let shown = excerpt.unwrap_or_else(|| {
            let text = squeeze(&body);
            let short = py::prefix(&text, 800);
            if short.len() < text.len() { format!("{short}...<truncated>") } else { or(&text, "<empty>") }
        });
        let message = format!(
            "{} Client Error: {} for url: {} | response_body={shown} | request_meta={}",
            response.status,
            or(&response.reason, "Error"),
            or(&response.url, "<unknown-url>"),
            self.meta(),
        );
        let status = response.status.into();
        let too_long = too_long_code(status, &body);
        let mut error = Error::http(
            message,
            Some(ErrorResponse { status: Some(status), url: response.url, headers: response.headers, body }),
        )
        .with_hint();
        if let (Some(code), None) = (too_long, error.rejection()) {
            let info = &mut error.info;
            info.kind = "UpstreamRequestTooLong".into();
            info.message += &format!(
                " | 单次请求太长（超过模型上下文或请求体上限）：不是配置错误；批量翻译会拆成单块再发，单块还太长就这一块保留原文（{code}）"
            );
            info.failure_summary = "单次请求太长，超过了模型的上下文或请求体上限".into();
            info.status_code = Some(status);
            info.provider_code = code;
        }
        error
    }
}

/// 第 `at` 个字，`\uNNNN` 的写法。
fn escaped(text: &str, at: usize) -> String {
    let code = text.chars().nth(at).map_or(0, u32::from);
    if code > 0xffff { format!("'\\U{code:08x}'") } else { format!("'\\u{code:04x}'") }
}

/// 地址、请求头写坏了的不发，也不重试。
pub(crate) fn check_request(url: &str, headers: &Headers) -> Result<()> {
    let parsed = Url::parse(url).map_err(|_| Error::new("InvalidURL", format!("Failed to parse: {url}")))?;
    let quoted = py::str_repr(url);
    if !matches!(&*parsed.scheme, "http" | "https") {
        // 「localhost:8000/v1」里冒号前面的会被当成协议名
        return Err(match url.contains(':') && !url.to_lowercase().starts_with("http") {
            true => Error::new("InvalidSchema", format!("No connection adapters were found for {quoted}")),
            false => {
                Error::new("MissingSchema", format!("Invalid URL {quoted}: No scheme supplied. Perhaps you meant https://{url}?"))
            }
        });
    }
    if hostname(url).is_empty() {
        return Err(Error::new("InvalidURL", format!("Invalid URL {quoted}: No host supplied")));
    }
    for (name, value) in headers {
        if value.contains(['\r', '\n']) {
            // Python 把值原样写进报错，这里不写：里面有密钥
            return Err(Error::new("InvalidHeader", format!("Invalid return character(s) in header value of {name}")));
        }
        let is_wide = |char: char| char > '\u{ff}';
        if let Some(start) = value.chars().position(is_wide) {
            let count = value.chars().skip(start).take_while(|char| is_wide(*char)).count();
            // 多半是 Key 里混进了中文
            let place = match count {
                1 => format!("character {} in position {start}", escaped(value, start)),
                _ => format!("characters in position {start}-{}", start + count - 1),
            };
            let message = format!("'latin-1' codec can't encode {place}: ordinal not in range(256)");
            return Err(Error::new("UnicodeEncodeError", message));
        }
    }
    Ok(())
}
