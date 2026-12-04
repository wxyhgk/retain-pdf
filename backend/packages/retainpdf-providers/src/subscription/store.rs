//! 本机存的设备令牌：`<数据目录>/secrets/subscription.json`，目录 700、文件 600，先写临时文件再改名。

use std::io::Write;
use std::path::{Path, PathBuf};

use chrono::Utc;
use retainpdf_api_base::error::AppError;
use serde::{Deserialize, Serialize};

const SCHEMA: &str = "retainpdf_subscription_device_v1";
const MAX_FILE_BYTES: u64 = 16 * 1024;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub(super) struct StoredDevice {
    schema: String,
    /// 激活时用的中转地址（以后换了中转要重新激活）。
    pub(super) relay_url: String,
    pub(super) device_token: String,
    pub(super) device_name: String,
    pub(super) activated_at: String,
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
    data_root.join("secrets").join("subscription.json")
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
    let path = path(data_root);
    let dir = path.parent().expect("secrets dir");
    let failed = |_| AppError::internal("subscription device file cannot be written");
    std::fs::create_dir_all(dir).map_err(failed)?;
    restrict(dir, 0o700);
    let text = serde_json::to_vec_pretty(device).map_err(|_| AppError::internal("subscription device cannot be serialized"))?;
    let temp = dir.join(format!(".subscription.json.{}.tmp", std::process::id()));
    {
        let mut options = std::fs::OpenOptions::new();
        options.write(true).create(true).truncate(true);
        #[cfg(unix)]
        {
            use std::os::unix::fs::OpenOptionsExt;
            options.mode(0o600);
        }
        let mut file = options.open(&temp).map_err(failed)?;
        file.write_all(&text).map_err(failed)?;
        file.sync_all().map_err(failed)?;
    }
    restrict(&temp, 0o600);
    std::fs::rename(&temp, &path).map_err(|error| {
        let _ = std::fs::remove_file(&temp);
        failed(error)
    })
}

pub(super) fn remove_device(data_root: &Path) -> Result<(), AppError> {
    match std::fs::remove_file(path(data_root)) {
        Ok(()) => Ok(()),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(()),
        Err(_) => Err(AppError::internal("subscription device file cannot be removed")),
    }
}

#[cfg(unix)]
fn restrict(path: &Path, mode: u32) {
    use std::os::unix::fs::PermissionsExt;
    let _ = std::fs::set_permissions(path, std::fs::Permissions::from_mode(mode));
}

#[cfg(not(unix))]
fn restrict(_path: &Path, _mode: u32) {}
