//! `retainpdf books`：书库——列书、看一本、全文检索、改书名和阅读状态、打标签（2026-11-30），
//! 和书文件夹（把书库导出成 Markdown，`<数据目录>/books/`，给 AI 直接读、grep）。都经后端，后端得开着。

use std::process::ExitCode;

use anyhow::{bail, Result};
use clap::Subcommand;
use serde_json::{json, Value};

use crate::cmd::shared::{backend, checked_id, query_string, text};
use crate::context::{Backend, Ctx};
use crate::ui;

#[derive(Subcommand)]
pub enum BooksCommand {
    /// 列书（新入库的在前）
    List {
        /// 按书名、文件名找
        #[arg(long, short = 'q')]
        query: Option<String>,
        /// 只列这个阅读状态的：unread / reading / done
        #[arg(long)]
        status: Option<String>,
        #[arg(long, default_value_t = 50)]
        limit: u32,
        #[arg(long, default_value_t = 0)]
        offset: u32,
    },
    /// 看一本书：书名、页数、有没有译文、标签、能读的任务
    Show {
        /// 书编号
        book: String,
    },
    /// 在书的正文（原文和译文）里找
    Search {
        query: String,
        /// 只在这本书里找
        #[arg(long = "document", value_name = "书编号")]
        document: Option<String>,
        #[arg(long, default_value_t = 20)]
        limit: u32,
    },
    /// 改书名（之后自动命名不再盖掉）
    Rename { book: String, title: String },
    /// 改阅读状态：unread / reading / done
    Mark { book: String, status: String },
    /// 把书的标签设成正好这几个（按名字，没有的新建）；不给名字是全去掉
    Tag { book: String, tags: Vec<String> },
    /// 导出（或刷新）书文件夹；不给 --document 就导出整个书库，并删掉已经不在书库里的书的文件夹
    Export {
        /// 只导出这本书（书编号，可以给多次）
        #[arg(long = "document", value_name = "书编号")]
        documents: Vec<String>,
    },
}

fn print_export(view: &Value) {
    println!("书文件夹  {}", view["root"].as_str().unwrap_or(""));
    println!(
        "这次      {} 本：重新写了 {}，没变 {}，没有内容 {}，删掉旧文件夹 {}",
        view["documents"], view["exported"], view["unchanged"], view["empty"], view["removed"]
    );
    if let Some(failed) = view["failed"].as_array().filter(|failed| !failed.is_empty()) {
        println!("失败      {} 本", failed.len());
        for item in failed {
            println!("  {}  {}", item["document_id"].as_str().unwrap_or(""), item["message"].as_str().unwrap_or(""));
        }
    }
}

fn book_path(book: &str) -> Result<String> {
    Ok(format!("/api/v1/documents/{}", checked_id(book, "书编号")?))
}

fn print_book(book: &Value) {
    println!("书        {}", text(book, "/document_id"));
    println!("书名      {}", text(book, "/title"));
    println!("文件      {}（{} 页）", text(book, "/source_filename"), book["page_count"]);
    println!("译文      {}", if book["has_translation"].as_bool() == Some(true) { "有" } else { "还没有" });
    println!("阅读      {}", text(book, "/reading_status"));
    let tags: Vec<&str> = book["tags"].as_array().into_iter().flatten().map(|tag| text(tag, "/name")).collect();
    if !tags.is_empty() {
        println!("标签      {}", tags.join("、"));
    }
    let job = text(book, "/active_job_id");
    if !job.is_empty() {
        println!("任务      {job}");
    }
}

/// 标签名 → 编号；没有的新建（`POST /tags` 同名的已经有了就返回那个）。
fn tag_ids(backend: &Backend, names: &[String]) -> Result<Vec<String>> {
    let mut ids = Vec::new();
    for name in names.iter().map(|name| name.trim()).filter(|name| !name.is_empty()) {
        let tag = backend.post("/api/v1/tags", Some(&json!({ "name": name })))?;
        ids.push(text(&tag, "/tag_id").to_string());
    }
    Ok(ids)
}

