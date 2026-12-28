//! 各任务共用的缓存（输出根下的 `_*` 目录）按修改时间过期。读缓存不更新修改时间，期限按多久以前写的算。
use crate::{env, say};
use std::collections::HashSet;
use std::path::{Path, PathBuf};
use std::sync::{Mutex, PoisonError};
use std::time::{SystemTime, UNIX_EPOCH};

/// 环境变量里的天数（写 0 关掉）换成秒，没写或写错用默认。
pub fn ttl_seconds(env_var: &str, default_days: f64) -> f64 {
    retainpdf_py::float(&env(env_var).into()).unwrap_or(default_days) * 86400.0
}

/// 删掉 `root` 下 `ttl` 秒以前写的文件（不跟符号链接），返回删了几个。同一目录一个进程只做一次，出错就跳过。
pub fn prune_expired_once(root: &Path, ttl: f64, label: &str) -> usize {
    static DONE: Mutex<Option<HashSet<PathBuf>>> = Mutex::new(None);
    let is_first = DONE.lock().unwrap_or_else(PoisonError::into_inner).get_or_insert_default().insert(root.into());
    if !is_first || ttl <= 0.0 {
        return 0;
    }
    let seconds = |time: SystemTime| time.duration_since(UNIX_EPOCH).map_or(0.0, |since| since.as_secs_f64());
    let cutoff = seconds(SystemTime::now()) - ttl;
    let is_expired = |path: &Path| {
        let written = path.symlink_metadata().and_then(|meta| meta.modified());
        written.is_ok_and(|time| seconds(time) < cutoff)
    };
    let (mut removed, mut dirs) = (0, vec![root.to_owned()]);
    while let Some(dir) = dirs.pop() {
        for entry in std::fs::read_dir(dir).into_iter().flatten().flatten() {
            let path = entry.path();
            match entry.file_type() {
                Ok(kind) if kind.is_dir() => dirs.push(path),
                Ok(kind) if kind.is_file() && is_expired(&path) => {
                    removed += usize::from(std::fs::remove_file(path).is_ok());
                }
                _ => {}
            }
        }
    }
    if removed > 0 {
        say(&format!("{label} pruned: {removed} expired entries"));
    }
    removed
}
