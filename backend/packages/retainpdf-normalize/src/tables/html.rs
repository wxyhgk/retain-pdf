//! 把 HTML 切成标签和文字，切法和 Python 3.11 的 `html.parser` 一样（它按 HTML5 的规矩容忍写坏的标签）。
use super::entities::unescape;
use crate::py::{self, Result};

pub enum Event<'a> {
    /// 标签名、属性名都是小写；没写值的属性是 `None`。
    Start(&'a str, &'a [(String, Option<String>)]),
    End(&'a str),
    Text(&'a str),
}

/// 里面的东西不当 HTML 看，一直到它自己的结束标签；`plaintext` 一直到末尾。
const RAW_TEXT: [&str; 7] = ["script", "style", "xmp", "iframe", "noembed", "noframes", "plaintext"];
/// 同上，但字符引用照样换。
const ESCAPABLE_TEXT: [&str; 2] = ["textarea", "title"];

fn is_blank(byte: u8) -> bool {
    matches!(byte, b'\t' | b'\n' | b'\r' | 0x0c | b' ')
}

/// 从 `from` 起连着满足 `keep` 的一段到哪里为止。
fn run(html: &[u8], from: usize, keep: impl Fn(u8) -> bool) -> usize {
    html[from..].iter().position(|byte| !keep(*byte)).map_or(html.len(), |len| from + len)
}

/// 从头到尾读一遍，逐个交给 `handle`。注释、`<!DOCTYPE>` 一类不交。
pub fn parse(html: &str, mut handle: impl FnMut(Event)) -> Result<()> {
    let bytes = html.as_bytes();
    let mut raw: Option<String> = None;
    let mut at = 0;
    while at < html.len() {
        let next = match &raw {
            None => html[at..].find('<'),
            Some(name) if name == "plaintext" => None,
            // 找不到结束标签：剩下的全是它里面的字。
            Some(name) => find_end(&html[at..], name),
        };
        let start = next.map_or(html.len(), |len| at + len);
        if start > at {
            let escapable = raw.as_deref().is_none_or(|name| ESCAPABLE_TEXT.contains(&name));
            match escapable {
                true => handle(Event::Text(&unescape(&html[at..start])?)),
                false => handle(Event::Text(&html[at..start])),
            }
            at = start;
            continue;
        }
        let rest = &html[at..];
        let letter = |offset: usize| bytes.get(at + offset).is_some_and(u8::is_ascii_alphabetic);
        let after = |offset: usize, mark: &str| rest.get(offset..)?.find(mark).map(|len| at + offset + len + mark.len());
        // 没写完的标签、注释把剩下的全吞掉。
        let end = if letter(1) {
            start_tag(html, at, &mut raw, &mut handle)?
        } else if rest.starts_with("</") {
            if rest.len() == 2 {
                handle(Event::Text("</"));
                None
            } else if !letter(2) {
                after(2, ">")
            } else {
                end_tag(html, at).map(|(name, end)| {
                    handle(Event::End(&name));
                    raw = None;
                    end
                })
            }
        } else if rest.starts_with("<!--") {
            comment_end(rest).map(|len| at + len)
        } else if rest.starts_with("<![CDATA[") {
            after(9, "]]>")
        } else if rest.starts_with("<?") || rest.starts_with("<!") {
            after(2, ">")
        } else {
            handle(Event::Text("<"));
            Some(at + 1)
        };
        at = end.unwrap_or(html.len());
    }
    Ok(())
}

/// `</name` 后面跟着空白、`/`、`>` 的地方。
fn find_end(html: &str, name: &str) -> Option<usize> {
    let bytes = html.as_bytes();
    html.match_indices("</").map(|(at, _)| at).find(|at| {
        let from = at + 2;
        let to = from + name.len();
        bytes.get(from..to).is_some_and(|found| found.eq_ignore_ascii_case(name.as_bytes()))
            && bytes.get(to).is_some_and(|byte| is_blank(*byte) || matches!(byte, b'/' | b'>'))
    })
}

/// 注释有多长：到 `-->`、`--!>`；都没有时，紧跟着 `>`、`->` 的也算完。
fn comment_end(html: &str) -> Option<usize> {
    let body = &html[4..];
    let closed = ["-->", "--!>"].into_iter().filter_map(|mark| Some(body.find(mark)? + mark.len())).min();
    let abrupt = || if body.starts_with('>') { Some(1) } else { body.starts_with("->").then_some(2) };
    closed.or_else(abrupt).map(|len| len + 4)
}

/// 一个属性：名字、值，和后面从哪里接着读。`None` 是这里没有属性。
struct Attribute<'a> {
    name: &'a str,
    value: Option<&'a str>,
    end: usize,
}

