//! 控制树的书库节点（2026-12-03，命令行和接口给 AI 用第 4 步）：列书、看一本、跨书搜、标签、改书名 / 阅读状态 / 标签、读写笔记。
//! 调的都是书库领域现成的函数（和前端走的接口同一套检查）；给模型的话都在 `text` 里。
//! 不给删书：书没有回收站，删了连任务、产物、笔记都找不回（用户定，等书有了回收站再加）。

use std::collections::HashMap;

use retainpdf_api_base::error::AppError;
use serde_json::{json, Value};

use super::{audit, book::take_chars, ControlCaller, ControlResultView};
use crate::notes::{create_note_view, list_notes_view, CreateNoteInput};
use crate::views::{ListDocumentsQuery, PatchDocumentInput, SearchQuery, SetDocumentTagsInput};
use crate::LibraryDeps;

pub(super) const DEFAULT_LIST_LIMIT: u64 = 20;
pub(super) const MAX_LIST_LIMIT: u64 = 50;
pub(super) const DEFAULT_SEARCH_LIMIT: u64 = 10;
pub(super) const MAX_SEARCH_LIMIT: u64 = 50;
pub(super) const READING_STATUSES: [&str; 3] = ["unread", "reading", "done"];
const MAX_NOTE_CHARS: usize = 4000;

pub(super) fn document_id_schema() -> Value {
    json!({"type": "string", "description": "书编号（list_books 给的 document_id）"})
}

pub(super) fn list_books_schema() -> Value {
    json!({
        "type": "object",
        "properties": {
            "query": {"type": "string", "description": "书名或原文件名里的字（不分大小写）；不给就是全部"},
            "tag_id": {"type": "string", "description": "只列打了这个标签的书（control_read /library/tags 看有哪些）"},
            "reading_status": {"type": "string", "enum": READING_STATUSES, "description": "unread 未读、reading 在读、done 读完"},
            "limit": {"type": "integer", "minimum": 1, "maximum": MAX_LIST_LIMIT, "description": format!("最多几本，默认 {DEFAULT_LIST_LIMIT}")},
            "offset": {"type": "integer", "minimum": 0, "description": "跳过前几本（翻页），默认 0"},
        },
        "additionalProperties": false,
    })
}

pub(super) fn get_book_schema() -> Value {
    json!({
        "type": "object",
        "properties": {"document_id": document_id_schema()},
        "required": ["document_id"],
        "additionalProperties": false,
    })
}

pub(super) fn search_library_schema() -> Value {
    json!({
        "type": "object",
        "properties": {
            "query": {"type": "string", "description": "要找的字或词"},
            "limit": {"type": "integer", "minimum": 1, "maximum": MAX_SEARCH_LIMIT, "description": format!("最多回几条，默认 {DEFAULT_SEARCH_LIMIT}")},
        },
        "required": ["query"],
        "additionalProperties": false,
    })
}

pub(super) fn update_book_schema() -> Value {
    json!({
        "type": "object",
        "properties": {
            "document_id": document_id_schema(),
            "title": {"type": "string", "description": "新书名"},
            "reading_status": {"type": "string", "enum": READING_STATUSES, "description": "unread 未读、reading 在读、done 读完"},
            "tag_ids": {"type": "array", "items": {"type": "string"},
                        "description": "这本书的全部标签（整组替换，空数组是去掉所有标签）；tag_id 从 control_read /library/tags 来"},
        },
        "required": ["document_id"],
        "additionalProperties": false,
    })
}

pub(super) fn list_notes_schema() -> Value {
    get_book_schema()
}

pub(super) fn add_note_schema() -> Value {
    json!({
        "type": "object",
        "properties": {
            "document_id": document_id_schema(),
            "page": {"type": "integer", "minimum": 1, "description": "钉在第几页（原文 PDF 的页码，从 1 开始）"},
            "body": {"type": "string", "maxLength": MAX_NOTE_CHARS, "description": "笔记内容"},
            "pane": {"type": "string", "enum": ["source", "translated"], "description": "钉在原文页还是译文页，默认 source"},
            "item_id": {"type": "string", "description": "钉在哪一块（read_pages、search_book 结果里方括号中的块编号），可选"},
        },
        "required": ["document_id", "page", "body"],
        "additionalProperties": false,
    })
}

// 参数 -------------------------------------------------------------------------------

/// 参数里只许有 schema 里的键：拼错的键不悄悄忽略。
pub(super) fn check_keys(args: &Value, allowed: &[&str]) -> Result<(), String> {
    let unknown: Vec<&str> = args.as_object().into_iter().flatten().map(|(key, _)| key.as_str()).filter(|key| !allowed.contains(key)).collect();
    if unknown.is_empty() {
        Ok(())
    } else {
        Err(format!("不认识的参数 {}；能给的是 {}。", unknown.join("、"), allowed.join("、")))
    }
}

