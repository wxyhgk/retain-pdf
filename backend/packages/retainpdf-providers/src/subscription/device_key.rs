//! 本机的设备密钥（2026-12-24）：`<数据目录>/secrets/subscription-device-key.json`。32 字节系统随机数，第一次激活前生成，
//! 以后一直用同一把；中转只存它的哈希，按它认出「还是这台设备」，激活才能安全重试。
//!
//! - 激活请求发出去**之前**先存好：回复丢了、进程重启了，下次带的还是同一把。
//! - 本机解绑不删它。文件坏了、权限不对就报错，不悄悄换一把（换了中转就不认这台设备了）。
//! - 只留在这台电脑：数据库备份、多设备同步都不带 `secrets/`。

use std::fmt;
use std::path::Path;

use chrono::Utc;
use retainpdf_api_base::error::AppError;
use serde::{Deserialize, Serialize};

use super::store::write_secret_file;

const FILE_NAME: &str = "subscription-device-key.json";
const SCHEMA: &str = "retainpdf_subscription_device_key_v1";
const PREFIX: &str = "dkey_";
const RANDOM_BYTES: usize = 32;
const MAX_FILE_BYTES: u64 = 4 * 1024;

/// 设备密钥原文；`Debug` 不带内容。
pub(super) struct DeviceKey(String);

impl DeviceKey {
    /// 只给激活请求用。
    pub(super) fn expose(&self) -> &str {
        &self.0
    }
}

impl fmt::Debug for DeviceKey {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str("DeviceKey(..)")
    }
}

#[derive(Serialize, Deserialize)]
struct StoredKey {
    schema: String,
    device_key: String,
    created_at: String,
}

/// 读出这台电脑的设备密钥，没有就生成一把、存好了再返回。调用方要拿着激活锁（两边同时生成会各拿一把）。
pub(super) fn load_or_create_device_key(data_root: &Path) -> Result<DeviceKey, AppError> {
    if let Some(key) = load(data_root)? {
        return Ok(key);
    }
    let mut bytes = [0u8; RANDOM_BYTES];
    getrandom::getrandom(&mut bytes).map_err(|_| AppError::internal("system random source is unavailable"))?;
    let device_key = format!("{PREFIX}{}", bytes.iter().map(|byte| format!("{byte:02x}")).collect::<String>());
    let stored = StoredKey {
        schema: SCHEMA.to_string(),
        device_key,
        created_at: Utc::now().to_rfc3339_opts(chrono::SecondsFormat::Secs, true),
    };
    let text = serde_json::to_vec_pretty(&stored).map_err(|_| AppError::internal("subscription device key cannot be serialized"))?;
    write_secret_file(data_root, FILE_NAME, &text)
        .map_err(|_| AppError::internal("subscription device key file cannot be written"))?;
    Ok(DeviceKey(stored.device_key))
}

fn load(data_root: &Path) -> Result<Option<DeviceKey>, AppError> {
    let path = data_root.join("secrets").join(FILE_NAME);
    let metadata = match std::fs::symlink_metadata(&path) {
        Ok(metadata) => metadata,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(None),
        Err(_) => return Err(AppError::internal("subscription device key file cannot be read")),
    };
    if !metadata.is_file() || metadata.len() > MAX_FILE_BYTES {
        return Err(AppError::internal("subscription device key file is unsafe"));
    }
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        if metadata.permissions().mode() & 0o077 != 0 {
            return Err(AppError::internal("subscription device key file permissions must be 0600"));
        }
    }
    let text = std::fs::read_to_string(&path).map_err(|_| AppError::internal("subscription device key file cannot be read"))?;
    let damaged = || AppError::internal("subscription device key file (secrets/subscription-device-key.json) is damaged");
    let stored: StoredKey = serde_json::from_str(&text).map_err(|_| damaged())?;
    let random = stored.device_key.strip_prefix(PREFIX).unwrap_or_default();
    if stored.schema != SCHEMA || random.len() != RANDOM_BYTES * 2 || !random.bytes().all(|byte| byte.is_ascii_hexdigit()) {
        return Err(damaged());
    }
    Ok(Some(DeviceKey(stored.device_key)))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn debug_output_hides_the_key() {
        assert_eq!(format!("{:?}", DeviceKey("dkey_test_secret".into())), "DeviceKey(..)");
    }
}
