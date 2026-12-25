//! 本机 agent 用我们的读书工具时，工具卡片写人看得懂的标题（2026-12-25）。
//!
//! 各家报 MCP 工具的样子不一样：Claude Code 是 `mcp__retainpdf__read_pages`，Codex 是 `retainpdf/read_pages`，OpenCode 把 MCP 工具
//! 藏在一个叫 `execute` 的工具后面、参数是一段脚本（`tools.retainpdf.read_pages({pages:[12]})`），界面上只有一个「execute」。
//! 这里认出调的是我们的哪几个工具，把标题换成和自带 agent 一样的话（「读第 12 页」），`kind` 换成对应的（图标跟着对）；
//! 认不出的原样不动。标题和参数常分在几条更新里来，所以记着每个工具上次认出来的样子。

use std::collections::HashMap;

use serde_json::Value;

const SERVER: &str = "retainpdf";
/// 标题里最多写几个工具、一个工具最多写几页、要找的字最多写多长。
const MAX_CALLS: usize = 3;
const MAX_PAGES: usize = 5;
const MAX_QUERY_CHARS: usize = 40;
/// 记着多少个工具；多了就从头记（只影响标题）。
const MAX_REMEMBERED: usize = 2000;

#[derive(Debug, Default)]
pub struct ToolTitles {
    known: HashMap<String, (String, &'static str)>,
}

impl ToolTitles {
    /// `session/update` 的 `update`：认得出是我们的工具就换标题和 `kind`。返回改没改。
    pub fn rewrite(&mut self, update: &mut Value) -> bool {
        let announced = match update.get("sessionUpdate").and_then(Value::as_str) {
            Some("tool_call") => true,
            Some("tool_call_update") => false,
            _ => return false,
        };
        let Some(id) = update.get("toolCallId").and_then(Value::as_str).map(str::to_string) else { return false };
        if let Some(friendly) = recognize(update) {
            if self.known.len() >= MAX_REMEMBERED {
                self.known.clear();
            }
            self.known.insert(id.clone(), friendly);
        } else if !self.known.contains_key(&id) || !(announced || update.get("title").is_some_and(Value::is_string) || update.get("kind").is_some_and(Value::is_string)) {
            // 不认识；或者认识、这条没带标题，不用再说一遍
            return false;
        }
        let (title, kind) = &self.known[&id];
        update["title"] = Value::String(title.clone());
        update["kind"] = Value::String((*kind).into());
        true
    }
}

fn recognize(update: &Value) -> Option<(String, &'static str)> {
    let input = update.get("rawInput").unwrap_or(&Value::Null);
    if let Some(code) = input.get("code").and_then(Value::as_str) {
        return from_script(code);
    }
    let name = ["name", "title"].iter().filter_map(|key| update.get(*key).and_then(Value::as_str)).find_map(own_tool)?;
    // Codex 把参数放在 arguments 里
    let arguments = input.get("arguments").filter(|arguments| arguments.is_object()).unwrap_or(input);
    describe(name, &Arguments::Json(arguments))
}

/// `mcp__retainpdf__read_pages`、`retainpdf_read_pages`、`retainpdf/read_pages`、`Tool: retainpdf.read_pages` → `read_pages`。
fn own_tool(text: &str) -> Option<&str> {
    let start = text.rfind(SERVER)? + SERVER.len();
    let rest = text[start..].trim_start_matches(|ch: char| !ch.is_ascii_alphanumeric());
    if rest.len() == text[start..].len() {
        return None;
    }
    let end = rest.find(|ch: char| !(ch.is_ascii_alphanumeric() || ch == '_')).unwrap_or(rest.len());
    Some(&rest[..end]).filter(|name| !name.is_empty())
}

/// 一段脚本里调了我们的哪几个工具。
fn from_script(code: &str) -> Option<(String, &'static str)> {
    let needle = format!("{SERVER}.");
    let mut calls: Vec<(String, &'static str)> = Vec::new();
    let mut rest = code;
    while let Some(at) = rest.find(&needle) {
        rest = &rest[at + needle.len()..];
        let end = rest.find(|ch: char| !(ch.is_ascii_alphanumeric() || ch == '_')).unwrap_or(rest.len());
        let (name, after) = rest.split_at(end);
        if let Some(arguments) = after.trim_start().strip_prefix('(') {
            // 参数到下一次调用之前；字符串里的括号不细究，只从里面找几个键
            let until = arguments.find(&needle).unwrap_or(arguments.len());
            if let Some(call) = describe(name, &Arguments::Script(&arguments[..until])) {
                if !calls.contains(&call) {
                    calls.push(call);
                }
            }
        }
        rest = after;
    }
    if calls.is_empty() {
        // OpenCode 先用 search 找有哪些工具
        return (code.contains("search(") && code.contains(SERVER)).then(|| ("找读书工具".into(), "search"));
    }
    let kind = calls[0].1;
    let more = if calls.len() > MAX_CALLS { "……" } else { "" };
    let titles: Vec<&str> = calls.iter().take(MAX_CALLS).map(|(title, _)| title.as_str()).collect();
    Some((format!("{}{more}", titles.join("，")), kind))
}

enum Arguments<'a> {
    Json(&'a Value),
    Script(&'a str),
}

impl Arguments<'_> {
    /// 脚本里 `key: 值` 的值从哪儿起。
    fn script_value<'b>(script: &'b str, key: &str) -> Option<&'b str> {
        let mut from = 0;
        while let Some(at) = script[from..].find(key).map(|at| at + from) {
            let before = script[..at].chars().next_back();
            let after = script[at + key.len()..].trim_start_matches(['"', '\'']).trim_start();
            if !before.is_some_and(|ch| ch.is_alphanumeric() || ch == '_') {
                if let Some(value) = after.strip_prefix(':') {
                    return Some(value.trim_start());
                }
            }
            from = at + key.len();
        }
        None
    }

