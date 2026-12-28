//! 问服务商的接口拿思考档位。能报的三家：Anthropic（`/v1/models/{模型}`）、OpenRouter（`/api/v1/models`）、
//! Ollama（`/api/show`，只在像它的地址上问）。别的接口里没有这一项，不白问。
//! 结果按连接缓存在记档位的文件旁边：问到的一天，没问到的一小时。
use crate::http::{Http, Request};
use crate::py::{self, strip, Py};
use crate::stream::fetch_json;
use crate::text::{quote, Url};
use crate::thinking_choice::{last_entries, read_object, save};
use crate::wire::{self, Protocol, ThinkingMenu};
use crate::Result;
use retainpdf_json::{object, to_string, Object, Style, Value};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

const TIMEOUT: Duration = Duration::from_secs(4);
const FOUND_TTL: i64 = 24 * 3600;
const MISSED_TTL: i64 = 3600;
const MAX_ENTRIES: usize = 200;

pub(crate) enum Answer {
    Unknown,
    /// 接口明说这个模型不思考。
    NoThinking,
    Menu(ThinkingMenu),
}

fn spec(levels: Vec<Value>) -> Value {
    object! { "levels" => levels }
}

fn level(value: &str, fields: Vec<Value>) -> Value {
    object! { "value" => value, "fields" => fields }
}

fn supported(holder: &Value, key: &str) -> bool {
    py::truthy(&holder[key]["supported"])
}

/// 模型的 `capabilities` → 档位；没有这一项（中转不转）是 `None`。
fn anthropic_spec(capabilities: &Value) -> Option<Value> {
    capabilities.as_object()?;
    let thinking = &capabilities["thinking"];
    if thinking.as_object().is_some_and(|thinking| !thinking.is_empty()) && !py::truthy(&thinking["supported"]) {
        return Some(spec(vec![]));
    }
    let adaptive = supported(&thinking["types"], "adaptive");
    let effort_field = |effort: &str| object! { "output_config" => object! { "effort" => effort } };
    let mut levels = Vec::new();
    if supported(&thinking["types"], "disabled") {
        levels.push(level("off", vec![object! { "thinking" => object! { "type" => "disabled" } }]));
    } else if !adaptive {
        // 旧模型：不发思考字段就不思考
        levels.push(level("off", vec![]));
    }
    if py::truthy(&capabilities["effort"]["supported"]) {
        for effort in ["low", "medium", "high", "xhigh", "max"] {
            if supported(&capabilities["effort"], effort) {
                let mut fields = Vec::new();
                if adaptive {
                    let kind = object! { "type" => "adaptive" };
                    fields.push(object! { "thinking" => kind, "output_config" => object! { "effort" => effort } });
                }
                fields.push(effort_field(effort));
                levels.push(level(effort, fields));
            }
        }
    } else if supported(&thinking["types"], "enabled") {
        for effort in ["low", "medium", "high", "max"] {
            let kind = object! { "type" => "enabled", "budget_tokens" => wire::budget(effort) };
            levels.push(level(effort, vec![object! { "thinking" => kind }]));
        }
    }
    Some(spec(levels))
}

fn openrouter_spec(models: &Value, model: &str) -> Option<Value> {
    let entry = models.as_array()?.iter().find(|item| item["id"].as_str() == Some(model))?;
    let Some(reasoning) = entry["reasoning"].as_object() else { return Some(spec(vec![])) };
    let get = |key: &str| reasoning.get(key).unwrap_or(&Value::Null);
    let field = |key: &str, value: Value| object! { "reasoning" => object! { key => value } };
    let mut levels = Vec::new();
    if !py::truthy(get("mandatory")) {
        levels.push(level("off", vec![field("effort", "none".into()), field("enabled", false.into())]));
    }
    if !reasoning.contains_key("supported_efforts") {
        levels.push(level("on", vec![field("enabled", true.into())]));
    } else {
        let efforts: Vec<String> = match get("supported_efforts") {
            // 接口给的是从强到弱
            Value::Array(efforts) => efforts.iter().rev().map(|effort| py::str(effort).into_owned()).filter(|effort| wire::is_grade(effort)).collect(),
            _ => ["low", "medium", "high"].map(str::to_owned).into(),
        };
        levels.extend(efforts.iter().map(|effort| level(effort, vec![field("effort", effort.as_str().into())])));
    }
    let default = py::str_or_empty(get("default_effort"));
    let has = |value: &str| levels.iter().any(|level| level["value"].as_str() == Some(value));
    let auto = if get("default_enabled").as_bool() == Some(false) || default == "none" {
        "off"
    } else if has(&default) {
        &default
    } else if has("on") {
        "on"
    } else if has("medium") {
        "medium"
    } else {
        levels.last()?["value"].as_str()?
    };
    let auto = Value::from(auto);
    Some(object! { "levels" => levels, "auto" => auto })
}