pub(super) fn optional_string(args: &Value, key: &str) -> Result<Option<String>, String> {
    match args.get(key) {
        None | Some(Value::Null) => Ok(None),
        Some(Value::String(text)) => Ok(Some(text.trim().to_string()).filter(|text| !text.is_empty())),
        Some(_) => Err(format!("{key} 要是字符串")),
    }
}

pub(super) fn required_string(args: &Value, key: &str, what: &str) -> Result<String, String> {
    optional_string(args, key)?.ok_or_else(|| format!("缺参数 {key}（{what}）"))
}

pub(super) fn optional_integer(args: &Value, key: &str, min: u64, max: u64) -> Result<Option<u64>, String> {
    match args.get(key) {
        None | Some(Value::Null) => Ok(None),
        Some(value) => match value.as_u64() {
            Some(number) if (min..=max).contains(&number) => Ok(Some(number)),
            _ => Err(format!("{key} 要是 {min} 到 {max} 的整数")),
        },
    }
}

fn reading_status(args: &Value) -> Result<Option<String>, String> {
    let status = optional_string(args, "reading_status")?;
    match status {
        Some(status) if !READING_STATUSES.contains(&status.as_str()) => Err(format!("reading_status 只能是 {}", READING_STATUSES.join("、"))),
        other => Ok(other),
    }
}

fn status_word(status: &str) -> &str {
    match status {
        "unread" => "未读",
        "reading" => "在读",
        "done" => "读完",
        other => other,
    }
}

pub(super) fn invalid(text: impl Into<String>, title: &str) -> ControlResultView {
    ControlResultView::fail("invalid_input", text, title)
}

/// 书库函数报的错：找不到的说清是哪本（模型拿错了编号），别的照原话。
pub(super) fn failed(error: &AppError, document_id: Option<&str>, title: &str) -> ControlResultView {
    match (error, document_id) {
        (AppError::NotFound(_), Some(id)) => invalid(format!("书库里没有 document_id 为 {id} 的书：用 list_books 查书编号。"), title),
        _ => ControlResultView::fail("failed", format!("没有做成：{error}"), title),
    }
}

// 节点 -------------------------------------------------------------------------------

pub(super) fn list_books(deps: &LibraryDeps<'_>, args: &Value, title: &str) -> ControlResultView {
    let parsed = (|| -> Result<ListDocumentsQuery, String> {
        check_keys(args, &["query", "tag_id", "reading_status", "limit", "offset"])?;
        Ok(ListDocumentsQuery {
            limit: optional_integer(args, "limit", 1, MAX_LIST_LIMIT)?.unwrap_or(DEFAULT_LIST_LIMIT) as u32,
            offset: optional_integer(args, "offset", 0, u64::from(u32::MAX))?.unwrap_or(0) as u32,
            reading_status: reading_status(args)?,
            collection_id: None,
            tag_id: optional_string(args, "tag_id")?,
            job_id: None,
            q: optional_string(args, "query")?,
        })
    })();
    let query = match parsed {
        Ok(query) => query,
        Err(text) => return invalid(text, title),
    };
    let view = match crate::list_documents(deps, &query, "", None) {
        Ok(view) => view,
        Err(error) => return failed(&error, None, title),
    };
    if view.documents.is_empty() {
        let text = if view.total > 0 { format!("书库里符合的书有 {} 本，offset {} 之后没有了。", view.total, query.offset) } else { "没有符合的书。".to_string() };
        return ControlResultView { value: Some(json!({"total": view.total, "books": []})), ..ControlResultView::new(text.clone(), text, title) };
    }
    let start = query.offset as u64 + 1;
    let end = query.offset as u64 + view.documents.len() as u64;
    let mut lines = vec![format!("符合的书共 {} 本，这里是第 {start}–{end} 本：", view.total)];
    let mut books = Vec::new();
    for document in &view.documents {
        let tags: Vec<&str> = document.tags.iter().map(|tag| tag.name.as_str()).collect();
        let mut line = format!(
            "- 《{}》 document_id {}；{} 页；{}；{}",
            document.title,
            document.document_id,
            document.page_count,
            if document.has_translation { "有译文" } else { "还没有译文" },
            status_word(&document.reading_status)
        );
        if !tags.is_empty() {
            line.push_str(&format!("；标签：{}", tags.join("、")));
        }
        lines.push(line);
        books.push(json!({
            "document_id": document.document_id,
            "title": document.title,
            "page_count": document.page_count,
            "has_translation": document.has_translation,
            "reading_status": document.reading_status,
            "tags": tags,
        }));
    }
    if end < view.total {
        lines.push(format!("还有 {} 本：offset={end} 再列。", view.total - end));
    }
    ControlResultView {
        value: Some(json!({"total": view.total, "books": books})),
        ..ControlResultView::new(lines.join("\n"), format!("{} 本里的 {} 本", view.total, view.documents.len()), title)
    }
}