    fn text(&self, key: &str) -> Option<String> {
        match self {
            Self::Json(value) => value.get(key).and_then(Value::as_str).map(str::to_string),
            Self::Script(script) => {
                let value = Self::script_value(script, key)?;
                let quote = value.chars().next().filter(|ch| matches!(ch, '"' | '\'' | '`'))?;
                let inner = &value[quote.len_utf8()..];
                inner.find(quote).map(|end| inner[..end].to_string())
            }
        }
        .filter(|text| !text.trim().is_empty())
    }

    /// 一个数，或者一串数。脚本里写的是变量就没有。
    fn numbers(&self, key: &str) -> Vec<u64> {
        match self {
            Self::Json(value) => match value.get(key) {
                Some(Value::Array(items)) => items.iter().filter_map(Value::as_u64).collect(),
                Some(one) => one.as_u64().into_iter().collect(),
                None => Vec::new(),
            },
            Self::Script(script) => {
                let Some(value) = Self::script_value(script, key) else { return Vec::new() };
                let list = match value.strip_prefix('[') {
                    Some(list) => list.split(']').next().unwrap_or(""),
                    None => &value[..value.find(|ch: char| !ch.is_ascii_digit()).unwrap_or(value.len())],
                };
                list.split(',').filter_map(|number| number.trim().parse().ok()).collect()
            }
        }
    }
}

