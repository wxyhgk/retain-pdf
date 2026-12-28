//! OCR 回复里的图片地址是别人写的：不许借它去连本机、内网、云主机的元数据服务。
//!
//! 只连公网地址；用户自己配置的服务商主机不管在哪都行。每次跳转都重查，域名解析出来的地址也查，
//! 查过的就是真正去连的那几个，中间换解析结果没用。
#![forbid(unsafe_code)]

use reqwest::dns::{Addrs, Name, Resolve, Resolving};
use reqwest::header::LOCATION;
use reqwest::{redirect, Client, ClientBuilder, Response, Url};
use std::error::Error;
use std::fmt;
use std::net::{IpAddr, Ipv4Addr, SocketAddr};
use std::sync::Arc;

const MAX_REDIRECTS: usize = 10;

/// 这个地址不连。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Refused;

impl fmt::Display for Refused {
    fn fmt(&self, out: &mut fmt::Formatter<'_>) -> fmt::Result {
        out.write_str("address is not public http(s)")
    }
}

impl Error for Refused {}

#[derive(Debug)]
pub enum GetError {
    Refused,
    /// 原因；不带地址，地址里多半有签名。
    Failed(String),
}

/// 两个客户端都不跟跳转、不走系统代理。
#[derive(Clone, Debug)]
pub struct Guarded {
    open: Client,
    public: Client,
}

impl Guarded {
    /// `make` 给出设好超时的构造器。
    pub fn new(make: impl Fn() -> ClientBuilder) -> reqwest::Result<Self> {
        let make = || make().no_proxy().redirect(redirect::Policy::none());
        Ok(Self { open: make().build()?, public: make().dns_resolver(Arc::new(PublicOnly)).build()? })
    }

    /// 不加限制的那个，连用户自己配置的地址用。
    pub fn open(&self) -> &Client {
        &self.open
    }

    /// 连 `url` 该用哪个客户端；`trusted` 是用户配置的服务商主机，没有就空着。
    pub fn pick(&self, url: &Url, trusted: &str) -> Result<&Client, Refused> {
        let host = url.host_str().unwrap_or_default();
        if !matches!(url.scheme(), "http" | "https") || host.is_empty() {
            return Err(Refused);
        }
        if host == trusted {
            return Ok(&self.open);
        }
        // 直接写成 IP 的不经过解析
        match host.trim_matches(['[', ']']).parse() {
            Ok(ip) if !is_public(ip) => Err(Refused),
            _ => Ok(&self.public),
        }
    }

    /// 下载，跟着跳转走。
    pub async fn get(&self, url: &str, trusted: &str) -> Result<Response, GetError> {
        let mut url = Url::parse(url).map_err(|_| GetError::Refused)?;
        for _ in 0..=MAX_REDIRECTS {
            let client = self.pick(&url, trusted).map_err(|_| GetError::Refused)?;
            let response = client.get(url.clone()).send().await.map_err(|error| match is_refused(&error) {
                true => GetError::Refused,
                false => GetError::Failed(reason(error)),
            })?;
            let next = response.headers().get(LOCATION).filter(|_| response.status().is_redirection());
            let Some(next) = next else {
                return response.error_for_status().map_err(|error| GetError::Failed(reason(error)));
            };
            let next = next.to_str().ok().and_then(|next| url.join(next).ok());
            url = next.ok_or_else(|| GetError::Failed("bad redirect".into()))?;
        }
        Err(GetError::Failed("too many redirects".into()))
    }
}

/// 从里到外的原因，去掉地址。
fn reason(error: reqwest::Error) -> String {
    let error = error.without_url();
    let causes = std::iter::successors(error.source(), |cause| Error::source(*cause));
    causes.fold(error.to_string(), |text, cause| format!("{text}: {cause}"))
}

/// 配置的地址里的主机，给 [`Guarded::pick`] 的 `trusted`。
pub fn host(url: &str) -> String {
    Url::parse(url.trim()).ok().and_then(|url| url.host_str().map(str::to_owned)).unwrap_or_default()
}

/// 请求没发出去，是因为域名解析到了不许连的地址。
pub fn is_refused(error: &reqwest::Error) -> bool {
    std::iter::successors(error.source(), |cause| Error::source(*cause)).any(|cause| cause.is::<Refused>())
}

struct PublicOnly;

impl Resolve for PublicOnly {
    fn resolve(&self, name: Name) -> Resolving {
        Box::pin(async move {
            let found = tokio::net::lookup_host((name.as_str(), 0)).await?;
            let allowed: Vec<SocketAddr> = found.filter(|found| is_public(found.ip()) || is_fake(found.ip())).collect();
            if allowed.is_empty() {
                return Err(Refused.into());
            }
            Ok(Box::new(allowed.into_iter()) as Addrs)
        })
    }
}

/// 198.18.0.0/15。代理软件（Clash、Surge 的 fake-ip）把所有域名都解析到这一段，再由它去连真的地址；
/// 拦了的话开着代理的用户一张图也下不来。直接写成这种 IP 的地址照样不连。
fn is_fake(ip: IpAddr) -> bool {
    matches!(ip.to_canonical(), IpAddr::V4(ip) if ip.octets()[0] == 198 && ip.octets()[1] & 0xfe == 18)
}

/// 公网上能路由到的地址。
pub fn is_public(ip: IpAddr) -> bool {
    match ip.to_canonical() {
        IpAddr::V4(ip) => {
            let [a, b, c, _] = ip.octets();
            !(ip.is_private()
                || ip.is_loopback()
                || ip.is_link_local()
                || ip.is_documentation()
                || a == 0
                || a >= 224
                || (a == 100 && b & 0xc0 == 64)
                || (a == 192 && b == 0 && c == 0)
                || (a == 198 && b & 0xfe == 18))
        }
        IpAddr::V6(ip) => {
            let part = ip.segments();
            let v4 = |high: u16, low: u16| is_public(Ipv4Addr::from(u32::from(high) << 16 | u32::from(low)).into());
            match part {
                // NAT64、6to4 里面包着 IPv4 地址
                [0x64, 0xff9b, 0, 0, 0, 0, high, low] | [0x2002, high, low, ..] => v4(high, low),
                [0x2001, 0 | 0xdb8, ..] => false,
                _ => part[0] & 0xe000 == 0x2000,
            }
        }
    }
}
