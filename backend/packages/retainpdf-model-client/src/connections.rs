//! 每个「地址 + 模型」用哪种协议、思考开多深，以及它拒过哪些字段。
//!
//! 一开始就拒过的后面不再带：一本书几百个请求，不能每个都先挨一次 400。
use retainpdf_stage_base::upstream::{llm_vendor_for_url, CUSTOM_VENDOR};
use retainpdf_json::{to_string, Object, Style};
use retainpdf_model_wire::{setting, Candidates, Protocol};
use retainpdf_py::strip;
use retainpdf_regex::regex;
use std::collections::{HashMap, HashSet};
use std::sync::{Mutex, MutexGuard, PoisonError};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Profile {
    pub protocol: Protocol,
    /// `auto`、`off`、`low`、`medium`、`high`、`max`
    pub thinking: &'static str,
}

type Key = (String, String);

fn key(base_url: &str, model: &str) -> Key {
    (strip(base_url).trim_end_matches('/').to_lowercase(), strip(model).to_lowercase())
}

#[derive(Default)]
struct State {
    profiles: HashMap<Key, Profile>,
    no_temperature: HashSet<Key>,
    no_length_caps: HashSet<Key>,
    /// 和那组字段的 JSON。
    no_thinking: HashSet<(Key, String)>,
}

/// 任务参数里的一个连接；协议、思考深度认不出的按默认。
#[derive(Clone, Copy, Debug, Default)]
pub struct Connection<'a> {
    pub base_url: &'a str,
    pub model: &'a str,
    pub protocol: &'a str,
    pub thinking: &'a str,
}

/// 一个进程一份。
#[derive(Default)]
pub struct Connections(Mutex<State>);

impl Connections {
    fn lock(&self) -> MutexGuard<'_, State> {
        self.0.lock().unwrap_or_else(PoisonError::into_inner)
    }

    /// 后登记的盖掉先登记的。
    pub fn register(&self, it: Connection) {
        let profile = Profile { protocol: Protocol::parse(it.protocol), thinking: setting(it.thinking) };
        self.lock().profiles.insert(key(it.base_url, it.model), profile);
    }

    /// 阶段开头调一次。审校没写的跟翻译一样；两个是同一个连接时只登记翻译，
    /// 不然审校的思考深度会盖掉翻译的（审校发请求时自己带）。
    pub fn register_stage(&self, translator: Connection, reviewer: Connection) {
        self.register(translator);
        let or = |own, other| if str::is_empty(own) { other } else { own };
        let reviewer = Connection {
            base_url: or(reviewer.base_url, translator.base_url),
            model: or(reviewer.model, translator.model),
            protocol: or(reviewer.protocol, translator.protocol),
            thinking: or(reviewer.thinking, translator.thinking),
        };
        if key(reviewer.base_url, reviewer.model) != key(translator.base_url, translator.model) {
            self.register(reviewer);
        }
    }

    pub fn registered(&self, base_url: &str, model: &str) -> Option<Profile> {
        self.lock().profiles.get(&key(base_url, model)).copied()
    }

    /// 写明的优先，再看登记的，都没有是 OpenAI Chat、自动思考。
    pub fn resolve(&self, it: Connection) -> Profile {
        let default = Profile { protocol: Protocol::OpenAi, thinking: "auto" };
        let registered = self.registered(it.base_url, it.model).unwrap_or(default);
        Profile {
            protocol: if it.protocol.is_empty() { registered.protocol } else { Protocol::parse(it.protocol) },
            thinking: if it.thinking.is_empty() { registered.thinking } else { setting(it.thinking) },
        }
    }

    pub(crate) fn takes_temperature(&self, base_url: &str, model: &str) -> bool {
        // 文档写明不收的，不等第一次 400：开头几路请求是同时发的，每一路都会先挨一次
        let documented = regex!("claude-(?:opus-5|opus-4-[78]|fable-5|haiku-5-5)");
        !documented.search(&model.to_lowercase()).is_ok_and(|found| found.is_some())
            && !self.lock().no_temperature.contains(&key(base_url, model))
    }

    /// 认不认回答格式里的 `maxLength`。自建的（vLLM 这类）认；大厂的严格格式未必，不去试。
    pub(crate) fn takes_length_caps(&self, base_url: &str, model: &str) -> bool {
        llm_vendor_for_url(base_url).is_ok_and(|vendor| vendor == CUSTOM_VENDOR)
            && !self.lock().no_length_caps.contains(&key(base_url, model))
    }

    pub(crate) fn reject_length_caps(&self, base_url: &str, model: &str) {
        self.lock().no_length_caps.insert(key(base_url, model));
    }

    pub(crate) fn reject_temperature(&self, base_url: &str, model: &str) {
        self.lock().no_temperature.insert(key(base_url, model));
    }

    pub(crate) fn reject_thinking(&self, base_url: &str, model: &str, fields: &Object) {
        if !fields.is_empty() {
            self.lock().no_thinking.insert((key(base_url, model), fields_key(fields)));
        }
    }

    /// 去掉拒过的；什么都不加的那一组总留着。
    pub(crate) fn accepted_thinking(&self, mut candidates: Candidates, base_url: &str, model: &str) -> Candidates {
        let state = self.lock();
        let key = key(base_url, model);
        candidates.retain(|fields| fields.is_empty() || !state.no_thinking.contains(&(key.clone(), fields_key(fields))));
        candidates
    }
}

fn fields_key(fields: &Object) -> String {
    to_string(&fields.clone().into(), &Style { sort_keys: true, ..Style::utf8(None) })
}