pub(super) fn get_book(deps: &LibraryDeps<'_>, args: &Value, title: &str) -> ControlResultView {
    let document_id = match check_keys(args, &["document_id"]).and_then(|()| required_string(args, "document_id", "书编号")) {
        Ok(id) => id,
        Err(text) => return invalid(text, title),
    };
    let document = match crate::get_document(deps, &document_id, "") {
        Ok(document) => document,
        Err(error) => return failed(&error, Some(&document_id), title),
    };
    let notes = deps.db.list_notes(&document_id).map(|notes| notes.len()).unwrap_or(0);
    let authors: Vec<String> = serde_json::from_str(&document.authors_json).unwrap_or_default();
    let tags: Vec<String> = document.tags.iter().map(|tag| format!("{}（{}）", tag.name, tag.tag_id)).collect();
    let mut lines = vec![
        format!("《{}》", document.title),
        format!("- document_id：{}", document.document_id),
        format!("- 原文件：{}，{} 页", document.source_filename, document.page_count),
    ];
    if !authors.is_empty() {
        lines.push(format!("- 作者：{}", authors.join("、")));
    }
    if let Some(year) = document.year {
        lines.push(format!("- 年份：{year}"));
    }
    if !document.doi.is_empty() {
        lines.push(format!("- DOI：{}", document.doi));
    }
    lines.push(format!("- {}", if document.has_translation { "有译文，能对照读" } else { "还没有译文" }));
    lines.push(format!("- 阅读状态：{}", status_word(&document.reading_status)));
    lines.push(format!("- 标签：{}", if tags.is_empty() { "没有".to_string() } else { tags.join("、") }));
    lines.push(format!("- 笔记：{notes} 条"));
    lines.push(format!("- 加进书库：{}", document.added_at));
    if let Some(opened) = &document.last_opened_at {
        lines.push(format!("- 上次打开：{opened}"));
    }
    lines.push("读内容用 read_pages、search_book（带这个 document_id），先 control_read /book/overview 看目录。".into());
    ControlResultView {
        value: Some(json!({
            "document_id": document.document_id,
            "title": document.title,
            "source_filename": document.source_filename,
            "page_count": document.page_count,
            "authors": authors,
            "year": document.year,
            "doi": document.doi,
            "has_translation": document.has_translation,
            "reading_status": document.reading_status,
            "tags": document.tags.iter().map(|tag| json!({"tag_id": tag.tag_id, "name": tag.name})).collect::<Vec<_>>(),
            "notes": notes,
            "added_at": document.added_at,
            "last_opened_at": document.last_opened_at,
        })),
        ..ControlResultView::new(lines.join("\n"), format!("《{}》", take_chars(&document.title, 40)), title)
    }
}

