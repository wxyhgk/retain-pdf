//! `retainpdf notes`：阅读页笔记——列、记、改、删（进回收站）。经后端（`/api/v1/documents/{书}/notes`，契约 `reader-notes.v1`），
//! 后端得开着（2026-11-30）。

use std::io::Read;
use std::process::ExitCode;

use anyhow::{bail, Result};
use clap::Subcommand;
use serde_json::{json, Map, Value};

use crate::cmd::shared::{backend, checked_id, text};
use crate::context::Ctx;
use crate::ui;

#[derive(Subcommand)]
pub enum NotesCommand {
    /// 列一本书的笔记（按页排）
    List { book: String },
    /// 记一条
    Add {
        book: String,
        /// 正文（Markdown）；写 - 从标准输入读
        body: String,
        /// 第几页（原文 PDF 的页码，从 1 起）
        #[arg(long)]
        page: u32,
        /// 记在原文（source）还是译文（translated）上
        #[arg(long, default_value = "source")]
        pane: String,
        /// 钉在哪一块（块编号，例如 p012-b0003）
        #[arg(long = "item", value_name = "块编号")]
        item: Option<String>,
        /// 引的那段原文或译文
        #[arg(long = "quote", value_name = "引文")]
        quote: Option<String>,
    },
    /// 改正文
    Edit {
        book: String,
        note: String,
        /// 新的正文；写 - 从标准输入读
        body: String,
    },
    /// 删（进回收站）
    Rm { book: String, note: String },
}

fn read_body(body: String) -> Result<String> {
    let body = if body == "-" {
        let mut text = String::new();
        std::io::stdin().read_to_string(&mut text)?;
        text
    } else {
        body
    };
    if body.trim().is_empty() {
        bail!("笔记正文不能是空的");
    }
    Ok(body)
}

fn notes_path(book: &str) -> Result<String> {
    Ok(format!("/api/v1/documents/{}/notes", checked_id(book, "书编号")?))
}

fn note_path(book: &str, note: &str) -> Result<String> {
    Ok(format!("{}/{}", notes_path(book)?, checked_id(note, "笔记编号")?))
}

fn first_line(body: &str) -> String {
    let line = body.lines().map(str::trim).find(|line| !line.is_empty()).unwrap_or("");
    let mut short: String = line.chars().take(60).collect();
    if line.chars().count() > 60 {
        short.push('…');
    }
    short
}

pub fn run(ctx: &Ctx, action: NotesCommand) -> Result<ExitCode> {
    let backend = backend(ctx)?;
    let view = match action {
        NotesCommand::List { book } => {
            let view = backend.get(&notes_path(&book)?)?;
            if !ctx.json {
                let notes = view["notes"].as_array().cloned().unwrap_or_default();
                if notes.is_empty() {
                    println!("没有笔记");
                }
                for note in &notes {
                    let pane = if text(note, "/pane") == "translated" { "译文" } else { "原文" };
                    println!("{}  第 {} 页 {pane}  {}", text(note, "/note_id"), note["page"], first_line(text(note, "/body")));
                }
                return Ok(ExitCode::SUCCESS);
            }
            view
        }
        NotesCommand::Add { book, body, page, pane, item, quote } => {
            if !matches!(pane.as_str(), "source" | "translated") {
                bail!("--pane 只能是 source 或 translated");
            }
            let mut input = Map::new();
            input.insert("pane".into(), json!(pane));
            input.insert("page".into(), json!(page));
            input.insert("body".into(), json!(read_body(body)?));
            if let Some(item) = item.filter(|item| !item.trim().is_empty()) {
                input.insert("item_id".into(), json!(item.trim()));
            }
            if let Some(quote) = quote.filter(|quote| !quote.trim().is_empty()) {
                input.insert("selected_text".into(), json!(quote));
            }
            let view = backend.post(&notes_path(&book)?, Some(&Value::Object(input)))?;
            if !ctx.json {
                ui::ok(format!("记下了 {}（第 {} 页）", text(&view, "/note_id"), view["page"]));
                return Ok(ExitCode::SUCCESS);
            }
            view
        }
        NotesCommand::Edit { book, note, body } => {
            let view = backend.call(reqwest::Method::PATCH, &note_path(&book, &note)?, Some(&json!({ "body": read_body(body)? })))?;
            if !ctx.json {
                ui::ok(format!("改好了 {}", text(&view, "/note_id")));
                return Ok(ExitCode::SUCCESS);
            }
            view
        }
        NotesCommand::Rm { book, note } => {
            let view = backend.call(reqwest::Method::DELETE, &note_path(&book, &note)?, None)?;
            if !ctx.json {
                ui::ok(format!("删了 {}（在回收站里）", note.trim()));
                return Ok(ExitCode::SUCCESS);
            }
            view
        }
    };
    ui::print_json(&view);
    Ok(ExitCode::SUCCESS)
}
