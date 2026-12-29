//! Anthropic 免 key 连接（Workload Identity Federation，2026-12-29）：不放长期 key，服务器用自己的私钥签一张身份证明（JWT），
//! 换一把几分钟就过期的短期凭证，快过期时再换。公钥登记在 Claude Console（内联 JWKS），私钥只在 `identity.pem`（600），不进库和备份。
//! 协议：<https://platform.claude.com/docs/en/manage-claude/wif-reference>。

use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::time::Duration;

use anyhow::{Context, Result};
use chrono::{DateTime, Utc};
use ring::rand::SystemRandom;
use ring::signature::{EcdsaKeyPair, KeyPair, ECDSA_P256_SHA256_FIXED_SIGNING};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};

use crate::secrets::new_token;

/// 规则里要照着填的：主体、受众。
pub const SUBJECT: &str = "retainpdf-relay";
pub const AUDIENCE: &str = "https://api.anthropic.com";
/// 身份证明只为换一次凭证，几分钟就够。短期凭证最长是它剩下时间的两倍。
const ASSERTION_SECONDS: i64 = 600;
/// 离过期还有这么久就换新的。
const REFRESH_BEFORE: i64 = 120;

/// 在 Claude Console 登记完得到的编号。都不是密钥。
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Federation {
    pub organization_id: String,
    pub federation_rule_id: String,
    #[serde(default)]
    pub service_account_id: String,
    /// 规则只开给一个工作区时可以不填。
    #[serde(default)]
    pub workspace_id: String,
}

impl Federation {
    /// 哪一项不对；都对回 `None`。
    pub fn problem(&self) -> Option<&'static str> {
        let tagged = |text: &str, prefix: &str| {
            text.strip_prefix(prefix).is_some_and(|rest| (4..=100).contains(&rest.len()) && rest.bytes().all(|byte| byte.is_ascii_alphanumeric()))
        };
        let is_uuid = self.organization_id.len() == 36 && self.organization_id.bytes().all(|byte| byte.is_ascii_hexdigit() || byte == b'-');
        if !is_uuid {
            Some("组织编号不对，应该像 00000000-0000-0000-0000-000000000000")
        } else if !tagged(&self.federation_rule_id, "fdrl_") {
            Some("规则编号不对，应该以 fdrl_ 开头")
        } else if !self.service_account_id.is_empty() && !tagged(&self.service_account_id, "svac_") {
            Some("服务账号编号不对，应该以 svac_ 开头")
        } else if !self.workspace_id.is_empty() && !tagged(&self.workspace_id, "wrkspc_") {
            Some("工作区编号不对，应该以 wrkspc_ 开头")
        } else {
            None
        }
    }
}

/// 换来的短期凭证。不派生 `Debug`。
#[derive(Clone)]
struct Token {
    value: String,
    expires_at: DateTime<Utc>,
}

/// 服务器的身份。不派生 `Debug`。
#[derive(Clone)]
pub struct Identity {
    key: Arc<EcdsaKeyPair>,
    issuer: String,
    /// 换凭证的地址；测试里换成假的。
    pub token_url: String,
    client: reqwest::Client,
    /// 锁跨着换凭证那一次请求：同时来的都等同一次，不会各换各的。
    token: Arc<tokio::sync::Mutex<Option<(Federation, Token)>>>,
}

impl Identity {
    /// 读私钥；没有就生成一把。
    pub fn open(file: &Path, issuer: &str) -> Result<Self> {
        let pem = match std::fs::read_to_string(file) {
            Ok(pem) => pem,
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => create(file)?,
            Err(error) => return Err(error).with_context(|| format!("read {}", file.display())),
        };
        let der = decode_pem(&pem).with_context(|| format!("{} is not a PKCS#8 PEM key", file.display()))?;
        let key = EcdsaKeyPair::from_pkcs8(&ECDSA_P256_SHA256_FIXED_SIGNING, &der, &SystemRandom::new())
            .map_err(|_| anyhow::anyhow!("{} is not a P-256 key", file.display()))?;
        Ok(Self {
            key: Arc::new(key),
            issuer: issuer.trim_end_matches('/').to_owned(),
            token_url: "https://api.anthropic.com/v1/oauth/token".to_owned(),
            client: reqwest::Client::builder().timeout(Duration::from_secs(30)).build()?,
            token: Arc::default(),
        })
    }

    pub fn issuer(&self) -> &str {
        &self.issuer
    }

    /// 登记到 Console 的公钥（JWKS 的 `keys` 数组）。
    pub fn public_keys(&self) -> Value {
        let (x, y) = self.point();
        json!([{ "kty": "EC", "crv": "P-256", "x": x, "y": y, "kid": self.key_id(), "alg": "ES256", "use": "sig" }])
    }