fn attribute(html: &str, at: usize) -> Option<Attribute<'_>> {
    let bytes = html.as_bytes();
    let before = bytes[at - 1];
    if !(is_blank(before) || matches!(before, b'\'' | b'"' | b'/')) {
        return None;
    }
    let first = html[at..].chars().next().filter(|char| !matches!(char, '\t' | '\n' | '\r' | '\x0c' | ' ' | '/' | '>'))?;
    let name_end = run(bytes, at + first.len_utf8(), |byte| !is_blank(byte) && !matches!(byte, b'/' | b'=' | b'>'));
    let name = &html[at..name_end];
    let equals = run(bytes, name_end, is_blank);
    if bytes.get(equals) != Some(&b'=') {
        return Some(Attribute { name, value: None, end: name_end });
    }
    let from = run(bytes, equals + 1, is_blank);
    let (value, end) = match bytes.get(from) {
        Some(quote @ (b'\'' | b'"')) => match html[from + 1..].find(char::from(*quote)) {
            Some(len) => (&html[from + 1..from + 1 + len], from + len + 2),
            // 引号没配对：等号后面有空白的，值是空的，引号算下一个属性的开头；没有空白的，等号也不要了。
            None if from > equals + 1 => ("", from - 1),
            None => return Some(Attribute { name, value: None, end: name_end }),
        },
        _ => {
            let end = run(bytes, from, |byte| !is_blank(byte) && byte != b'>');
            (&html[from..end], end)
        }
    };
    Some(Attribute { name, value: Some(value), end })
}

/// 标签读到哪里：名字后面的属性全读完，还没算上 `>`。
fn tag_end(html: &str, name_end: usize) -> usize {
    let bytes = html.as_bytes();
    let skip = |at| run(bytes, at, |byte| is_blank(byte) || byte == b'/');
    let mut at = skip(name_end);
    while let Some(found) = attribute(html, at) {
        at = skip(found.end);
    }
    at
}

fn name_end(html: &str, from: usize) -> usize {
    run(html.as_bytes(), from, |byte| !is_blank(byte) && !matches!(byte, b'/' | b'>'))
}

fn end_tag(html: &str, at: usize) -> Option<(String, usize)> {
    html[at + 2..].find('>')?;
    let name_end = name_end(html, at + 2);
    let end = tag_end(html, name_end);
    // 读完以后看最后一个字是不是 `>`：正好停在 `>` 前面，或者末尾那个字就是（`<a b='>'` 不算，引号在后面）。
    let end = end + usize::from(html[end..].starts_with('>'));
    html[..end].ends_with('>').then(|| (html[at + 2..name_end].to_lowercase(), end))
}

fn start_tag(
    html: &str, at: usize, raw: &mut Option<String>, handle: &mut impl FnMut(Event),
) -> Result<Option<usize>> {
    let bytes = html.as_bytes();
    let name_end = name_end(html, at + 1);
    let end = tag_end(html, name_end);
    let end = end + usize::from(html[end..].starts_with('>'));
    if !html[..end].ends_with('>') {
        return Ok(None);
    }
    // 空白和不紧挨着 `>` 的 `/`。
    let skip = |mut at: usize| {
        while bytes.get(at).is_some_and(|byte| is_blank(*byte) || (*byte == b'/' && bytes.get(at + 1) != Some(&b'>'))) {
            at += 1;
        }
        at
    };
    let mut attributes = Vec::new();
    let mut next = skip(name_end);
    while next < end {
        let Some(found) = attribute(html, next) else { break };
        let value = found.value.map(unescape).transpose()?;
        attributes.push((found.name.to_lowercase(), value));
        next = skip(found.end);
    }
    let name = html[at + 1..name_end].to_lowercase();
    let rest = html.get(next..end).unwrap_or("");
    match py::strip(rest) {
        ">" => {
            handle(Event::Start(&name, &attributes));
            if RAW_TEXT.contains(&name.as_str()) || ESCAPABLE_TEXT.contains(&name.as_str()) {
                *raw = Some(name);
            }
        }
        "/>" => {
            handle(Event::Start(&name, &attributes));
            handle(Event::End(&name));
        }
        _ => handle(Event::Text(&html[at..end])),
    }
    Ok(Some(end))
}
