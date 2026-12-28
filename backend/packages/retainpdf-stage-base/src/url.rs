//! 从地址里取主机名，照 Python 3.11 的 `urllib.parse`。
use retainpdf_py::{str_repr, unicode, Error, Result};
use retainpdf_regex::regex;
use std::net::{Ipv4Addr, Ipv6Addr};

fn invalid() -> Error {
    Error::value("Invalid IPv6 URL")
}

/// 主机名，字母变小写；没有是空串。方括号、全角字符用得不对时报 `ValueError`。
pub fn hostname(url: &str) -> Result<String> {
    let url: String = url.trim_start_matches(|char| char <= ' ').chars().filter(|char| !"\t\r\n".contains(*char)).collect();
    let mut rest = url.as_str();
    if let Some((scheme, after)) = url.split_once(':') {
        let is_scheme = scheme.starts_with(|char: char| char.is_ascii_alphabetic())
            && scheme.bytes().all(|byte| byte.is_ascii_alphanumeric() || b"+-.".contains(&byte));
        if is_scheme {
            rest = after;
        }
    }
    let Some(rest) = rest.strip_prefix("//") else { return Ok(String::new()) };
    let netloc = rest.split(['/', '?', '#']).next().unwrap_or_default();
    let host = netloc.rsplit('@').next().unwrap_or_default();
    if netloc.contains('[') != netloc.contains(']') {
        return Err(invalid());
    }
    let bracketed = host.split_once('[');
    let name = match bracketed {
        Some((_, inside)) => inside.split(']').next().unwrap_or_default(),
        None => host.split(':').next().unwrap_or_default(),
    };
    if netloc.contains('[') {
        if let Some((before, inside)) = bracketed {
            let port = inside.split_once(']').map_or("", |(_, port)| port);
            if !before.is_empty() || !(port.is_empty() || port.starts_with(':')) {
                return Err(invalid());
            }
        }
        check_bracketed(name)?;
    }
    check_characters(netloc)?;
    Ok(name.to_lowercase())
}

fn check_bracketed(host: &str) -> Result<()> {
    if host.starts_with('v') {
        let is_valid = regex!(r"\Av[a-fA-F0-9]+\..+\Z").match_(host)?.is_some();
        return if is_valid { Ok(()) } else { Err(Error::value("IPvFuture address is invalid")) };
    }
    if host.parse::<Ipv4Addr>().is_ok() {
        return Err(Error::value("An IPv4 address cannot be in brackets"));
    }
    let (address, zone) = host.split_once('%').map_or((host, None), |(address, zone)| (address, Some(zone)));
    if address.parse::<Ipv6Addr>().is_err() || zone.is_some_and(|zone| zone.is_empty() || zone.contains('%')) {
        return Err(Error::value(format!("{} does not appear to be an IPv4 or IPv6 address", str_repr(host))));
    }
    Ok(())
}

/// 有的字符兼容分解以后会变成 `/`、`@` 这些分隔符，不收。
fn check_characters(netloc: &str) -> Result<()> {
    let plain: String = netloc.chars().filter(|char| !"@:#?".contains(*char)).collect();
    let folded = unicode::nfkc(&plain);
    if !netloc.is_ascii() && *folded != *plain && folded.contains(['/', '?', '#', '@', ':']) {
        return Err(Error::value(format!("netloc '{netloc}' contains invalid characters under NFKC normalization")));
    }
    Ok(())
}