pub(super) fn search(deps: &LibraryDeps<'_>, args: &Value, title: &str) -> ControlResultView {
    let parsed = (|| -> Result<SearchQuery, String> {
        check_keys(args, &["query", "limit"])?;
        Ok(SearchQuery {
            q: required_string(args, "query", "要找的字或词")?,
            limit: optional_integer(args, "limit", 1, MAX_SEARCH_LIMIT)?.unwrap_or(DEFAULT_SEARCH_LIMIT) as u32,
            document_id: String::new(),
        })
    })();
    let query = match parsed {
        Ok(query) => query,
        Err(text) => return invalid(text, title),
    };
    let view = match crate::search_blocks_view(deps, &query, None) {
        Ok(view) => view,
        Err(error) => return failed(&error, None, title),
    };
    if view.hits.is_empty() {
        let text = format!("书库里没找到「{}」。换个说法（原文或译文的词）再试一次。", query.q);
        return ControlResultView { value: Some(json!({"hits": []})), ..ControlResultView::new(text.clone(), "没找到", title) };
    }
    let mut titles: HashMap<String, String> = HashMap::new();
    let mut lines = vec![format!("书库里「{}」的命中：", query.q)];
    let mut hits = Vec::new();
    for hit in &view.hits {
        let document_id = hit.hit.document_id.clone();
        let book_title = titles
            .entry(document_id.clone())
            .or_insert_with(|| deps.db.get_document(&document_id).map(|document| document.title).unwrap_or_else(|_| document_id.clone()))
            .clone();
        let page = hit.document_page.map(|page| format!("第 {page} 页")).unwrap_or_else(|| "页码不明".into());
        lines.push(format!("- 《{book_title}》（document_id {document_id}）{page} [{}]", hit.hit.block_id));
        if !hit.hit.source_snippet.trim().is_empty() {
            lines.push(format!("  原文：{}", hit.hit.source_snippet.trim()));
        }
        if !hit.hit.translated_snippet.trim().is_empty() {
            lines.push(format!("  译文：{}", hit.hit.translated_snippet.trim()));
        }
        hits.push(json!({
            "document_id": document_id,
            "title": book_title,
            "page": hit.document_page,
            "item_id": hit.hit.block_id,
            "source": hit.hit.source_snippet,
            "translated": hit.hit.translated_snippet,
        }));
    }
    if view.has_more {
        lines.push(format!("命中不止这 {} 条：加大 limit，或用 search_book 在一本书里找。", view.hits.len()));
    }
    lines.push("要读上下文：read_pages 带那本书的 document_id 和页码。".into());
    ControlResultView {
        value: Some(json!({"hits": hits, "has_more": view.has_more})),
        ..ControlResultView::new(lines.join("\n"), format!("{} 条命中", view.hits.len()), title)
    }
}

pub(super) fn tags(deps: &LibraryDeps<'_>, title: &str) -> ControlResultView {
    let view = match crate::list_tags_view(deps, None) {
        Ok(view) => view,
        Err(error) => return failed(&error, None, title),
    };
    if view.tags.is_empty() {
        let text = "书库里还没有标签（标签由用户在 RetainPDF 里建）。";
        return ControlResultView { value: Some(json!({"tags": []})), ..ControlResultView::new(text, text, title) };
    }
    let mut lines = vec!["书库里的标签：".to_string()];
    for tag in &view.tags {
        lines.push(format!("- {}（tag_id {}，{} 本）", tag.name, tag.tag_id, tag.document_count));
    }
    let value = view.tags.iter().map(|tag| json!({"tag_id": tag.tag_id, "name": tag.name, "document_count": tag.document_count})).collect::<Vec<_>>();
    ControlResultView { value: Some(json!({"tags": value})), ..ControlResultView::new(lines.join("\n"), format!("{} 个标签", view.tags.len()), title) }
}

pub(super) fn update_book(deps: &LibraryDeps<'_>, caller: &ControlCaller, args: &Value, title: &str) -> ControlResultView {
    let parsed = (|| -> Result<(String, Option<String>, Option<String>, Option<Vec<String>>), String> {
        check_keys(args, &["document_id", "title", "reading_status", "tag_ids"])?;
        let document_id = required_string(args, "document_id", "书编号")?;
        let new_title = optional_string(args, "title")?;
        let status = reading_status(args)?;
        let tag_ids = match args.get("tag_ids") {
            None | Some(Value::Null) => None,
            Some(Value::Array(items)) => Some(
                items.iter().map(|item| item.as_str().map(|id| id.trim().to_string()).ok_or("tag_ids 里要是字符串")).collect::<Result<Vec<_>, _>>()?,
            ),
            Some(_) => return Err("tag_ids 要是字符串数组".into()),
        };
        if new_title.is_none() && status.is_none() && tag_ids.is_none() {
            return Err("要改什么：title、reading_status、tag_ids 至少给一个".into());
        }
        Ok((document_id, new_title, status, tag_ids))
    })();
    let (document_id, new_title, status, tag_ids) = match parsed {
        Ok(parsed) => parsed,
        Err(text) => {
            audit(deps.data_root, caller, "library.update_book", "invalid_input");
            return invalid(text, title);
        }
    };
    let result = (|| -> Result<retainpdf_core::models::api::DocumentRecord, AppError> {
        let mut document = None;
        if new_title.is_some() || status.is_some() {
            document = Some(crate::patch_document(deps, &document_id, &PatchDocumentInput { title: new_title.clone(), reading_status: status.clone() }, "")?);
        }
        if let Some(tag_ids) = tag_ids.clone() {
            document = Some(crate::set_document_tags_view(deps, &document_id, SetDocumentTagsInput { tag_ids }, "")?);
        }
        Ok(document.expect("at least one change"))
    })();
    let view = match result {
        Ok(document) => {
            let mut changes = Vec::new();
            if new_title.is_some() {
                changes.push(format!("书名改成《{}》", document.title));
            }
            if status.is_some() {
                changes.push(format!("阅读状态改成{}", status_word(&document.reading_status)));
            }
            if tag_ids.is_some() {
                let names: Vec<&str> = document.tags.iter().map(|tag| tag.name.as_str()).collect();
                changes.push(if names.is_empty() { "标签清空了".to_string() } else { format!("标签现在是 {}", names.join("、")) });
            }
            let text = format!("改好了（document_id {}）：{}。", document.document_id, changes.join("；"));
            ControlResultView::new(text.clone(), text, title)
        }
        Err(AppError::NotFound(message)) if message.starts_with("tag") => invalid(format!("没有这个标签（{message}）：tag_id 从 control_read /library/tags 来。"), title),
        Err(error) => failed(&error, Some(&document_id), title),
    };
    audit(deps.data_root, caller, "library.update_book", if view.is_error { "failed" } else { "done" });
    view
}

