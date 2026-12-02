//! 后端自己发的 AI 专用密钥（2026-12-01）。
//!
//! - 单机模式下后端第一次启动时生成一把，存在数据目录的 `auth/agent-key`（目录 0700、文件 0600），
//!   不进 `~/.retainpdf/credentials.toml`、不进 agent 的配置文件；环境变量 `RUST_API_AGENT_KEYS` 照旧也认。
//! - 命令行 `--agent`、`retainpdf mcp` 从这个文件读；`retainpdf agent key rotate` 换一把（写新文件）。
//! - 后端每次认钥匙时看一眼文件变没变（修改时间、长度、inode），变了重读：换钥匙不用重启，旧的马上作废；文件删了就没有这把钥匙。
//! - 不是安全边界：能跑 shell 的 AI 也读得到本机主密钥。这把钥匙是给守规矩的 AI 记账、收窄用的。

use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::time::SystemTime;

use anyhow::{bail, Context, Result};

/// 相对数据目录的位置。
pub const AGENT_KEY_FILE: &str = "auth/agent-key";

/// 钥匙的前缀：日志、报错里一眼看出是哪一种（不打印钥匙本身）。
const AGENT_KEY_PREFIX: &str = "rpa_";

pub fn agent_key_path(data_root: &Path) -> PathBuf {
    data_root.join(AGENT_KEY_FILE)
}

/// 读现有的钥匙；没有文件或文件是空的回 `None`。
pub fn read_agent_key(data_root: &Path) -> Result<Option<String>> {
    read_key_file(&agent_key_path(data_root))
}

/// 有就读、没有就生成。几个进程同时第一次启动时只有一个写成，别的读它写的。
pub fn ensure_agent_key(data_root: &Path) -> Result<String> {
    let path = agent_key_path(data_root);
    if let Some(key) = read_key_file(&path)? {
        return Ok(key);
    }
    let key = new_agent_key()?;
    let staged = stage_key_file(&path, &key)?;
    let linked = fs::hard_link(&staged, &path);
    let _ = fs::remove_file(&staged);
    match linked {
        Ok(()) => Ok(key),
        Err(error) if error.kind() == std::io::ErrorKind::AlreadyExists => match read_key_file(&path)? {
            Some(existing) => Ok(existing),
            // 别人留下的空文件：换成新的。
            None => replace_key_file(&path, &key).map(|()| key),
        },
        Err(error) => Err(error).with_context(|| format!("写不了 {}", path.display())),
    }
}

/// 换一把新的，旧的作废（后端下次认钥匙时就不认了）。返回新钥匙，调用方不要打印它。
pub fn rotate_agent_key(data_root: &Path) -> Result<String> {
    let key = new_agent_key()?;
    replace_key_file(&agent_key_path(data_root), &key)?;
    Ok(key)
}

fn new_agent_key() -> Result<String> {
    let mut bytes = [0u8; 32];
    if getrandom::getrandom(&mut bytes).is_err() {
        bail!("系统随机数不可用，生成不了 AI 专用密钥");
    }
    let hex: String = bytes.iter().map(|byte| format!("{byte:02x}")).collect();
    Ok(format!("{AGENT_KEY_PREFIX}{hex}"))
}

fn read_key_file(path: &Path) -> Result<Option<String>> {
    match fs::read_to_string(path) {
        Ok(text) => Ok(Some(text.trim().to_string()).filter(|key| !key.is_empty())),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(error) => Err(error).with_context(|| format!("读不了 {}", path.display())),
    }
}

/// 在同一目录写一个只有自己能读的临时文件。
fn stage_key_file(path: &Path, key: &str) -> Result<PathBuf> {
    let dir = path.parent().context("agent-key 没有上级目录")?;
    create_private_dir(dir)?;
    let staged = dir.join(format!(".agent-key.{}.{:016x}", std::process::id(), fastrand::u64(..)));
    let mut options = fs::OpenOptions::new();
    options.write(true).create_new(true);
    #[cfg(unix)]
    {
        use std::os::unix::fs::OpenOptionsExt;
        options.mode(0o600);
    }
    let mut file = options.open(&staged).with_context(|| format!("写不了 {}", staged.display()))?;
    file.write_all(format!("{key}\n").as_bytes())?;
    file.sync_all()?;
    Ok(staged)
}

fn replace_key_file(path: &Path, key: &str) -> Result<()> {
    let staged = stage_key_file(path, key)?;
    fs::rename(&staged, path).with_context(|| format!("写不了 {}", path.display())).inspect_err(|_| {
        let _ = fs::remove_file(&staged);
    })
}

fn create_private_dir(dir: &Path) -> Result<()> {
    fs::create_dir_all(dir).with_context(|| format!("建不了 {}", dir.display()))?;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        fs::set_permissions(dir, fs::Permissions::from_mode(0o700)).with_context(|| format!("改不了 {} 的权限", dir.display()))?;
    }
    Ok(())
}

/// 后端手里的那把：认钥匙时文件变了就重读。多用户模式、测试用 [`IssuedAgentKey::disabled`]，谁都不认。
pub struct IssuedAgentKey {
    path: Option<PathBuf>,
    cached: Mutex<Cached>,
}

/// 文件的修改时间、长度、inode（换钥匙是新文件改名过来，inode 一定变；修改时间、长度可能碰巧一样）。
type Stamp = (SystemTime, u64, u64);