    fn point(&self) -> (String, String) {
        // 没压缩的点：04、x 32 字节、y 32 字节
        let point = self.key.public_key().as_ref();
        (base64url(&point[1..33]), base64url(&point[33..65]))
    }

    /// 公钥的指纹（RFC 7638）。
    fn key_id(&self) -> String {
        let (x, y) = self.point();
        base64url(&Sha256::digest(format!(r#"{{"crv":"P-256","kty":"EC","x":"{x}","y":"{y}"}}"#)))
    }

    /// 身份证明：每次新签一张，`jti` 不重复（对方只认一次）。
    fn assertion(&self, now: DateTime<Utc>) -> Result<String> {
        let header = json!({ "alg": "ES256", "typ": "JWT", "kid": self.key_id() });
        let claims = json!({
            "iss": self.issuer, "sub": SUBJECT, "aud": AUDIENCE, "jti": new_token("jti"),
            "iat": now.timestamp(), "exp": now.timestamp() + ASSERTION_SECONDS,
        });
        let signed = format!("{}.{}", base64url(header.to_string().as_bytes()), base64url(claims.to_string().as_bytes()));
        let signature = self.key.sign(&SystemRandom::new(), signed.as_bytes()).map_err(|_| anyhow::anyhow!("sign the identity assertion"))?;
        Ok(format!("{signed}.{}", base64url(signature.as_ref())))
    }

    /// 现在能用的短期凭证，快过期了就换一把。换不来时，手上那把没过期就接着用。
    pub async fn token(&self, federation: &Federation) -> Result<String> {
        let mut held = self.token.lock().await;
        let now = Utc::now();
        let old = held.as_ref().filter(|(owner, token)| owner == federation && token.expires_at > now).map(|(_, token)| token.clone());
        if let Some(token) = old.as_ref().filter(|token| (token.expires_at - now).num_seconds() > REFRESH_BEFORE) {
            return Ok(token.value.clone());
        }
        match self.exchange(federation, now).await {
            Ok(token) => {
                let value = token.value.clone();
                *held = Some((federation.clone(), token));
                Ok(value)
            }
            Err(failure) => old.map(|token| token.value).ok_or(failure),
        }
    }

    /// 对方说这把凭证不能用了：扔掉，下次换新的。
    pub async fn forget(&self, value: &str) {
        let mut held = self.token.lock().await;
        if held.as_ref().is_some_and(|(_, token)| token.value == value) {
            *held = None;
        }
    }

    async fn exchange(&self, federation: &Federation, now: DateTime<Utc>) -> Result<Token> {
        let mut body = json!({
            "grant_type": "urn:ietf:params:oauth:grant-type:jwt-bearer",
            "assertion": self.assertion(now)?,
            "organization_id": federation.organization_id,
            "federation_rule_id": federation.federation_rule_id,
        });
        for (name, value) in [("service_account_id", &federation.service_account_id), ("workspace_id", &federation.workspace_id)] {
            if !value.is_empty() {
                body[name] = value.as_str().into();
            }
        }
        let response = self.client.post(&self.token_url).json(&body).send().await.map_err(|_| anyhow::anyhow!("连不上 Anthropic"))?;
        let status = response.status().as_u16();
        let reply: Value = response.json().await.unwrap_or(Value::Null);
        if let (200, Some(value), Some(seconds)) = (status, reply["access_token"].as_str(), reply["expires_in"].as_i64()) {
            return Ok(Token { value: value.to_owned(), expires_at: now + chrono::Duration::seconds(seconds) });
        }
        let message: String = reply["error"]["message"].as_str().unwrap_or("").chars().take(200).collect();
        anyhow::bail!("Anthropic 没有认这台服务器（{status}）{message}。原因在 Claude Console 的 Workload identity → 历史记录里")
    }
}

fn create(file: &Path) -> Result<String> {
    let der = EcdsaKeyPair::generate_pkcs8(&ECDSA_P256_SHA256_FIXED_SIGNING, &SystemRandom::new())
        .map_err(|_| anyhow::anyhow!("generate an identity key"))?;
    let pem = format!("-----BEGIN PRIVATE KEY-----\n{}\n-----END PRIVATE KEY-----\n", base64(der.as_ref(), STANDARD, true));
    write_private(file, pem.as_bytes())?;
    Ok(pem)
}

/// 写一个只有自己能读的文件：先写临时文件再换上，写到一半断电，旧的还在。
pub fn write_private(file: &Path, bytes: &[u8]) -> Result<()> {
    use std::io::Write;
    let mut temp = file.as_os_str().to_owned();
    temp.push(".new");
    let temp = PathBuf::from(temp);
    _ = std::fs::remove_file(&temp);
    let mut options = std::fs::OpenOptions::new();
    options.write(true).create_new(true);
    #[cfg(unix)]
    std::os::unix::fs::OpenOptionsExt::mode(&mut options, 0o600);
    let mut out = options.open(&temp).with_context(|| format!("create {}", temp.display()))?;
    out.write_all(bytes)?;
    out.sync_all()?;
    std::fs::rename(&temp, file).with_context(|| format!("replace {}", file.display()))
}

/// 发给服务商的凭证：长期 key，或者换来的短期凭证。不派生 `Debug`。
pub struct Credential {
    pub value: String,
    /// 短期凭证走 `Authorization: Bearer`，Anthropic 的长期 key 走 `x-api-key`。
    pub is_short_lived: bool,
}

const STANDARD: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const URL_SAFE: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

fn base64(bytes: &[u8], alphabet: &[u8; 64], is_padded: bool) -> String {
    let mut out = String::with_capacity(bytes.len().div_ceil(3) * 4);
    for chunk in bytes.chunks(3) {
        let group = chunk.iter().enumerate().fold(0u32, |group, (at, byte)| group | u32::from(*byte) << (16 - 8 * at));
        for at in 0..4 {
            if at <= chunk.len() {
                out.push(alphabet[(group >> (18 - 6 * at)) as usize & 63] as char);
            } else if is_padded {
                out.push('=');
            }
        }
    }
    out
}

fn base64url(bytes: &[u8]) -> String {
    base64(bytes, URL_SAFE, false)
}

fn decode_pem(pem: &str) -> Option<Vec<u8>> {
    let body = pem.trim().strip_prefix("-----BEGIN PRIVATE KEY-----")?.strip_suffix("-----END PRIVATE KEY-----")?;
    let (mut out, mut group, mut bits) = (Vec::new(), 0u32, 0);
    for byte in body.bytes().filter(|byte| !byte.is_ascii_whitespace() && *byte != b'=') {
        group = group << 6 | STANDARD.iter().position(|known| *known == byte)? as u32;
        bits += 6;
        if bits >= 8 {
            bits -= 8;
            out.push((group >> bits) as u8);
            group &= (1 << bits) - 1;
        }
    }
    Some(out)
}

#[cfg(test)]
mod tests {
    use super::*;
    use ring::signature::{UnparsedPublicKey, ECDSA_P256_SHA256_FIXED};

    fn decode_url(text: &str) -> Vec<u8> {
        let standard = text.replace('-', "+").replace('_', "/");
        decode_pem(&format!("-----BEGIN PRIVATE KEY-----{standard}-----END PRIVATE KEY-----")).unwrap()
    }

    #[test]
    fn the_assertion_is_signed_by_the_registered_key_and_never_repeats() {
        let dir = std::env::temp_dir().join(format!("relay-identity-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let file = dir.join("identity.pem");
        let identity = Identity::open(&file, "https://relay.example.com/").unwrap();
        assert_eq!(Identity::open(&file, "").unwrap().public_keys(), identity.public_keys(), "重启后还是同一把");
        let keys = identity.public_keys();
        let point = [vec![4], decode_url(keys[0]["x"].as_str().unwrap()), decode_url(keys[0]["y"].as_str().unwrap())].concat();
        let now = Utc::now();
        let jwt = identity.assertion(now).unwrap();
        let (signed, signature) = jwt.rsplit_once('.').unwrap();
        UnparsedPublicKey::new(&ECDSA_P256_SHA256_FIXED, point).verify(signed.as_bytes(), &decode_url(signature)).unwrap();
        let (header, claims) = signed.split_once('.').unwrap();
        let parse = |part: &str| serde_json::from_slice::<Value>(&decode_url(part)).unwrap();
        assert_eq!((&parse(header)["alg"], &parse(header)["kid"]), (&json!("ES256"), &keys[0]["kid"]));
        let claims = parse(claims);
        assert_eq!((&claims["iss"], &claims["sub"], &claims["aud"]), (&json!("https://relay.example.com"), &json!(SUBJECT), &json!(AUDIENCE)));
        assert_eq!(claims["exp"].as_i64().unwrap() - claims["iat"].as_i64().unwrap(), ASSERTION_SECONDS);
        assert_ne!(identity.assertion(now).unwrap().split('.').nth(1), jwt.split('.').nth(1));
        std::fs::remove_dir_all(dir).unwrap();
    }
}
