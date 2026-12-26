//! Credential vault operations and usage-lock lifecycle.

use std::collections::BTreeMap;
use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::{RwLock, RwLockReadGuard};

use axum::http::StatusCode;
use once_cell::sync::Lazy;
use serde::{Deserialize, Serialize};

use retainpdf_data::db::Db;
use retainpdf_api_base::error::AppError;
use retainpdf_core::models::domain::now_iso;

// 文件格式（版本号、大小上限、路径、名字规则、读之前的安全检查）和任务运行时读密钥的一侧共用。
use retainpdf_data::credentials::{
    is_valid_credential_ref, is_valid_name, is_valid_stored_secret, read_vault_bytes, vault_path,
    VaultReadError, MAX_SECRET_BYTES, MAX_VAULT_BYTES, VAULT_SCHEMA,
};

const VAULT_LOCK_NAME: &str = ".credentials.lock";
const MANAGED_BY_LEGACY_JOB_IMPORT: &str = "legacy_job_import";
/// 订阅开单拿到的单凭证（2026-12-04）：结算后由订阅模块删掉，见 `subscription/orders.rs`。写法和读凭据库的一方共用一份。
pub(crate) use retainpdf_data::credentials::MANAGED_BY_SUBSCRIPTION_ORDER;
static VAULT_ACCESS_LOCK: Lazy<RwLock<()>> = Lazy::new(|| RwLock::new(()));

struct VaultFileLock {
    file: fs::File,
}

#[cfg(unix)]
impl Drop for VaultFileLock {
    fn drop(&mut self) {
        use std::os::fd::AsRawFd;

        // SAFETY: `file` remains open for the lifetime of this guard and flock
        // only reads the descriptor value. Unlock failure cannot be recovered
        // during Drop; closing the descriptor releases the lock as a fallback.
        let _ = unsafe { libc::flock(self.file.as_raw_fd(), libc::LOCK_UN) };
    }
}

#[cfg(not(unix))]
impl Drop for VaultFileLock {
    fn drop(&mut self) {}
}

