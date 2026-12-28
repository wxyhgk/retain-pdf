//! 本地 `.env` 目录里的密钥，和 stage spec 里 `credential_ref` 的解析（spec 不存真实 key，只写引用）。
use crate::{env, paths, Error, Result};
use retainpdf_py::{lines, read_text, strip};
use std::path::{Path, PathBuf};

/// `RETAIN_PDF_ENV_DIR`，默认是源码仓库的 `backend/pipeline/.env`。
fn env_dir() -> PathBuf {
    match env("RETAIN_PDF_ENV_DIR") {
        dir if dir.is_empty() => Path::new(env!("CARGO_MANIFEST_DIR")).join("../../pipeline/.env"),
        dir => paths::expand(&dir),
    }
}

/// 先后：直接给的 → 密钥文件里的 `名字=值` → 密钥文件里单独一行的值 → 环境变量。都没有是空串。
pub fn get_secret(explicit: &str, env_var: &str, env_file_name: &str) -> Result<String> {
    if !strip(explicit).is_empty() {
        return Ok(strip(explicit).to_owned());
    }
    let path = env_dir().join(env_file_name);
    if path.exists() {
        if let Some(secret) = find(&read_text(&path)?, env_var) {
            return Ok(secret);
        }
    }
    Ok(env(env_var))
}

fn find(text: &str, name: &str) -> Option<String> {
    let used = || lines(text).map(strip).filter(|line| !line.is_empty() && !line.starts_with('#'));
    // 同一个名字写了几次，后面的算数。
    let named = used().filter_map(|line| line.split_once('=')).filter(|(key, _)| strip(key) == name).last();
    let named = named.map(|(_, value)| strip(strip(value).trim_matches('"').trim_matches('\'')));
    let bare = || used().find(|line| !line.contains('='));
    named.filter(|value| !value.is_empty()).or_else(bare).map(str::to_owned)
}

/// 现在只支持 `env:<变量名>`；空的引用解析成空串。
pub fn resolve_credential_ref(reference: &str) -> Result<String> {
    let text = strip(reference);
    match text.strip_prefix("env:").map(strip) {
        _ if text.is_empty() => Ok(String::new()),
        Some("") => Err(Error::runtime("invalid credential_ref: missing env var name")),
        Some(name) => Ok(env(name)),
        None => Err(Error::runtime(format!("unsupported credential_ref: {reference}"))),
    }
}