pub fn run(ctx: &Ctx, action: BooksCommand) -> Result<ExitCode> {
    match action {
        BooksCommand::List { query, status, limit, offset } => {
            let backend = backend(ctx)?;
            let path = format!(
                "/api/v1/documents{}",
                query_string(&[
                    ("limit", limit.to_string()),
                    ("offset", if offset > 0 { offset.to_string() } else { String::new() }),
                    ("q", query.unwrap_or_default()),
                    ("reading_status", status.unwrap_or_default()),
                ])
            );
            let view = backend.get(&path)?;
            if ctx.json {
                ui::print_json(&view);
                return Ok(ExitCode::SUCCESS);
            }
            let books = view["documents"].as_array().cloned().unwrap_or_default();
            if books.is_empty() {
                println!("没有书");
            }
            for book in &books {
                let translated = if book["has_translation"].as_bool() == Some(true) { "有译文" } else { "未翻译" };
                println!("{}  {}  {} 页  {translated}", text(book, "/document_id"), text(book, "/title"), book["page_count"]);
            }
            if view["has_more"].as_bool() == Some(true) {
                println!("共 {} 本，还有更多：--offset {}", view["total"], offset as usize + books.len());
            }
            Ok(ExitCode::SUCCESS)
        }
        BooksCommand::Show { book } => {
            let view = backend(ctx)?.get(&book_path(&book)?)?;
            if ctx.json {
                ui::print_json(&view);
            } else {
                print_book(&view);
            }
            Ok(ExitCode::SUCCESS)
        }
        BooksCommand::Search { query, document, limit } => {
            let document = match document {
                Some(document) => checked_id(&document, "书编号")?,
                None => String::new(),
            };
            let path = format!("/api/v1/search{}", query_string(&[("q", query), ("limit", limit.to_string()), ("document_id", document)]));
            let view = backend(ctx)?.get(&path)?;
            if ctx.json {
                ui::print_json(&view);
                return Ok(ExitCode::SUCCESS);
            }
            let hits = view["hits"].as_array().cloned().unwrap_or_default();
            if hits.is_empty() {
                println!("没找到");
            }
            for hit in &hits {
                let page = hit["document_page"].as_i64().map(|page| format!("第 {page} 页")).unwrap_or_default();
                println!("\n{}  {page}  [{}]", text(hit, "/document_id"), text(hit, "/block_id"));
                for (label, pointer) in [("原文", "/source_snippet"), ("译文", "/translated_snippet")] {
                    let snippet = text(hit, pointer);
                    if !snippet.is_empty() {
                        println!("  {label}：{snippet}");
                    }
                }
            }
            Ok(ExitCode::SUCCESS)
        }
        BooksCommand::Rename { book, title } => {
            if title.trim().is_empty() {
                bail!("书名不能是空的");
            }
            let view = backend(ctx)?.call(reqwest::Method::PATCH, &book_path(&book)?, Some(&json!({ "title": title.trim() })))?;
            if ctx.json {
                ui::print_json(&view);
            } else {
                ui::ok(format!("书名改成「{}」", text(&view, "/title")));
            }
            Ok(ExitCode::SUCCESS)
        }
        BooksCommand::Mark { book, status } => {
            if !matches!(status.as_str(), "unread" | "reading" | "done") {
                bail!("阅读状态只能是 unread、reading 或 done");
            }
            let view = backend(ctx)?.call(reqwest::Method::PATCH, &book_path(&book)?, Some(&json!({ "reading_status": status })))?;
            if ctx.json {
                ui::print_json(&view);
            } else {
                ui::ok(format!("阅读状态：{}", text(&view, "/reading_status")));
            }
            Ok(ExitCode::SUCCESS)
        }
        BooksCommand::Tag { book, tags } => {
            let backend = backend(ctx)?;
            let path = format!("{}/tags", book_path(&book)?);
            let ids = tag_ids(backend, &tags)?;
            let view = backend.call(reqwest::Method::PUT, &path, Some(&json!({ "tag_ids": ids })))?;
            if ctx.json {
                ui::print_json(&view);
            } else {
                let names: Vec<&str> = view["tags"].as_array().into_iter().flatten().map(|tag| text(tag, "/name")).collect();
                ui::ok(if names.is_empty() { "标签全去掉了".to_string() } else { format!("标签：{}", names.join("、")) });
            }
            Ok(ExitCode::SUCCESS)
        }
        BooksCommand::Export { documents } => {
            let Some(backend) = ctx.writer()? else {
                bail!("后端没开：导出书文件夹要读译文、生成合并阅读，先打开 RetainPDF 再试");
            };
            if !ctx.json {
                println!("正在导出…");
            }
            let view = backend.post("/api/v1/book-folder/export", Some(&json!({ "document_ids": documents })))?;
            if ctx.json {
                ui::print_json(&view);
            } else {
                print_export(&view);
            }
            let failed = view["failed"].as_array().is_some_and(|failed| !failed.is_empty());
            Ok(if failed { ExitCode::from(1) } else { ExitCode::SUCCESS })
        }
    }
}