/// Keeps a credential reference stable from validation through job
/// persistence. The process-local read guard permits concurrent submissions;
/// the file guard extends the same ordering across backend processes on POSIX.
pub struct CredentialUsageLock {
    _process_guard: RwLockReadGuard<'static, ()>,
    _file_guard: VaultFileLock,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct StoredCredential {
    kind: String,
    provider: String,
    label: String,
    secret: String,
    #[serde(default)]
    revision: u64,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    managed_by: Option<String>,
    created_at: String,
    updated_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct CredentialVault {
    schema: String,
    revision: u64,
    credentials: BTreeMap<String, StoredCredential>,
}

impl Default for CredentialVault {
    fn default() -> Self {
        Self {
            schema: VAULT_SCHEMA.to_string(),
            revision: 0,
            credentials: BTreeMap::new(),
        }
    }
}

#[derive(Debug, Clone, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CreateCredentialInput {
    pub kind: String,
    #[serde(default)]
    pub provider: String,
    #[serde(default)]
    pub label: String,
    pub secret: String,
    #[serde(default)]
    pub expected_revision: Option<u64>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct UpdateCredentialInput {
    #[serde(default)]
    pub kind: Option<String>,
    #[serde(default)]
    pub provider: Option<String>,
    #[serde(default)]
    pub label: Option<String>,
    #[serde(default)]
    pub secret: Option<String>,
    #[serde(default)]
    pub expected_revision: Option<u64>,
    #[serde(default)]
    pub expected_credential_revision: Option<u64>,
}

#[derive(Debug, Clone, Deserialize, Default)]
#[serde(deny_unknown_fields)]
pub struct DeleteCredentialQuery {
    #[serde(default)]
    pub expected_revision: Option<u64>,
    #[serde(default)]
    pub force: bool,
}

/// 列表不收任何查询参数。以前的 `include_values=true` 会把凭据库里全部密钥原文回给调用方，
/// 2026-10-22 删掉：现在带它（或任何别的参数）都是 400 `unknown field`。
#[derive(Debug, Clone, Deserialize, Default)]
#[serde(deny_unknown_fields)]
pub struct ListCredentialQuery {}

#[derive(Debug, Clone, Serialize)]
pub struct CredentialMetadataView {
    pub credential_ref: String,
    pub kind: String,
    pub provider: String,
    pub label: String,
    pub configured: bool,
    pub revision: u64,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct CredentialListView {
    pub credentials: Vec<CredentialMetadataView>,
    pub revision: u64,
}

#[derive(Debug, Clone, Serialize)]
pub struct CredentialMutationView {
    pub credential: CredentialMetadataView,
    pub revision: u64,
}

#[derive(Debug, Clone, Serialize)]
pub struct CredentialDeleteView {
    pub credential_ref: String,
    pub deleted: bool,
    pub revision: u64,
}

/// 凭据列表，只有元数据：密钥只进不出，任何接口都不回明文。
pub fn list_credentials(data_root: &Path) -> Result<CredentialListView, AppError> {
    let vault = load_vault(data_root)?;
    Ok(CredentialListView {
        credentials: vault
            .credentials
            .iter()
            .map(|(credential_ref, credential)| metadata(credential_ref, credential))
            .collect(),
        revision: vault.revision,
    })
}

pub fn get_credential_metadata(
    data_root: &Path,
    credential_ref: &str,
) -> Result<CredentialMutationView, AppError> {
    validate_credential_ref(credential_ref)?;
    let vault = load_vault(data_root)?;
    let credential = vault
        .credentials
        .get(credential_ref)
        .ok_or_else(|| AppError::not_found("credential reference not found"))?;
    Ok(CredentialMutationView {
        credential: metadata(credential_ref, credential),
        revision: vault.revision,
    })
}

pub fn create_credential(
    data_root: &Path,
    input: CreateCredentialInput,
) -> Result<CredentialMutationView, AppError> {
    let kind = validate_kind(&input.kind)?;
    let provider = normalize_short_text("provider", &input.provider, 128)?;
    let label = normalize_short_text("label", &input.label, 256)?;
    let secret = validate_secret(&input.secret)?;
    mutate_vault(data_root, input.expected_revision, move |vault| {
        let credential_ref = next_credential_ref(vault);
        let timestamp = now_iso();
        let credential = StoredCredential {
            kind,
            provider,
            label,
            secret,
            revision: 1,
            managed_by: None,
            created_at: timestamp.clone(),
            updated_at: timestamp,
        };
        vault
            .credentials
            .insert(credential_ref.clone(), credential.clone());
        Ok((credential_ref, credential))
    })
}

pub fn update_credential(
    data_root: &Path,
    credential_ref: &str,
    input: UpdateCredentialInput,
) -> Result<CredentialMutationView, AppError> {
    validate_credential_ref(credential_ref)?;
    let credential_ref = credential_ref.to_string();
    let kind = input.kind.as_deref().map(validate_kind).transpose()?;
    let provider = input
        .provider
        .as_deref()
        .map(|value| normalize_short_text("provider", value, 128))
        .transpose()?;
    let label = input
        .label
        .as_deref()
        .map(|value| normalize_short_text("label", value, 256))
        .transpose()?;
    let secret = input.secret.as_deref().map(validate_secret).transpose()?;
    if kind.is_none() && provider.is_none() && label.is_none() && secret.is_none() {
        return Err(AppError::bad_request("credential update is empty"));
    }
    // New clients fence the specific record. The vault-wide revision remains
    // the fallback for older clients, but must not reject an update merely
    // because an unrelated OCR or Agent credential changed meanwhile.
    let expected_vault_revision = if input.expected_credential_revision.is_some() {
        None
    } else {
        input.expected_revision
    };
    let expected_credential_revision = input.expected_credential_revision;
    // 凭据库的修订号放到闭包里查：先 404（没有这条）、再 400（改种类是请求写错了）、最后 409。
    mutate_vault(data_root, None, move |vault| {
        let current_kind = vault
            .credentials
            .get(&credential_ref)
            .map(|current| current.kind.clone())
            .ok_or_else(|| AppError::not_found("credential reference not found"))?;
        // 种类定了就不能改：被任务引用的凭据改了种类，重试时会 CREDENTIAL_KIND_MISMATCH。
        // 带上同样的种类可以（前端更新时整份载荷带着 kind）。
        if kind.as_deref().is_some_and(|kind| kind != current_kind) {
            return Err(AppError::bad_request(
                "credential kind cannot be changed; create a new credential instead",
            ));
        }
        require_revision(vault, expected_vault_revision)?;
        let current = vault
            .credentials
            .get_mut(&credential_ref)
            .ok_or_else(|| AppError::not_found("credential reference not found"))?;
        if expected_credential_revision.is_some_and(|expected| expected != current.revision) {
            return Err(AppError::credential_reference(
                StatusCode::CONFLICT,
                "CREDENTIAL_REVISION_CONFLICT",
                "凭据已在其他窗口更新，请重新加载后再保存",
            ));
        }
        if let Some(value) = provider {
            current.provider = value;
        }
        if let Some(value) = label {
            current.label = value;
        }
        if let Some(value) = secret {
            current.secret = value;
        }
        // Any explicit API mutation transfers lifecycle ownership to the user.
        // This prevents a later job-deletion GC pass from removing a credential
        // that the user intentionally retained or repurposed.
        current.managed_by = None;
        current.revision = current.revision.saturating_add(1);
        current.updated_at = now_iso();
        Ok((credential_ref.clone(), current.clone()))
    })
}

/// Imports a legacy inline job secret without growing the vault for every
/// submission. Only credentials created by this same import path are eligible
/// for reuse; user-created credentials remain distinct even when their secret
/// and metadata happen to match.
pub fn get_or_create_managed_credential(
    data_root: &Path,
    kind: &str,
    provider: &str,
    label: &str,
    secret: &str,
) -> Result<CredentialMutationView, AppError> {
    let kind = validate_kind(kind)?;
    let provider = normalize_short_text("provider", provider, 128)?.to_ascii_lowercase();
    let label = normalize_short_text("label", label, 256)?;
    let secret = validate_secret(secret)?;
    let _guard = VAULT_ACCESS_LOCK
        .write()
        .map_err(|_| AppError::internal("credential vault lock is poisoned"))?;
    let _file_guard = acquire_vault_file_lock(data_root, true)?;
    let mut vault = load_vault(data_root)?;

    if let Some((credential_ref, credential)) = vault.credentials.iter().find(|(_, item)| {
        item.managed_by.as_deref() == Some(MANAGED_BY_LEGACY_JOB_IMPORT)
            && item.kind == kind
            && item.provider.trim().eq_ignore_ascii_case(&provider)
            && item.secret == secret
    }) {
        return Ok(CredentialMutationView {
            credential: metadata(credential_ref, credential),
            revision: vault.revision,
        });
    }

    let credential_ref = next_credential_ref(&vault);
    let timestamp = now_iso();
    let credential = StoredCredential {
        kind,
        provider,
        label,
        secret,
        revision: 1,
        managed_by: Some(MANAGED_BY_LEGACY_JOB_IMPORT.to_string()),
        created_at: timestamp.clone(),
        updated_at: timestamp,
    };
    vault
        .credentials
        .insert(credential_ref.clone(), credential.clone());
    vault.revision = vault.revision.saturating_add(1);
    save_vault(data_root, &vault)?;
    Ok(CredentialMutationView {
        credential: metadata(&credential_ref, &credential),
        revision: vault.revision,
    })
}

/// Removes one automatically imported credential when it is no longer
/// replayable from any persisted job.
/// Manual credentials and managed credentials still in use are left intact.
/// The check and removal share the same cross-process vault write lock used by
/// job credential usage guards.
pub fn delete_unreferenced_managed_credential(
    db: &Db,
    data_root: &Path,
    credential_ref: &str,
) -> Result<bool, AppError> {
    validate_credential_ref(credential_ref)?;
    let _guard = VAULT_ACCESS_LOCK
        .write()
        .map_err(|_| AppError::internal("credential vault lock is poisoned"))?;
    let _file_guard = acquire_vault_file_lock(data_root, true)?;
    let mut vault = load_vault(data_root)?;
    let Some(credential) = vault.credentials.get(credential_ref) else {
        return Ok(false);
    };
    if credential.managed_by.as_deref() != Some(MANAGED_BY_LEGACY_JOB_IMPORT) {
        return Ok(false);
    }
    let referenced_by_job = db
        .count_jobs_referencing_credential(credential_ref)
        .map_err(|error| AppError::storage("credential reference usage cannot be determined", error))?
        > 0;
    if referenced_by_job {
        return Ok(false);
    }

    vault.credentials.remove(credential_ref);
    vault.revision = vault.revision.saturating_add(1);
    save_vault(data_root, &vault)?;
    Ok(true)
}

/// 建一条归 `owner` 管的凭据（订阅开单拿到的单凭证，`owner` 是 `subscription_order`，2026-12-04）。每次都新建，
/// 不和别的凭据合并；用完由 [`delete_owned_credentials`] 删掉。返回凭据编号。
pub(crate) fn create_owned_credential(
    data_root: &Path,
    kind: &str,
    provider: &str,
    label: &str,
    secret: &str,
    owner: &str,
) -> Result<String, AppError> {
    let kind = validate_kind(kind)?;
    let provider = normalize_short_text("provider", provider, 128)?.to_ascii_lowercase();
    let label = normalize_short_text("label", label, 256)?;
    let secret = validate_secret(secret)?;
    let _guard = VAULT_ACCESS_LOCK
        .write()
        .map_err(|_| AppError::internal("credential vault lock is poisoned"))?;
    let _file_guard = acquire_vault_file_lock(data_root, true)?;
    let mut vault = load_vault(data_root)?;
    let credential_ref = next_credential_ref(&vault);
    let timestamp = now_iso();
    vault.credentials.insert(
        credential_ref.clone(),
        StoredCredential {
            kind,
            provider,
            label,
            secret,
            revision: 1,
            managed_by: Some(owner.to_string()),
            created_at: timestamp.clone(),
            updated_at: timestamp,
        },
    );
    vault.revision = vault.revision.saturating_add(1);
    save_vault(data_root, &vault)?;
    Ok(credential_ref)
}

/// 删掉归 `owner` 管的这几条凭据（不管有没有任务还引用它：凭证已经作废，留着只会把凭据库撑满）。
/// 不是它管的、已经没了的跳过。返回删了几条。
pub(crate) fn delete_owned_credentials(data_root: &Path, refs: &[String], owner: &str) -> Result<usize, AppError> {
    let _guard = VAULT_ACCESS_LOCK
        .write()
        .map_err(|_| AppError::internal("credential vault lock is poisoned"))?;
    let _file_guard = acquire_vault_file_lock(data_root, true)?;
    let mut vault = load_vault(data_root)?;
    let mut removed = 0;
    for credential_ref in refs {
        if vault.credentials.get(credential_ref).is_some_and(|item| item.managed_by.as_deref() == Some(owner)) {
            vault.credentials.remove(credential_ref);
            removed += 1;
        }
    }
    if removed > 0 {
        vault.revision = vault.revision.saturating_add(1);
        save_vault(data_root, &vault)?;
    }
    Ok(removed)
}

pub fn delete_credential(
    db: &Db,
    data_root: &Path,
    credential_ref: &str,
    expected_revision: Option<u64>,
    force: bool,
) -> Result<CredentialDeleteView, AppError> {
    validate_credential_ref(credential_ref)?;
    let _guard = VAULT_ACCESS_LOCK
        .write()
        .map_err(|_| AppError::internal("credential vault lock is poisoned"))?;
    let _file_guard = acquire_vault_file_lock(data_root, true)?;
    let mut vault = load_vault(data_root)?;
    require_revision(&vault, expected_revision)?;
    if !vault.credentials.contains_key(credential_ref) {
        return Err(AppError::not_found("credential reference not found"));
    }
    let is_referenced = if force {
        false
    } else {
        let referenced_by_job = db
            .count_jobs_referencing_credential(credential_ref)
            .map_err(|error| AppError::storage("credential reference usage cannot be determined", error))?
            > 0;
        referenced_by_job
    };
    if is_referenced {
        return Err(AppError::credential_reference(
            StatusCode::CONFLICT,
            "CREDENTIAL_IN_USE",
            "credential is referenced by persisted jobs; use force=true only after confirming the recovery impact",
        ));
    }
    vault.credentials.remove(credential_ref);
    vault.revision = vault.revision.saturating_add(1);
    save_vault(data_root, &vault)?;
    Ok(CredentialDeleteView {
        credential_ref: credential_ref.to_string(),
        deleted: true,
        revision: vault.revision,
    })
}

fn mutate_vault<F>(
    data_root: &Path,
    expected_revision: Option<u64>,
    mutation: F,
) -> Result<CredentialMutationView, AppError>
where
    F: FnOnce(&mut CredentialVault) -> Result<(String, StoredCredential), AppError>,
{
    let _guard = VAULT_ACCESS_LOCK
        .write()
        .map_err(|_| AppError::internal("credential vault lock is poisoned"))?;
    let _file_guard = acquire_vault_file_lock(data_root, true)?;
    let mut vault = load_vault(data_root)?;
    require_revision(&vault, expected_revision)?;
    let (credential_ref, credential) = mutation(&mut vault)?;
    vault.revision = vault.revision.saturating_add(1);
    save_vault(data_root, &vault)?;
    Ok(CredentialMutationView {
        credential: metadata(&credential_ref, &credential),
        revision: vault.revision,
    })
}

fn next_credential_ref(vault: &CredentialVault) -> String {
    loop {
        let candidate = format!("cred_{:016x}", fastrand::u64(..));
        if !vault.credentials.contains_key(&candidate) {
            return candidate;
        }
    }
}

fn require_revision(vault: &CredentialVault, expected: Option<u64>) -> Result<(), AppError> {
    if expected.is_some_and(|expected| expected != vault.revision) {
        return Err(AppError::credential_reference(
            StatusCode::CONFLICT,
            "CREDENTIAL_VAULT_REVISION_CONFLICT",
            "凭据列表已发生变化，请重新加载后再保存",
        ));
    }
    Ok(())
}

fn metadata(credential_ref: &str, credential: &StoredCredential) -> CredentialMetadataView {
    CredentialMetadataView {
        credential_ref: credential_ref.to_string(),
        kind: credential.kind.clone(),
        provider: credential.provider.clone(),
        label: credential.label.clone(),
        configured: !credential.secret.is_empty(),
        revision: credential.revision,
        created_at: credential.created_at.clone(),
        updated_at: credential.updated_at.clone(),
    }
}

fn load_vault(data_root: &Path) -> Result<CredentialVault, AppError> {
    let bytes = match read_vault_bytes(data_root) {
        Ok(Some(bytes)) => bytes,
        Ok(None) => return Ok(CredentialVault::default()),
        Err(VaultReadError::Unreadable) => return Err(AppError::internal("credential vault is unreadable")),
        Err(VaultReadError::Unsafe) => return Err(AppError::internal("credential vault path is unsafe")),
        Err(VaultReadError::Exposed) => {
            return Err(AppError::internal("credential vault permissions must be 0600"))
        }
    };
    let vault: CredentialVault = serde_json::from_slice(&bytes)
        .map_err(|_| AppError::internal("credential vault is invalid"))?;
    if vault.schema != VAULT_SCHEMA
        || vault.credentials.iter().any(|(credential_ref, item)| {
            !is_valid_credential_ref(credential_ref)
                || !is_valid_stored_secret(&item.secret)
                || !is_valid_name(&item.kind)
                || item
                    .managed_by
                    .as_deref()
                    .is_some_and(|value| value != MANAGED_BY_LEGACY_JOB_IMPORT && value != MANAGED_BY_SUBSCRIPTION_ORDER)
        })
    {
        return Err(AppError::internal("credential vault is invalid"));
    }
    Ok(vault)
}

fn save_vault(data_root: &Path, vault: &CredentialVault) -> Result<(), AppError> {
    let path = vault_path(data_root);
    let directory = prepare_vault_directory(data_root)?;
    debug_assert_eq!(path.parent(), Some(directory.as_path()));
    let directory = directory.as_path();
    let encoded = serde_json::to_vec(vault)
        .map_err(|_| AppError::internal("credential vault cannot be encoded"))?;
    if encoded.len() as u64 > MAX_VAULT_BYTES {
        return Err(AppError::bad_request("credential vault is full"));
    }
    let temporary = directory.join(format!(
        ".credentials.json.{}-{:016x}.tmp",
        std::process::id(),
        fastrand::u64(..)
    ));
    let mut options = OpenOptions::new();
    options.write(true).create_new(true);
    #[cfg(unix)]
    {
        use std::os::unix::fs::OpenOptionsExt;
        options.mode(0o600).custom_flags(libc::O_NOFOLLOW);
    }
    let result = (|| -> Result<(), AppError> {
        let mut file = options
            .open(&temporary)
            .map_err(|_| AppError::internal("credential vault cannot be written"))?;
        file.write_all(&encoded)
            .and_then(|_| file.sync_all())
            .map_err(|_| AppError::internal("credential vault cannot be written"))?;
        fs::rename(&temporary, &path)
            .map_err(|_| AppError::internal("credential vault cannot be published"))?;
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            fs::set_permissions(&path, fs::Permissions::from_mode(0o600))
                .map_err(|_| AppError::internal("credential vault cannot be secured"))?;
            let directory_handle = fs::File::open(directory)
                .map_err(|_| AppError::internal("credential vault directory cannot be synced"))?;
            directory_handle
                .sync_all()
                .map_err(|_| AppError::internal("credential vault directory cannot be synced"))?;
        }
        Ok(())
    })();
    if result.is_err() {
        let _ = fs::remove_file(&temporary);
    }
    result
}

/// 建好 `<数据目录>/secrets/`（700，不许是符号链接）；订阅的令牌和设备密钥也放在这里。
pub(crate) fn prepare_vault_directory(data_root: &Path) -> Result<PathBuf, AppError> {
    let directory = vault_path(data_root)
        .parent()
        .ok_or_else(|| AppError::internal("credential vault path is invalid"))?
        .to_path_buf();
    fs::create_dir_all(&directory)
        .map_err(|_| AppError::internal("credential vault directory cannot be created"))?;
    let directory_metadata = fs::symlink_metadata(&directory)
        .map_err(|_| AppError::internal("credential vault directory is unreadable"))?;
    if directory_metadata.file_type().is_symlink() || !directory_metadata.is_dir() {
        return Err(AppError::internal("credential vault directory is unsafe"));
    }
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        fs::set_permissions(&directory, fs::Permissions::from_mode(0o700))
            .map_err(|_| AppError::internal("credential vault directory cannot be secured"))?;
    }
    Ok(directory)
}

pub fn acquire_credential_usage_lock(
    data_root: &Path,
) -> Result<CredentialUsageLock, AppError> {
    let process_guard = VAULT_ACCESS_LOCK
        .read()
        .map_err(|_| AppError::internal("credential vault lock is poisoned"))?;
    let file_guard = acquire_vault_file_lock(data_root, false)?;
    Ok(CredentialUsageLock {
        _process_guard: process_guard,
        _file_guard: file_guard,
    })
}

fn acquire_vault_file_lock(data_root: &Path, exclusive: bool) -> Result<VaultFileLock, AppError> {
    let directory = prepare_vault_directory(data_root)?;
    let lock_path = directory.join(VAULT_LOCK_NAME);
    let mut options = OpenOptions::new();
    options.read(true).write(true).create(true);
    #[cfg(unix)]
    {
        use std::os::unix::fs::OpenOptionsExt;
        options.mode(0o600).custom_flags(libc::O_NOFOLLOW);
    }
    let file = options
        .open(&lock_path)
        .map_err(|_| AppError::internal("credential vault lock cannot be opened"))?;
    let metadata = fs::symlink_metadata(&lock_path)
        .map_err(|_| AppError::internal("credential vault lock is unreadable"))?;
    if metadata.file_type().is_symlink() || !metadata.is_file() {
        return Err(AppError::internal("credential vault lock path is unsafe"));
    }
    #[cfg(unix)]
    {
        use std::os::fd::AsRawFd;
        use std::os::unix::fs::PermissionsExt;

        fs::set_permissions(&lock_path, fs::Permissions::from_mode(0o600))
            .map_err(|_| AppError::internal("credential vault lock cannot be secured"))?;
        // SAFETY: the descriptor is valid and retained by `VaultFileLock`
        // until the critical section finishes.
        let operation = if exclusive {
            libc::LOCK_EX
        } else {
            libc::LOCK_SH
        };
        if unsafe { libc::flock(file.as_raw_fd(), operation) } != 0 {
            return Err(AppError::internal(
                "credential vault lock cannot be acquired",
            ));
        }
    }
    Ok(VaultFileLock { file })
}

fn validate_credential_ref(value: &str) -> Result<(), AppError> {
    if !is_valid_credential_ref(value) {
        return Err(AppError::bad_request("credential_ref is invalid"));
    }
    Ok(())
}

fn validate_kind(value: &str) -> Result<String, AppError> {
    let value = value.trim().to_ascii_lowercase();
    if !is_valid_name(&value) {
        return Err(AppError::bad_request("credential kind is invalid"));
    }
    Ok(value)
}

fn normalize_short_text(name: &str, value: &str, max: usize) -> Result<String, AppError> {
    let value = value.trim();
    if value.len() > max || value.chars().any(char::is_control) {
        return Err(AppError::bad_request(format!("{name} is invalid")));
    }
    Ok(value.to_string())
}

fn validate_secret(value: &str) -> Result<String, AppError> {
    let value = value.trim();
    if value.is_empty() || value.len() > MAX_SECRET_BYTES || value.contains('\0') {
        return Err(AppError::bad_request("credential secret is invalid"));
    }
    Ok(value.to_string())
}

#[cfg(test)]
mod tests;
