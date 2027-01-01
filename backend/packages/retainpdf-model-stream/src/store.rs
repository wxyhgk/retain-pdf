//! 记在本地的小 JSON 文件。几个 agent 同时写，后写的赢。
use crate::wire::random_hex;
use retainpdf_json::{parse, to_string, Object, Style, Value};
use std::io::Write as _;
use std::path::Path;

/// 文件里 `key` 那一项；读不了、不是对象是空的。
pub fn read_object(path: &str, key: &str) -> Object {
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
pub fn last_entries(entries: Object, count: usize) -> Object {
    let skip = entries.len().saturating_sub(count);
    entries.into_iter().skip(skip).collect()
}

/// 写进同目录的临时文件再换名，别的进程读到的总是完整的。
pub fn save(path: &str, data: &Value, style: &Style) -> std::io::Result<()> {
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
