//! 网址拆成几段，照 Python 的 `urllib.parse`。
use retainpdf_py::{is_space, str_repr, Error, Result};

/// `urlparse` 的几段；`path` 不含参数、问号后面的。
#[derive(Debug, PartialEq, Eq)]
pub struct Url<'a> {
    pub scheme: String,
    pub netloc: &'a str,
    pub path: &'a str,
}

impl<'a> Url<'a> {
    /// 方括号不成对是 `ValueError`。
    pub fn parse(text: &'a str) -> Result<Self> {
        let text = text.trim_start_matches(|char| char <= ' ');
        let is_scheme = |scheme: &str| {
            scheme.starts_with(|char: char| char.is_ascii_alphabetic())
                && scheme.bytes().all(|byte| byte.is_ascii_alphanumeric() || b"+-.".contains(&byte))
        };
        let (scheme, rest) = match text.split_once(':') {
            Some((scheme, rest)) if is_scheme(scheme) => (scheme.to_ascii_lowercase(), rest),
            _ => (String::new(), text),
        };
        let end = |text: &str, marks: &[char]| text.find(marks).unwrap_or(text.len());
        let (netloc, rest) = match rest.strip_prefix("//") {
            Some(rest) => rest.split_at(end(rest, &['/', '?', '#'])),
            None => ("", rest),
        };
        if netloc.contains('[') != netloc.contains(']') {
            return Err(Error::value("Invalid IPv6 URL"));
        }
        Ok(Self { scheme, netloc, path: &rest[..end(rest, &['?', '#'])] })
    }

    fn host_port(&self) -> (&'a str, Option<&'a str>) {
        let place = self.netloc.rsplit_once('@').map_or(self.netloc, |(_, place)| place);
        if let Some((_, rest)) = place.split_once('[') {
            let (host, rest) = rest.split_once(']').unwrap_or((rest, ""));
            return (host, rest.split_once(':').map(|(_, port)| port).filter(|port| !port.is_empty()));
        }
        match place.split_once(':') {
            Some((host, port)) => (host, Some(port).filter(|port| !port.is_empty())),
            None => (place, None),
        }
    }

    /// `hostname`，小写；没有是空串。
    pub fn host(&self) -> String {
        self.host_port().0.to_lowercase()
    }

    /// `port`；不是数字、超过 65535 是 `ValueError`。
    pub fn port(&self) -> Result<Option<u16>> {
        let Some(port) = self.host_port().1 else { return Ok(None) };
        if !port.bytes().all(|byte| byte.is_ascii_digit()) {
            return Err(Error::value(format!("Port could not be cast to integer value as {}", str_repr(port))));
        }
        port.parse().map(Some).map_err(|_| Error::value("Port out of range 0-65535"))
    }

    pub fn is_http(&self) -> bool {
        matches!(&*self.scheme, "http" | "https") && !self.netloc.is_empty()
    }
}

/// `model_wire.hostname`：认服务商用，解析不了是空串。
pub fn hostname(base_url: &str) -> String {
    Url::parse(base_url.trim_matches(is_space)).map(|url| url.host()).unwrap_or_default()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_urls() {
        let url = Url::parse("HTTPS://u:p@API.x.com:8443/v1/?q#f").unwrap();
        assert_eq!((&*url.scheme, url.netloc, url.path), ("https", "u:p@API.x.com:8443", "/v1/"));
        assert_eq!((url.host(), url.port().unwrap()), ("api.x.com".into(), Some(8443)));
        assert_eq!(hostname(" http://[::1]:11434/v1"), "::1");
        assert_eq!(hostname("api.x.com/v1"), "");
        assert!(Url::parse("http://[::1/v1").is_err());
        assert!(Url::parse("http://x:9x").unwrap().port().is_err());
    }
}
