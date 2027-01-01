//! 记住用户上次选的思考档位：`{"version": 1, "levels": {"<协议>|<地址>|<模型>": "<档位>"}}`。
//! 几个 agent 同时写，后写的赢；读不了、写不了都当没有，不影响提问。
use crate::py::strip;
use retainpdf_json::{object, Object, Style, Value};
use retainpdf_model_stream::store::{last_entries, read_object, save};

const MAX_ENTRIES: usize = 200;

pub(crate) fn connection_key(protocol: &str, base_url: &str, model: &str) -> String {
    let protocol = strip(protocol).to_lowercase();
    let protocol = if protocol.is_empty() { "openai" } else { &protocol };
    [protocol, strip(base_url).trim_end_matches('/'), strip(model)].join("|")
}

fn read(path: &str) -> Object {
    let mut levels = read_object(path, "levels");
    levels.retain(|_, value| value.as_str().is_some());
    levels
}

/// 记下的档位；没有是空串。
pub(crate) fn load(path: &str, key: &str) -> String {
    if path.is_empty() {
        return String::new();
    }
    read(path).get(key).and_then(Value::as_str).unwrap_or_default().to_owned()
}

pub(crate) fn remember(path: &str, key: &str, value: &str) {
    let mut levels = read(path);
    levels.remove(key);
    levels.insert(key, value);
    let data = object! { "version" => 1, "levels" => last_entries(levels, MAX_ENTRIES) };
    let _ = save(path, &data, &Style::utf8(Some(1)));
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::wire::random_hex;

    #[test]
    fn remembers_per_connection() {
        let folder = std::env::temp_dir().join(format!("ask-choice-{}", random_hex()));
        let path = folder.join("ask/thinking-levels.json").to_string_lossy().into_owned();
        let key = connection_key(" OpenAI ", "https://x.test/v1/ ", " m ");
        assert_eq!(key, "openai|https://x.test/v1|m");
        assert_eq!(connection_key("", "", "m"), "openai||m");
        assert_eq!(load(&path, &key), "");
        remember(&path, &key, "low");
        remember(&path, "other", "off");
        remember(&path, &key, "high");
        assert_eq!((load(&path, &key), load(&path, "other")), ("high".into(), "off".into()));
        let text = std::fs::read_to_string(&path).unwrap();
        assert_eq!(text, "{\n \"version\": 1,\n \"levels\": {\n  \"other\": \"off\",\n  \"openai|https://x.test/v1|m\": \"high\"\n }\n}");
        (0..250).for_each(|at| remember(&path, &at.to_string(), "on"));
        assert_eq!((load(&path, "249"), load(&path, "49"), read(&path).len()), ("on".into(), String::new(), 200));
        std::fs::write(&path, "[]").unwrap();
        assert_eq!(load(&path, &key), "");
        // 目录建不了也不出错
        remember(&format!("{path}/x/y.json"), &key, "low");
        assert_eq!(std::fs::read_dir(folder.join("ask")).unwrap().count(), 1);
        std::fs::remove_dir_all(folder).unwrap();
    }
}