fn stamp_of(path: &Path) -> Option<Stamp> {
    let meta = fs::metadata(path).ok()?;
    #[cfg(unix)]
    let inode = std::os::unix::fs::MetadataExt::ino(&meta);
    #[cfg(not(unix))]
    let inode = 0;
    Some((meta.modified().unwrap_or(SystemTime::UNIX_EPOCH), meta.len(), inode))
}

#[derive(Default)]
struct Cached {
    stamp: Option<Stamp>,
    key: Option<String>,
}

impl std::fmt::Debug for IssuedAgentKey {
    // 不把钥匙写进日志。
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.debug_struct("IssuedAgentKey").field("path", &self.path).finish_non_exhaustive()
    }
}

impl IssuedAgentKey {
    pub fn disabled() -> Self {
        Self { path: None, cached: Mutex::new(Cached::default()) }
    }

    /// 启动时调：没有就生成一把。
    pub fn load_or_create(data_root: &Path) -> Result<Self> {
        ensure_agent_key(data_root)?;
        let issued = Self { path: Some(agent_key_path(data_root)), cached: Mutex::new(Cached::default()) };
        issued.current();
        Ok(issued)
    }

    /// 现在有效的那把（文件改过就重读；文件没了是 `None`）。
    pub fn current(&self) -> Option<String> {
        let path = self.path.as_ref()?;
        let mut cached = self.cached.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        let stamp = stamp_of(path);
        if stamp != cached.stamp {
            cached.key = if stamp.is_some() { read_key_file(path).ok().flatten() } else { None };
            cached.stamp = stamp;
        }
        cached.key.clone()
    }

    /// 请求带来的钥匙是不是这一把（逐字节比完，见 [`crate::config::api_key_matches`]）。
    pub fn matches(&self, candidate: &str) -> bool {
        self.current()
            .is_some_and(|key| crate::config::api_key_matches(&std::iter::once(key).collect(), candidate))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn temp_root(name: &str) -> PathBuf {
        let root = std::env::temp_dir().join(format!("retain-agent-key-{name}-{:016x}", fastrand::u64(..)));
        fs::create_dir_all(&root).unwrap();
        root
    }

    #[test]
    fn first_start_creates_a_private_key_and_later_starts_reuse_it() {
        let root = temp_root("create");
        let key = ensure_agent_key(&root).unwrap();
        assert!(key.starts_with(AGENT_KEY_PREFIX) && key.len() == AGENT_KEY_PREFIX.len() + 64, "{}", key.len());
        assert_eq!(ensure_agent_key(&root).unwrap(), key);
        assert_eq!(read_agent_key(&root).unwrap().as_deref(), Some(key.as_str()));
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            let mode = |path: &Path| fs::metadata(path).unwrap().permissions().mode() & 0o777;
            assert_eq!(mode(&agent_key_path(&root)), 0o600);
            assert_eq!(mode(&root.join("auth")), 0o700);
        }
        // 临时文件都收拾干净了
        let leftovers: Vec<_> = fs::read_dir(root.join("auth")).unwrap().map(|e| e.unwrap().file_name()).collect();
        assert_eq!(leftovers, vec![std::ffi::OsString::from("agent-key")]);
        fs::remove_dir_all(root).ok();
    }

    #[test]
    fn concurrent_first_starts_agree_on_one_key() {
        let root = temp_root("race");
        let handles: Vec<_> = (0..8)
            .map(|_| {
                let root = root.clone();
                std::thread::spawn(move || ensure_agent_key(&root).unwrap())
            })
            .collect();
        let keys: std::collections::HashSet<String> = handles.into_iter().map(|h| h.join().unwrap()).collect();
        assert_eq!(keys.len(), 1);
        fs::remove_dir_all(root).ok();
    }

    #[test]
    fn an_empty_file_is_replaced() {
        let root = temp_root("empty");
        fs::create_dir_all(root.join("auth")).unwrap();
        fs::write(agent_key_path(&root), "\n").unwrap();
        let key = ensure_agent_key(&root).unwrap();
        assert!(key.starts_with(AGENT_KEY_PREFIX));
        assert_eq!(read_agent_key(&root).unwrap().as_deref(), Some(key.as_str()));
        fs::remove_dir_all(root).ok();
    }

    #[test]
    fn the_backend_follows_rotation_and_deletion_without_a_restart() {
        let root = temp_root("rotate");
        let issued = IssuedAgentKey::load_or_create(&root).unwrap();
        let old = issued.current().unwrap();
        assert!(issued.matches(&old));
        let new = rotate_agent_key(&root).unwrap();
        assert_ne!(old, new);
        assert!(issued.matches(&new));
        assert!(!issued.matches(&old), "换了以后旧的马上作废");
        fs::remove_file(agent_key_path(&root)).unwrap();
        assert!(!issued.matches(&new));
        assert_eq!(issued.current(), None);
        assert!(!format!("{issued:?}").contains(&new[4..]), "Debug 不带钥匙");
        fs::remove_dir_all(root).ok();
    }

    #[test]
    fn a_disabled_key_matches_nothing() {
        let issued = IssuedAgentKey::disabled();
        assert_eq!(issued.current(), None);
        assert!(!issued.matches(""));
        assert!(!issued.matches("rpa_anything"));
    }
}
