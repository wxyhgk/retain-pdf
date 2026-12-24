//! 本机存的设备令牌：`<数据目录>/secrets/subscription.json`，目录 700、文件 600，先写临时文件再改名。设备密钥在 `device_key.rs`。

use std::fmt;
use std::io::Write;
use std::path::{Path, PathBuf};

use chrono::Utc;
use retainpdf_api_base::error::AppError;
use serde::{Deserialize, Serialize};

use crate::credentials::prepare_vault_directory;

const FILE_NAME: &str = "subscription.json";
const SCHEMA: &str = "retainpdf_subscription_device_v1";
const MAX_FILE_BYTES: u64 = 16 * 1024;

#[derive(Clone, PartialEq, Eq, Serialize, Deserialize)]
pub(super) struct StoredDevice {
    schema: String,
    /// 激活时用的中转地址（以后换了中转要重新激活）。
    pub(super) relay_url: String,
    pub(super) device_token: String,
    pub(super) device_name: String,
    pub(super) activated_at: String,
}

/// 不带令牌原文。
impl fmt::Debug for StoredDevice {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("StoredDevice")
            .field("relay_url", &self.relay_url)
            .field("device_name", &self.device_name)
            .field("activated_at", &self.activated_at)
            .finish_non_exhaustive()
    }
}

impl StoredDevice {
    pub(super) fn new(relay_url: &str, device_token: &str, device_name: &str) -> Self {
        Self {
            schema: SCHEMA.to_string(),
            relay_url: relay_url.to_string(),
            device_token: device_token.to_string(),
            device_name: device_name.to_string(),
            activated_at: Utc::now().to_rfc3339_opts(chrono::SecondsFormat::Secs, true),
        }
    }
}

fn path(data_root: &Path) -> PathBuf {
    data_root.join("secrets").join(FILE_NAME)
}

pub(super) fn load_device(data_root: &Path) -> Result<Option<StoredDevice>, AppError> {
    let path = path(data_root);
    let metadata = match std::fs::metadata(&path) {
        Ok(metadata) => metadata,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(None),
        Err(_) => return Err(AppError::internal("subscription device file cannot be read")),
    };
    if metadata.len() > MAX_FILE_BYTES {
        return Err(AppError::internal("subscription device file is too large"));
    }
    let text = std::fs::read_to_string(&path).map_err(|_| AppError::internal("subscription device file cannot be read"))?;
    let device: StoredDevice =
        serde_json::from_str(&text).map_err(|_| AppError::internal("subscription device file is damaged"))?;
    if device.schema != SCHEMA || device.device_token.is_empty() {
        return Err(AppError::internal("subscription device file is damaged"));
    }
    Ok(Some(device))
}

pub(super) fn save_device(data_root: &Path, device: &StoredDevice) -> Result<(), AppError> {
    let text = serde_json::to_vec_pretty(device).map_err(|_| AppError::internal("subscription device cannot be serialized"))?;
    write_secret_file(data_root, FILE_NAME, &text).map_err(|_| AppError::internal("subscription device file cannot be written"))
}

/// 写 `<数据目录>/secrets/<名字>`，和凭据库一样：目录 700、文件 600，临时文件落盘后改名，再把目录落盘。
/// 返回成功就是真的在盘上了。
pub(super) fn write_secret_file(data_root: &Path, name: &str, bytes: &[u8]) -> std::io::Result<()> {
    let dir = prepare_vault_directory(data_root).map_err(|error| std::io::Error::other(error.to_string()))?;
    let temp = dir.join(format!(".{name}.{}-{:016x}.tmp", std::process::id(), fastrand::u64(..)));
    let mut options = std::fs::OpenOptions::new();
    options.write(true).create_new(true);
    #[cfg(unix)]
    {
        use std::os::unix::fs::OpenOptionsExt;
        options.mode(0o600).custom_flags(libc::O_NOFOLLOW);
    }
    let written = (|| {
        let mut file = options.open(&temp)?;
        file.write_all(bytes)?;
        file.sync_all()?;
        std::fs::rename(&temp, dir.join(name))?;
        #[cfg(unix)]
        std::fs::File::open(&dir)?.sync_all()?;
        Ok(())
    })();
    if written.is_err() {
        let _ = std::fs::remove_file(&temp);
    }
    written
}

pub(super) fn remove_device(data_root: &Path) -> Result<(), AppError> {
    match std::fs::remove_file(path(data_root)) {
        Ok(()) => Ok(()),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(()),
        Err(_) => Err(AppError::internal("subscription device file cannot be removed")),
    }
}
