//! 记住用户上次选的思考档位：`{"version": 1, "levels": {"<协议>|<地址>|<模型>": "<档位>"}}`。
//! 几个 agent 同时写，后写的赢；读不了、写不了都当没有，不影响提问。
use crate::py::strip;
use crate::text::random_hex;
use retainpdf_json::{object, parse, to_string, Object, Style, Value};
use std::io::Write as _;
use std::path::Path;

const MAX_ENTRIES: usize = 200;

pub(crate) fn connection_key(protocol: &str, base_url: &str, model: &str) -> String {
    let protocol = strip(protocol).to_lowercase();
    let protocol = if protocol.is_empty() { "openai" } else { &protocol };
    [protocol, strip(base_url).trim_end_matches('/'), strip(model)].join("|")
}

/// 文件里 `key` 那一项；读不了、不是对象是空的。
pub(crate) fn read_object(path: &str, key: &str) -> Object {
    let text = std::fs::read_to_string(path).unwrap_or_default();
    match parse(&text) {
        Ok(Value::Object(mut data)) => match data.get_mut(key).map(Value::take) {
            Some(Value::Object(found)) => *found,
            _ => Object::new(),
        },
        _ => Object::new(),
    }
}

/// 只留最近的：按插入先后，刚写的在最后。
pub(crate) fn last_entries(entries: Object, count: usize) -> Object {
    let skip = entries.len().saturating_sub(count);
    entries.into_iter().skip(skip).collect()
}

/// 写进同目录的临时文件再换名，别的进程读到的总是完整的。
pub(crate) fn save(path: &str, data: &Value, style: &Style) -> std::io::Result<()> {
    let path = Path::new(path);
    let name = path.file_name().unwrap_or_default().to_string_lossy();
    let folder = path.parent().unwrap_or(Path::new(""));
    std::fs::create_dir_all(folder)?;
    let temporary = folder.join(format!(".{name}.{}.tmp", &random_hex()[..8]));
    let mut options = std::fs::OpenOptions::new();
    options.write(true).create_new(true);
    #[cfg(unix)]
    std::os::unix::fs::OpenOptionsExt::mode(&mut options, 0o600);
    let written = options.open(&temporary).and_then(|mut file| file.write_all(to_string(data, style).as_bytes()));
    let written = written.and_then(|()| std::fs::rename(&temporary, path));
    if written.is_err() {
        let _ = std::fs::remove_file(&temporary);
    }
    written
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
