//! 本地 `.env` 目录里的密钥，和 stage spec 里 `credential_ref` 的解析（spec 不存真实 key，只写引用）。
use crate::{env, paths, Error, Result};
use retainpdf_py::{lines, read_text, strip};
use std::path::{Path, PathBuf};

/// 找密钥文件的目录，先后算数：设了 `RETAIN_PDF_ENV_DIR` 只认它；没设是源码仓库的 `backend/.env`，
/// 再是以前放的 `backend/pipeline/.env`。
fn env_dirs(configured: &str, backend: &Path) -> Vec<PathBuf> {
    match configured {
        "" => [".env", "pipeline/.env"].map(|dir| backend.join(dir)).into(),
        dir => vec![paths::expand(dir)],
    }
}

/// 先后：直接给的 → 密钥文件里的 `名字=值` → 密钥文件里单独一行的值 → 环境变量。都没有是空串。
pub fn get_secret(explicit: &str, env_var: &str, env_file_name: &str) -> Result<String> {
    if !strip(explicit).is_empty() {
        return Ok(strip(explicit).to_owned());
    }
    let backend = Path::new(env!("CARGO_MANIFEST_DIR")).join("../..");
    Ok(find_in(&env_dirs(&env("RETAIN_PDF_ENV_DIR"), &backend), env_file_name, env_var)?.unwrap_or_else(|| env(env_var)))
}

/// 前一个目录里没有这个文件，或文件里没写，就看下一个。
fn find_in(dirs: &[PathBuf], file: &str, name: &str) -> Result<Option<String>> {
    for path in dirs.iter().map(|dir| dir.join(file)).filter(|path| path.exists()) {
        if let Some(secret) = find(&read_text(&path)?, name) {
            return Ok(Some(secret));
        }
    }
    Ok(None)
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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_old_directory_still_counts_after_the_new_one() {
        let backend = std::env::temp_dir().join(format!("retainpdf-secrets-{}", std::process::id()));
        let write = |file: &str, text: &str| {
            let path = backend.join(file);
            std::fs::create_dir_all(path.parent().unwrap()).unwrap();
            std::fs::write(path, text).unwrap();
        };
        let look = |configured: &str| find_in(&env_dirs(configured, &backend), "a.env", "KEY").unwrap();
        assert_eq!(look(""), None);
        write("pipeline/.env/a.env", "KEY=old\n");
        assert_eq!(look("").as_deref(), Some("old"));
        // 新文件里没写这个名字，照旧看旧目录
        write(".env/a.env", "OTHER=x\n");
        assert_eq!(look("").as_deref(), Some("old"));
        write(".env/a.env", "KEY=new\n");
        assert_eq!(look("").as_deref(), Some("new"));
        // 指定了目录就只认它
        write("mine/b.env", "KEY=mine\n");
        let mine = backend.join("mine");
        assert_eq!(look(mine.to_str().unwrap()), None);
        write("mine/a.env", "KEY=mine\n");
        assert_eq!(look(mine.to_str().unwrap()).as_deref(), Some("mine"));
        std::fs::remove_dir_all(backend).unwrap();
    }
}