/// 模型没写 `thinking` 是 `None`。
fn ollama_spec(show: &Value, responses: bool) -> Option<Value> {
    let thinking = &show["thinking"];
    let values = thinking["values"].as_array()?;
    let fields = |effort: &str| {
        vec![if responses { object! { "reasoning" => object! { "effort" => effort } } } else { object! { "reasoning_effort" => effort } }]
    };
    let has = |on: bool| values.iter().any(|value| py::eq(value, &on.into()));
    let mut levels = Vec::new();
    if has(false) {
        levels.push(level("off", fields("none")));
    }
    let named: Vec<&str> = values.iter().filter_map(Value::as_str).filter(|value| !strip(value).is_empty()).collect();
    levels.extend(named.iter().map(|value| level(value, fields(value))));
    if named.is_empty() && has(true) {
        // 只有开关的模型：认得的 effort 都当成开
        levels.push(level("on", fields("high")));
    }
    let auto = match &thinking["default"] {
        Value::Bool(true) => named.last().copied().unwrap_or("on").to_owned(),
        Value::Bool(false) => "off".into(),
        default => py::str_or_empty(default).into_owned(),
    };
    Some(object! { "levels" => levels, "auto" => auto })
}

fn looks_like_ollama(base_url: &str) -> bool {
    Url::parse(base_url).is_ok_and(|url| url.port().is_ok_and(|port| port == Some(11434) || url.host().contains("ollama")))
}

/// 问一次：档位和来源。出错当没问到。
fn ask(http: &dyn Http, protocol: Protocol, base_url: &str, model: &str, api_key: &str) -> (Option<Value>, &'static str) {
    let send = |method, url: String, headers, body: Option<Value>| {
        let body = body.map(|body| to_string(&body, &Style::default()).into_bytes());
        fetch_json(http, &Request { method, url, headers, body, connect_timeout: TIMEOUT, read_timeout: TIMEOUT, direct: false })
    };
    let bearer = || match api_key {
        "" => vec![],
        key => vec![("Authorization", format!("Bearer {key}"))],
    };
    let host = crate::text::hostname(base_url);
    let found: Result<_> = (|| {
        if protocol == Protocol::Anthropic {
            let url = format!("{}/models/{}", wire::anthropic_base(base_url), quote(model));
            let (status, reply) = send("GET", url, wire::anthropic_headers(api_key), None)?;
            let found = if status == 200 { anthropic_spec(reply.field("capabilities")?) } else { None };
            return Ok((found, "api:anthropic"));
        }
        let silent = ["api.openai.com", "dashscope.aliyuncs.com", "api.deepseek.com", "open.bigmodel.cn"];
        if base_url.is_empty() || silent.contains(&&*host) {
            return Ok((None, ""));
        }
        let url = Url::parse(base_url)?;
        if host == "openrouter.ai" {
            let scheme = if url.scheme.is_empty() { "https" } else { &url.scheme };
            let (status, reply) = send("GET", format!("{scheme}://{}/api/v1/models", url.netloc), bearer(), None)?;
            let found = if status == 200 { openrouter_spec(reply.field("data")?, model) } else { None };
            return Ok((found, "api:openrouter"));
        }
        if looks_like_ollama(base_url) {
            let path = url.path.trim_end_matches('/');
            let path = path.strip_suffix("/v1").unwrap_or(path);
            let mut headers = vec![("Content-Type", "application/json".to_owned())];
            headers.extend(bearer());
            let address = format!("{}://{}{path}/api/show", url.scheme, url.netloc);
            let (status, reply) = send("POST", address, headers, Some(object! { "model" => model }))?;
            let found = if status == 200 { ollama_spec(&reply, protocol == Protocol::Responses) } else { None };
            return Ok((found, "api:ollama"));
        }
        Ok((None, ""))
    })();
    found.unwrap_or((None, ""))
}

/// 缓存文件：和记档位的文件同目录；没有那个文件就不缓存。
pub(crate) fn cache_path(choice_file: &str) -> String {
    if choice_file.is_empty() {
        return String::new();
    }
    std::path::Path::new(choice_file).with_file_name("thinking-capabilities.json").to_string_lossy().into_owned()
}

