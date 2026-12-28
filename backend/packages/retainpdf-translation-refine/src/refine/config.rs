//! 精修的设置：渲染任务的 `params.refine`，加上翻译模型的连接。
use retainpdf_json::{object, Value};
use retainpdf_py::{int, str_or_empty, strip, Result};
use retainpdf_stage_base::secrets::resolve_credential_ref;
use retainpdf_translation_workflow::engine::{Endpoint, Request};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Mode {
    Off,
    /// 只挑错，不动译文。
    ReviewOnly,
    ReviewAndFix,
    /// 编辑部：主编分流、多轮、有台账。
    Editorial,
}

impl Mode {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Off => "off",
            Self::ReviewOnly => "review_only",
            Self::ReviewAndFix => "review_and_fix",
            Self::Editorial => "editorial",
        }
    }

    pub fn applies_fixes(self) -> bool {
        matches!(self, Self::ReviewAndFix | Self::Editorial)
    }
}

/// 一个模型的连接。`credential` 是 `env:<变量名>`，不是 Key 本身。
pub struct Model {
    pub name: String,
    pub base_url: String,
    pub credential: String,
    pub protocol: String,
    pub thinking: String,
}

pub struct Config {
    pub mode: Mode,
    /// 用户点的，不是跟着渲染自动跑的：精修过也再跑一次。
    pub is_manual: bool,
    /// 从 1 数；`None` 不限。
    pub start_page: Option<i64>,
    pub end_page: Option<i64>,
    /// 0 不限。
    pub max_items: usize,
    pub max_tokens: i64,
    pub translator: Model,
    /// 没填的项是空的，看 [`Config::reviewer`]。
    pub reviewer: Model,
}

impl Config {
    /// 认不出的值当没填，不报错。
    pub fn read(config: &Value) -> Self {
        let text = |key: &str| strip(&str_or_empty(&config[key])).to_owned();
        let or = |text: String, default: &str| if text.is_empty() { default.into() } else { text };
        let model = |prefix: &str| Model {
            name: text(&format!("{prefix}model")),
            base_url: text(&format!("{prefix}base_url")),
            credential: text(&format!("{prefix}credential_ref")),
            protocol: text(&format!("{prefix}api_protocol")),
            thinking: text(&format!("{prefix}thinking")),
        };
        let translator = model("");
        Self {
            mode: match text("mode").to_lowercase().as_str() {
                "review_only" => Mode::ReviewOnly,
                "review_and_fix" => Mode::ReviewAndFix,
                "editorial" => Mode::Editorial,
                _ => Mode::Off,
            },
            is_manual: text("trigger").to_lowercase() == "manual",
            start_page: number(&config["start_page"]).filter(|page| *page > 0),
            end_page: number(&config["end_page"]).filter(|page| *page > 0),
            max_items: number(&config["max_items"]).unwrap_or(0).max(0) as usize,
            max_tokens: number(&config["max_tokens"]).unwrap_or(0).max(0),
            translator: Model { protocol: or(translator.protocol, "openai"), thinking: or(translator.thinking, "auto"), ..translator },
            reviewer: model("reviewer_"),
        }
    }

    pub fn has_page(&self, page: i64) -> bool {
        self.start_page.is_none_or(|start| page >= start) && self.end_page.is_none_or(|end| page <= end)
    }

    /// 审校、修改各用哪个模型。
    pub(crate) fn connections(&self) -> Result<(Connection, Connection)> {
        let endpoint = |model: &Model| -> Result<_> {
            Ok(Endpoint { model: model.name.clone(), base_url: model.base_url.clone(), api_key: resolve_credential_ref(&model.credential)? })
        };
        let request = Request { translator: endpoint(&self.translator)?, reviewer: endpoint(&self.reviewer)?, ..Default::default() };
        let (own, main) = (&self.reviewer, &self.translator);
        let reviewer = request.reviewer();
        let or = |own: &String, main: &String| if own.is_empty() { main.clone() } else { own.clone() };
        Ok((
            Connection {
                is_inherited: reviewer.is_none(),
                to: reviewer.unwrap_or_else(|| request.translator.clone()),
                protocol: or(&own.protocol, &main.protocol),
                thinking: or(&own.thinking, &main.thinking),
            },
            Connection { is_inherited: false, to: request.translator, protocol: main.protocol.clone(), thinking: main.thinking.clone() },
        ))
    }
}

fn number(value: &Value) -> Option<i64> {
    let value = if value.as_bool().is_some() { return None } else { int(value).ok()? };
    // 大到装不下的当最大的数。
    Some(value.as_i64().unwrap_or(i64::MAX))
}

/// 发请求用的一份连接。
#[derive(Clone)]
pub(crate) struct Connection {
    pub to: Endpoint,
    /// 审校没另配，用的是翻译的。
    pub is_inherited: bool,
    pub protocol: String,
    pub thinking: String,
}

impl Connection {
    /// 没有 Key 或没有模型名就问不了。
    pub fn is_usable(&self) -> bool {
        !self.to.api_key.is_empty() && !self.to.model.is_empty()
    }

    /// 写进报告的，没有 Key。
    pub fn to_json(&self) -> Value {
        object! {
            "model" => self.to.model.as_str(),
            "base_url" => self.to.base_url.as_str(),
            "inherited" => self.is_inherited,
            "api_protocol" => self.protocol.as_str(),
            "thinking" => self.thinking.as_str(),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_reviewer_uses_the_translators_settings_where_it_has_none() {
        let read = |thinking: &str| {
            let config = object! {
                "model" => "m", "base_url" => "https://x.test/v1", "api_protocol" => "anthropic", "thinking" => "off",
                "reviewer_thinking" => thinking,
            };
            Config::read(&config).connections().unwrap()
        };
        let shown = |to: &Connection| (to.to.model.clone(), to.is_inherited, to.protocol.clone(), to.thinking.clone());
        let expected = |is_inherited, thinking: &str| ("m".to_owned(), is_inherited, "anthropic".to_owned(), thinking.to_owned());
        let (reviewer, fixer) = read("");
        assert_eq!((shown(&reviewer), shown(&fixer)), (expected(true, "off"), expected(false, "off")));
        let (reviewer, fixer) = read("high");
        assert_eq!((shown(&reviewer), shown(&fixer)), (expected(true, "high"), expected(false, "off")));
    }
}