pub(super) fn list_notes(deps: &LibraryDeps<'_>, args: &Value, title: &str) -> ControlResultView {
    let document_id = match check_keys(args, &["document_id"]).and_then(|()| required_string(args, "document_id", "书编号")) {
        Ok(id) => id,
        Err(text) => return invalid(text, title),
    };
    let view = match list_notes_view(deps, &document_id) {
        Ok(view) => view,
        Err(error) => return failed(&error, Some(&document_id), title),
    };
    if view.notes.is_empty() {
        let text = "这本书还没有笔记。";
        return ControlResultView { value: Some(json!({"notes": []})), ..ControlResultView::new(text, text, title) };
    }
    let mut lines = vec![format!("这本书的笔记（{} 条，按页排）：", view.notes.len())];
    for note in &view.notes {
        let pane = if note.pane == "translated" { "译文" } else { "原文" };
        let mut line = format!("- 第 {} 页{pane} [{}]：{}", note.page, note.note_id, note.body.trim());
        if !note.selected_text.trim().is_empty() {
            line.push_str(&format!("\n  摘的字：{}", take_chars(note.selected_text.trim(), 200)));
        }
        lines.push(line);
    }
    let value: Vec<Value> = view
        .notes
        .iter()
        .map(|note| json!({"note_id": note.note_id, "page": note.page, "pane": note.pane, "item_id": note.item_id, "body": note.body, "selected_text": note.selected_text, "created_at": note.created_at}))
        .collect();
    ControlResultView { value: Some(json!({"notes": value})), ..ControlResultView::new(lines.join("\n"), format!("{} 条笔记", view.notes.len()), title) }
}

pub(super) fn add_note(deps: &LibraryDeps<'_>, caller: &ControlCaller, args: &Value, title: &str) -> ControlResultView {
    let parsed = (|| -> Result<(String, CreateNoteInput), String> {
        check_keys(args, &["document_id", "page", "body", "pane", "item_id"])?;
        let document_id = required_string(args, "document_id", "书编号")?;
        let page = optional_integer(args, "page", 1, u64::from(u32::MAX))?.ok_or("缺参数 page（第几页，从 1 开始）")? as u32;
        let body = required_string(args, "body", "笔记内容")?;
        if body.chars().count() > MAX_NOTE_CHARS {
            return Err(format!("body 太长：最多 {MAX_NOTE_CHARS} 字"));
        }
        let pane = optional_string(args, "pane")?.unwrap_or_else(|| "source".into());
        if pane != "source" && pane != "translated" {
            return Err("pane 只能是 source 或 translated".into());
        }
        Ok((
            document_id,
            CreateNoteInput {
                pane,
                page,
                body,
                translation_version_id: None,
                item_id: optional_string(args, "item_id")?,
                point: None,
                selected_text: None,
                conversation_id: None,
                message_id: None,
                important: false,
            },
        ))
    })();
    let (document_id, input) = match parsed {
        Ok(parsed) => parsed,
        Err(text) => {
            audit(deps.data_root, caller, "library.add_note", "invalid_input");
            return invalid(text, title);
        }
    };
    let view = match create_note_view(deps, &document_id, &input) {
        Ok(note) => {
            let text = format!("记好了：第 {} 页的笔记 [{}]。用户在阅读页能看到、能删。", note.page, note.note_id);
            ControlResultView { value: Some(json!({"note_id": note.note_id})), ..ControlResultView::new(text.clone(), text, title) }
        }
        Err(AppError::NotFound(message)) if !message.starts_with("document") => invalid(format!("没有记上：{message}"), title),
        Err(error) => failed(&error, Some(&document_id), title),
    };
    audit(deps.data_root, caller, "library.add_note", if view.is_error { "failed" } else { "done" });
    view
}