pub(crate) fn provider_menu(
    http: &dyn Http, protocol: Protocol, base_url: &str, model: &str, api_key: &str, cache_file: &str,
) -> Answer {
    let key = [protocol.name(), strip(base_url).trim_end_matches('/'), strip(model)].join("|");
    let now = SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_secs_f64();
    let mut entries = if cache_file.is_empty() { Object::new() } else { read_object(cache_file, "entries") };
    let number = |value: &Value| py::float_or_zero(value).unwrap_or(0.0);
    let cached = entries.get(&key).filter(|cached| cached.as_object().is_some() && now - number(&cached["at"]) < number(&cached["ttl"]));
    let (spec, source) = match cached {
        Some(cached) => (cached["spec"].clone(), py::str_or_empty(&cached["source"]).into_owned()),
        None => {
            let (spec, source) = ask(http, protocol, base_url, model, api_key);
            let ttl = if spec.is_some() { FOUND_TTL } else { MISSED_TTL };
            let spec = spec.unwrap_or(Value::Null);
            if !cache_file.is_empty() {
                entries.remove(&key);
                entries.insert(&*key, object! { "at" => now, "ttl" => ttl, "spec" => spec.clone(), "source" => source });
                let data = object! { "version" => 1, "entries" => last_entries(entries, MAX_ENTRIES) };
                // 写不了就下次再问
                let _ = save(cache_file, &data, &Style { separators: Style::COMPACT, ..Style::utf8(None) });
            }
            (spec, source.to_owned())
        }
    };
    if spec.is_null() {
        return Answer::Unknown;
    }
    if !py::truthy(&spec["levels"]) {
        return Answer::NoThinking;
    }
    match wire::menu_from_spec(&spec, &source, py::truthy(&spec["guessed"])) {
        Ok(Some(menu)) => Answer::Menu(menu),
        // 只有一档，没得选：和没问到一样
        _ => Answer::Unknown,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use retainpdf_json::array;

    fn yes(keys: &[&str]) -> Value {
        keys.iter().map(|key| (*key, object! { "supported" => true })).collect::<Object>().into()
    }

    fn values(spec: &Value) -> Vec<&str> {
        spec["levels"].as_array().unwrap().iter().filter_map(|level| level["value"].as_str()).collect()
    }

    #[test]
    fn anthropic_capabilities() {
        assert_eq!(anthropic_spec(&Value::Null), None);
        assert_eq!(anthropic_spec(&object! { "thinking" => object! { "supported" => false } }), Some(spec(vec![])));
        let mut effort = yes(&["low", "high", "max"]);
        effort.set("supported", true).unwrap();
        let new = object! { "thinking" => object! { "supported" => true, "types" => yes(&["adaptive"]) }, "effort" => effort };
        let new = anthropic_spec(&new).unwrap();
        assert_eq!(values(&new), ["low", "high", "max"]);
        assert_eq!(new["levels"][0]["fields"][1], object! { "output_config" => object! { "effort" => "low" } });
        let old = anthropic_spec(&object! { "thinking" => object! { "supported" => true, "types" => yes(&["enabled"]) } }).unwrap();
        assert_eq!(values(&old), ["off", "low", "medium", "high", "max"]);
        assert_eq!(old["levels"][1]["fields"][0]["thinking"]["budget_tokens"], Value::from(2048));
    }

    #[test]
    fn openrouter_reasoning() {
        let models = array![
            object! { "id" => "plain" },
            object! { "id" => "graded", "reasoning" => object! { "supported_efforts" => array!["high", "low", "odd"], "default_effort" => "low" } },
            object! { "id" => "switch", "reasoning" => object! { "default_enabled" => false } },
            object! { "id" => "always", "reasoning" => object! { "mandatory" => true, "supported_efforts" => Value::Null } },
        ];
        assert_eq!(openrouter_spec(&models, "none"), None);
        assert_eq!(openrouter_spec(&models, "plain"), Some(spec(vec![])));
        let auto = |id| {
            let spec = openrouter_spec(&models, id).unwrap();
            (values(&spec).join(" "), spec["auto"].as_str().unwrap().to_owned())
        };
        assert_eq!(auto("graded"), ("off low high".into(), "low".into()));
        assert_eq!(auto("switch"), ("off on".into(), "off".into()));
        assert_eq!(auto("always"), ("low medium high".into(), "medium".into()));
    }

    #[test]
    fn ollama_thinking() {
        let show = |values: Value, default: Value| object! { "thinking" => object! { "values" => values, "default" => default } };
        assert_eq!(ollama_spec(&object! {}, false), None);
        let switch = ollama_spec(&show(array![false, true], true.into()), false).unwrap();
        assert_eq!((values(&switch), switch["auto"].as_str()), (vec!["off", "on"], Some("on")));
        assert_eq!(switch["levels"][1]["fields"][0], object! { "reasoning_effort" => "high" });
        let named = ollama_spec(&show(array!["low", "high"], "low".into()), true).unwrap();
        assert_eq!((values(&named), named["auto"].as_str()), (vec!["low", "high"], Some("low")));
        assert_eq!(named["levels"][0]["fields"][0], object! { "reasoning" => object! { "effort" => "low" } });
        assert!(looks_like_ollama("http://127.0.0.1:11434/v1") && looks_like_ollama("https://my-ollama.local/v1"));
        assert!(!looks_like_ollama("http://127.0.0.1:8000/v1"));
    }

    #[test]
    fn cache_sits_next_to_the_choice_file() {
        assert_eq!(cache_path("/data/ask/thinking-levels.json"), "/data/ask/thinking-capabilities.json");
        assert_eq!(cache_path(""), "");
    }
}