/// 和自带 agent 的 `tool_title`（`backend/ask-agent` 的 `tools.py`、`pi-agent` 的 `book.ts`）一样的话。
fn describe(name: &str, arguments: &Arguments<'_>) -> Option<(String, &'static str)> {
    let pages = |key: &str| -> Option<String> {
        let numbers = arguments.numbers(key);
        let shown: Vec<String> = numbers.iter().take(MAX_PAGES).map(u64::to_string).collect();
        (!shown.is_empty()).then(|| format!("第 {}{} 页", shown.join("、"), if numbers.len() > MAX_PAGES { "……" } else { "" }))
    };
    let clip = |text: String| -> String {
        let text = text.split_whitespace().collect::<Vec<_>>().join(" ");
        if text.chars().count() > MAX_QUERY_CHARS { text.chars().take(MAX_QUERY_CHARS).chain(['…']).collect() } else { text }
    };
    Some(match name {
        "read_pages" => (pages("pages").map_or("读书".into(), |pages| format!("读{pages}")), "read"),
        "search_book" => (arguments.text("query").map_or("在书里找".into(), |query| format!("在书里找「{}」", clip(query))), "search"),
        "view_page" => {
            let side = if arguments.text("side").as_deref() == Some("translated") { "译文" } else { "原文" };
            (pages("page").map_or("看书页的图".into(), |page| format!("看{page}的{side}图")), "fetch")
        }
        "control_read" => match arguments.text("path").as_deref() {
            Some("/book/overview") => ("看这本书的目录".into(), "read"),
            _ => ("看这本书的资料".into(), "read"),
        },
        "control_list" => ("看能用哪些功能".into(), "search"),
        "control_invoke" => match arguments.text("id").as_deref() {
            Some("book.revise_translation") => ("改译文".into(), "edit"),
            Some("book.read_pages") => ("读书".into(), "read"),
            Some("book.search") => ("在书里找".into(), "search"),
            Some("book.page_image") => ("看书页的图".into(), "fetch"),
            _ => return None,
        },
        "remember" => ("记下来".into(), "other"),
        "search_memories" => ("翻以前记的".into(), "search"),
        _ => return None,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn title(update: Value) -> Option<(String, String)> {
        let mut update = update;
        ToolTitles::default()
            .rewrite(&mut update)
            .then(|| (update["title"].as_str().unwrap().to_string(), update["kind"].as_str().unwrap().to_string()))
    }

    fn script(code: &str) -> Option<String> {
        title(json!({"sessionUpdate": "tool_call_update", "toolCallId": "t", "title": "execute", "kind": "execute", "rawInput": {"code": code}}))
            .map(|(title, _)| title)
    }

    /// OpenCode：真跑时抄下来的脚本。
    #[test]
    fn scripts_say_which_book_tools_they_call() {
        for (code, expected) in [
            ("const page = await tools.retainpdf.read_pages({pages:[12], side:\"both\"});\nreturn page;", "读第 12 页"),
            ("const pages = await tools.retainpdf.read_pages({pages:[1,2,4,5,6,7], side:\"both\"});\nreturn pages;", "读第 1、2、4、5、6…… 页"),
            (
                "const [overview, hits] = await Promise.all([\n  tools.retainpdf.control_read({path:\"/book/overview\"}),\n  tools.retainpdf.search_book({query:\"Hartree-Fock\", limit: 5})\n]);",
                "看这本书的目录，在书里找「Hartree-Fock」",
            ),
            ("const found = search({query: \"read_pages\", namespace: \"retainpdf\"});\nreturn found;", "找读书工具"),
            ("await tools.retainpdf.control_invoke({\n  id: \"book.revise_translation\",\n  args: {item_id: \"p003-b0000\"}})", "改译文"),
            ("await tools.retainpdf.view_page({page: 3, side: 'translated'})", "看第 3 页的译文图"),
            // 页码是变量：不瞎猜
            ("for (const n of list) await tools.retainpdf.read_pages({pages: [n]})", "读书"),
        ] {
            assert_eq!(script(code).as_deref(), Some(expected), "{code}");
        }
        assert_eq!(script("const x = await tools.github.search({query:\"a\"})"), None, "别人的工具不动");
        // 很长的中文、没关上的括号都不能 panic
        assert!(script(&format!("tools.retainpdf.search_book({{query:\"{}\"}})", "很长".repeat(50))).unwrap().ends_with("…」"));
        assert_eq!(script("tools.retainpdf.search_book({query:\"没关上").as_deref(), Some("在书里找"));
        assert_eq!(script("tools.retainpdf."), None);
    }

    #[test]
    fn other_agents_name_the_tool_directly() {
        for (name, input) in [
            ("mcp__retainpdf__read_pages", json!({"pages": [3, 4]})),
            ("retainpdf_read_pages", json!({"pages": [3, 4]})),
            ("Tool: retainpdf/read_pages", json!({"server": "retainpdf", "tool": "read_pages", "arguments": {"pages": [3, 4]}})),
        ] {
            let update = json!({"sessionUpdate": "tool_call", "toolCallId": "t", "title": name, "kind": "other", "rawInput": input});
            assert_eq!(title(update), Some(("读第 3、4 页".into(), "read".into())), "{name}");
        }
        for name in ["Read retainpdf", "retainpdfx", "Bash", "cat /x/retainpdf/README.md"] {
            assert_eq!(title(json!({"sessionUpdate": "tool_call", "toolCallId": "t", "title": name, "kind": "read"})), None, "{name}");
        }
    }

    /// 标题先来、脚本后来、最后又报一遍原来的标题：认出来以后一直是人话。没带标题的更新不多说。
    #[test]
    fn a_recognized_tool_keeps_its_title() {
        let mut titles = ToolTitles::default();
        let mut step = |update: Value| {
            let mut update = update;
            titles.rewrite(&mut update);
            update.get("title").and_then(Value::as_str).map(str::to_string)
        };
        let base = |more: Value| {
            let mut update = json!({"sessionUpdate": "tool_call_update", "toolCallId": "t"});
            update.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
            update
        };
        assert_eq!(step(json!({"sessionUpdate": "tool_call", "toolCallId": "t", "title": "execute", "kind": "execute", "rawInput": {}})).as_deref(), Some("execute"));
        assert_eq!(step(base(json!({"rawInput": {"code": "tools.retainpdf.read_pages({pages:[2]})"}}))).as_deref(), Some("读第 2 页"));
        assert_eq!(step(base(json!({"status": "in_progress"}))), None);
        assert_eq!(step(base(json!({"title": "execute", "status": "completed"}))).as_deref(), Some("读第 2 页"));
        assert_eq!(step(json!({"sessionUpdate": "tool_call_update", "toolCallId": "u", "title": "execute"})).as_deref(), Some("execute"));
    }
}
