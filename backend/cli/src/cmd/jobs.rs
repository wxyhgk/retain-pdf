//! `retainpdf translate`、`retainpdf jobs …`：交翻译、查进度、等完成、取结果、取消、续跑、看失败原因（2026-11-30）。
//! 全部经后端（`/api/v1/uploads`、`/api/v1/jobs/…`），后端得开着。方案
//! docs/ops/planning/ai-data-access/20261130-命令行和接口给AI用.md 第 1 步。
//!
//! 给脚本和 AI 用：`--json` 输出后端接口的 `data` 原样（契约 `job-status.v1` 等），`translate`、`wait`、`download` 另包一层；
//! 退出码 0 成功、1 出错（任务失败也是 1）、3 等到时限还没完（任务照跑）。

use std::path::{Path, PathBuf};
use std::process::ExitCode;
use std::time::{Duration, Instant};

use anyhow::{bail, Context, Result};
use clap::{Args, Subcommand, ValueEnum};
use retainpdf_config::job_request::{parse_pages, translate_request, TranslateOptions};
use serde_json::{json, Value};

use crate::cmd::shared::{backend, checked_id, query_string, text};
use crate::context::{Backend, Ctx};
use crate::ui;

/// 还没完（`--wait`、`jobs wait` 等到时限）。
pub const EXIT_NOT_FINISHED: u8 = 3;
/// AI 交的任务超了按页额度、挂着等用户同意（2026-12-02）：不等它，交给用户 `retainpdf jobs approve`。
pub const EXIT_NEEDS_APPROVAL: u8 = 4;

#[derive(Args)]
pub struct TranslateArgs {
    /// 要翻译的 PDF
    pdf: PathBuf,
    /// 只翻这些页，例如 1-20 或 1-5,8,10-12（页码从 1 起）
    #[arg(long, value_name = "页")]
    pages: Option<String>,
    /// 用这个模型（不写用配置里的）
    #[arg(long)]
    model: Option<String>,
    /// 用这家 OCR（paddle / mineru / glm_ocr；不写用配置里的）
    #[arg(long, value_name = "服务商")]
    ocr: Option<String>,
    /// 翻译引擎：legacy 普通、agent 精翻（先通读再逐页翻译、审校）
    #[arg(long, value_name = "引擎")]
    engine: Option<String>,
    /// 表格也翻（默认保留原文）
    #[arg(long)]
    tables: bool,
    /// 只翻译，不排版出 PDF
    #[arg(long)]
    no_render: bool,
    /// 交了以后等它跑完（不写就交完马上返回任务编号）
    #[arg(long)]
    wait: bool,
    #[command(flatten)]
    waiting: WaitArgs,
    /// 跑完后把结果下载到这个目录（带上就会等）
    #[arg(long, value_name = "目录")]
    out: Option<PathBuf>,
    /// 下载哪些（可以给多次；默认 pdf）
    #[arg(long = "format", value_enum)]
    formats: Vec<Format>,
    /// 下载的 PDF、Word 不带水印
    #[arg(long)]
    no_watermark: bool,
    /// 防重复交：同一把钥匙 24 小时内再交（同一个 PDF、同样的参数）回第一次的任务，不再建（AI 重试时带上）
    #[arg(long, value_name = "钥匙")]
    idempotency_key: Option<String>,
}

#[derive(Args, Clone, Copy)]
pub struct WaitArgs {
    /// 最多等几秒，到了还没完就退出（退出码 3，任务照跑）；0 是一直等
    #[arg(long, value_name = "秒", default_value_t = 0)]
    timeout: u64,
    /// 隔几秒问一次
    #[arg(long, value_name = "秒", default_value_t = 3, hide = true)]
    interval: u64,
}

#[derive(Subcommand)]
pub enum JobsCommand {
    /// 列任务（新的在前）
    List {
        /// 只列这个状态的：queued / running / succeeded / failed / canceled
        #[arg(long)]
        status: Option<String>,
        /// 按书名、文件名、任务编号找
        #[arg(long, short = 'q')]
        query: Option<String>,
        #[arg(long, default_value_t = 20)]
        limit: u32,
    },
    /// 看一个任务：状态、在哪一步、进度
    Show { job: String },
    /// 等任务跑完（成功退出码 0，失败 1，到时限 3）
    Wait {
        job: String,
        #[command(flatten)]
        waiting: WaitArgs,
    },
    /// 取消排队或在跑的任务
    Cancel { job: String },
    /// 同意 AI 交的、超了页数额度挂着的任务开跑（要用户自己来，带 --agent 不行）
    Approve { job: String },
    /// 续跑失败或取消的任务（后端挑从哪一步接着来）
    #[command(alias = "retry")]
    Resume {
        job: String,
        /// 防重复续跑：同一把钥匙 24 小时内再来回第一次的结果
        #[arg(long, value_name = "钥匙")]
        idempotency_key: Option<String>,
    },
    /// 任务为什么失败：分类、出在哪一步、建议
    Failure { job: String },
    /// 下载结果
    Download {
        job: String,
        /// 下载哪些（可以给多次；默认 pdf）
        #[arg(long = "format", value_enum)]
        formats: Vec<Format>,
        /// 存到这个目录（默认当前目录）
        #[arg(long, value_name = "目录")]
        out: Option<PathBuf>,
        /// PDF、Word 不带水印
        #[arg(long)]
        no_watermark: bool,
    },
}

#[derive(Clone, Copy, PartialEq, Eq, ValueEnum)]
pub enum Format {
    /// 译文 PDF
    Pdf,
    /// 中英对照 PDF
    Bilingual,
    /// 译文 Word
    Docx,
    /// 原文 Markdown（OCR 结果）
    Md,
    /// 全部成品打包
    Zip,
}

impl Format {
    fn output_name(self) -> &'static str {
        match self {
            Format::Pdf => "translated.pdf",
            Format::Bilingual => "side-by-side.pdf",
            Format::Docx => "translated.docx",
            Format::Md => "ocr.md",
            Format::Zip => "all.zip",
        }
    }

    fn takes_watermark(self) -> bool {
        matches!(self, Format::Pdf | Format::Bilingual | Format::Docx)
    }
}

fn job_path(job: &str) -> Result<String> {
    Ok(format!("/api/v1/jobs/{}", checked_id(job, "任务编号")?))
}

const DISPLAY_STAGES: &[(&str, &str)] = &[("ocr", "识别"), ("translation", "翻译"), ("render", "排版")];

fn stage_name(stage: &str) -> &str {
    DISPLAY_STAGES.iter().find(|(id, _)| *id == stage).map_or(stage, |(_, name)| *name)
}

/// 挂着等用户同意的说明（`hold`，2026-12-02）；没挂着为 None。
fn hold_line(job: &Value) -> Option<String> {
    let hold = job.get("hold").filter(|hold| hold.is_object())?;
    let pages = hold["pages"].as_i64().unwrap_or(0);
    let limit = hold["limit"].as_i64().unwrap_or(0);
    Some(match text(hold, "/reason") {
        "agent_job_max_pages" => format!("AI 交的这个任务 {pages} 页，超了单个任务 {limit} 页的额度，等你同意"),
        _ => format!(
            "AI 今天已经交了 {} 页，加上这个 {pages} 页超了每天 {limit} 页的额度，等你同意",
            hold["used_today"].as_i64().unwrap_or(0)
        ),
    })
}

fn status_name(status: &str) -> &str {
    match status {
        "queued" => "排队",
        "running" => "在跑",
        "succeeded" => "成功",
        "failed" => "失败",
        "canceled" => "已取消",
        other => other,
    }
}

fn finished(status: &str) -> bool {
    matches!(status, "succeeded" | "failed" | "canceled")
}

/// 一行说清任务在哪：`在跑  翻译 15.1%  正在翻译第 789 / 5216 批`。
fn progress_line(job: &Value) -> String {
    let status = text(job, "/status");
    if let Some(hold) = hold_line(job) {
        return format!("挂起  {hold}");
    }
    let mut line = status_name(status).to_string();
    if let Some(snapshot) = job.get("stage_snapshot").filter(|snapshot| snapshot.is_object()) {
        line.push_str("  ");
        line.push_str(stage_name(text(snapshot, "/display_stage")));
        if let Some(percent) = snapshot.pointer("/progress/percent").and_then(Value::as_f64) {
            line.push_str(&format!(" {percent:.1}%"));
        }
        let detail = text(snapshot, "/stage_detail");
        if !detail.is_empty() {
            line.push_str("  ");
            line.push_str(detail);
        }
    }
    if status == "failed" {
        let summary = text(job, "/failure/summary");
        if !summary.is_empty() {
            line.push_str("  ");
            line.push_str(summary);
        }
    }
    line
}

fn print_job(job: &Value) {
    println!("任务      {}", text(job, "/job_id"));
    println!("状态      {}", progress_line(job));
    if let Some(stages) = job.get("stages").and_then(Value::as_object) {
        let parts: Vec<String> = DISPLAY_STAGES
            .iter()
            .filter_map(|(id, name)| stages.get(*id).map(|stage| format!("{name} {}", text(stage, "/state"))))
            .collect();
        if !parts.is_empty() {
            println!("各步      {}", parts.join("，"));
        }
    }
    let note = text(job, "/completion_note");
    if !note.is_empty() {
        println!("说明      {note}");
    }
    if job.get("hold").is_some_and(Value::is_object) {
        println!("同意开跑  retainpdf jobs approve {}（不同意就 retainpdf jobs cancel）", text(job, "/job_id"));
    }
    if text(job, "/status") == "failed" {
        let suggestion = text(job, "/failure/suggestion");
        if !suggestion.is_empty() {
            println!("建议      {suggestion}");
        }
    }
}

/// 等到跑完或到时限。返回最后一次的任务详情和跑完没有。
fn wait_for(ctx: &Ctx, backend: &Backend, job: &str, waiting: WaitArgs) -> Result<(Value, bool)> {
    let path = job_path(job)?;
    let started = Instant::now();
    let mut last_line = String::new();
    loop {
        let detail = backend.get(&path)?;
        let line = progress_line(&detail);
        if !ctx.json && line != last_line {
            eprintln!("{line}");
            last_line = line;
        }
        // 挂着等用户同意的不死等（`exit_for` 回 4）
        if finished(text(&detail, "/status")) || detail.get("hold").is_some_and(Value::is_object) {
            return Ok((detail, true));
        }
        if waiting.timeout > 0 && started.elapsed() >= Duration::from_secs(waiting.timeout) {
            return Ok((detail, false));
        }
        std::thread::sleep(Duration::from_secs(waiting.interval.max(1)));
    }
}

fn exit_for(detail: &Value, done: bool) -> ExitCode {
    if detail.get("hold").is_some_and(Value::is_object) {
        return ExitCode::from(EXIT_NEEDS_APPROVAL);
    }
    if !done {
        return ExitCode::from(EXIT_NOT_FINISHED);
    }
    if text(detail, "/status") == "succeeded" {
        ExitCode::SUCCESS
    } else {
        ExitCode::from(1)
    }
}

/// 下载几样结果到 `out`，文件名 `<任务编号>-<名字>`。返回 `[{format, path, bytes}]`。
fn download(backend: &Backend, job: &str, formats: &[Format], out: &Path, no_watermark: bool) -> Result<Vec<Value>> {
    let base = job_path(job)?;
    std::fs::create_dir_all(out).with_context(|| format!("建不了目录 {}", out.display()))?;
    let formats = if formats.is_empty() { &[Format::Pdf][..] } else { formats };
    let mut saved = Vec::new();
    for format in formats {
        let name = format.output_name();
        let mut path = format!("{base}/files/output/{name}");
        if no_watermark && format.takes_watermark() {
            path.push_str("?watermark=0");
        }
        let dest = out.join(format!("{}-{name}", job.trim()));
        let bytes = backend.download_to(&path, &dest)?;
        let shown = std::fs::canonicalize(&dest).unwrap_or(dest);
        saved.push(json!({ "format": name, "path": shown, "bytes": bytes }));
    }
    Ok(saved)
}

fn print_saved(saved: &[Value]) {
    for file in saved {
        println!("已存      {}（{}）", text(file, "/path"), ui::human_bytes(file["bytes"].as_u64().unwrap_or(0)));
    }
}

pub fn translate(ctx: &Ctx, args: TranslateArgs) -> Result<ExitCode> {
    if !args.pdf.is_file() {
        bail!("找不到文件：{}", args.pdf.display());
    }
    let pages = match args.pages.as_deref() {
        Some(raw) => parse_pages(raw)?,
        None => Vec::new(),
    };
    let settings = ctx.settings()?;
    // 缺密钥在上传之前就报。
    let options = TranslateOptions {
        upload_id: String::new(),
        pages,
        engine: args.engine.clone(),
        translate_tables: args.tables,
        model: args.model.clone(),
        ocr_provider: args.ocr.clone(),
        no_render: args.no_render,
    };
    let request = translate_request(&settings, &options)?;
    let backend = backend(ctx)?;

    if !ctx.json {
        eprintln!("上传 {} …", args.pdf.display());
    }
    let upload = backend.upload_pdf(&args.pdf)?;
    // 走书的入口：请求里没有每次上传都会变的 upload_id，同一把钥匙重跑能原样重放；这本书已经识别过的页还能复用 OCR。
    let document_id = checked_id(text(&upload, "/document_id"), "书编号")?;
    let submitted =
        backend.post_idempotent(&format!("/api/v1/documents/{document_id}/translate"), &request, args.idempotency_key.as_deref())?;
    let job_id = text(&submitted, "/job_id").to_string();
    let mut result = json!({
        "job_id": job_id,
        "document_id": upload["document_id"],
        "upload_id": upload["upload_id"],
        "page_count": upload["page_count"],
        "status": submitted["status"],
    });
    // 页码混着复用 OCR 时书的入口会拆成几个任务，下面只等第一个
    if let Some(siblings) = submitted.get("sibling_job_ids").filter(|ids| ids.as_array().is_some_and(|ids| !ids.is_empty())) {
        result["sibling_job_ids"] = siblings.clone();
    }
    if !ctx.json {
        println!("已交      任务 {job_id}（{} 页）", upload["page_count"]);
    }
    // AI 交的超了页数额度：任务建了但挂着，不等，交给用户同意（退出码 4）
    if let Some(hold) = submitted.get("hold").filter(|hold| hold.is_object()) {
        result["hold"] = hold.clone();
        if ctx.json {
            ui::print_json(&result);
        } else {
            println!("挂起      {}", hold_line(&submitted).unwrap_or_default());
            println!("请用户同意 retainpdf jobs approve {job_id}（不同意就 retainpdf jobs cancel {job_id}）");
        }
        return Ok(ExitCode::from(EXIT_NEEDS_APPROVAL));
    }

    let wait = args.wait || args.out.is_some();
    if !wait {
        if ctx.json {
            ui::print_json(&result);
        } else {
            println!("查进度    retainpdf jobs wait {job_id}");
        }
        return Ok(ExitCode::SUCCESS);
    }

    let (detail, done) = wait_for(ctx, backend, &job_id, args.waiting)?;
    result["status"] = detail["status"].clone();
    result["finished"] = json!(done);
    result["job"] = detail.clone();
    if done && text(&detail, "/status") == "succeeded" {
        if let Some(out) = args.out.as_deref() {
            let saved = download(backend, &job_id, &args.formats, out, args.no_watermark)?;
            if !ctx.json {
                print_saved(&saved);
            }
            result["files"] = json!(saved);
        }
    }
    if ctx.json {
        ui::print_json(&result);
    } else {
        print_job(&detail);
        if !done {
            println!("还没完，任务照跑：retainpdf jobs wait {job_id}");
        }
    }
    Ok(exit_for(&detail, done))
}

pub fn run(ctx: &Ctx, action: JobsCommand) -> Result<ExitCode> {
    let backend = backend(ctx)?;
    match action {
        JobsCommand::List { status, query, limit } => {
            let path = format!(
                "/api/v1/jobs{}",
                query_string(&[
                    ("limit", limit.to_string()),
                    ("status", status.unwrap_or_default()),
                    ("q", query.unwrap_or_default()),
                ])
            );
            let view = backend.get(&path)?;
            if ctx.json {
                ui::print_json(&view);
                return Ok(ExitCode::SUCCESS);
            }
            let items = view["items"].as_array().cloned().unwrap_or_default();
            if items.is_empty() {
                println!("没有任务");
            }
            for item in &items {
                let name = [text(item, "/display_name"), text(item, "/source_file_name")]
                    .into_iter()
                    .find(|name| !name.is_empty())
                    .unwrap_or("");
                println!("{}  {}  {}", text(item, "/job_id"), name, progress_line(item));
            }
            Ok(ExitCode::SUCCESS)
        }
        JobsCommand::Show { job } => {
            let detail = backend.get(&job_path(&job)?)?;
            if ctx.json {
                ui::print_json(&detail);
            } else {
                print_job(&detail);
            }
            Ok(ExitCode::SUCCESS)
        }
        JobsCommand::Wait { job, waiting } => {
            let (detail, done) = wait_for(ctx, backend, &job, waiting)?;
            if ctx.json {
                ui::print_json(&json!({ "finished": done, "job": detail }));
            } else {
                print_job(&detail);
            }
            Ok(exit_for(&detail, done))
        }
        JobsCommand::Cancel { job } => {
            let view = backend.post(&format!("{}/actions/cancel", job_path(&job)?), None)?;
            if ctx.json {
                ui::print_json(&view);
            } else {
                ui::ok(format!("已取消 {}（{}）", job.trim(), status_name(text(&view, "/status"))));
            }
            Ok(ExitCode::SUCCESS)
        }
        JobsCommand::Resume { job, idempotency_key } => {
            let view = backend.post_idempotent(&format!("{}/actions/resume", job_path(&job)?), &json!({}), idempotency_key.as_deref())?;
            let held = view.get("hold").is_some_and(Value::is_object);
            if ctx.json {
                ui::print_json(&view);
            } else {
                let new_id = text(&view, "/job_id");
                if new_id == job.trim() {
                    ui::ok(format!("续跑 {new_id}（原地）"));
                } else {
                    ui::ok(format!("续跑出新任务 {new_id}"));
                }
                match hold_line(&view) {
                    Some(hold) => {
                        println!("挂起      {hold}");
                        println!("请用户同意 retainpdf jobs approve {new_id}");
                    }
                    None => println!("查进度    retainpdf jobs wait {new_id}"),
                }
            }
            Ok(if held { ExitCode::from(EXIT_NEEDS_APPROVAL) } else { ExitCode::SUCCESS })
        }
        JobsCommand::Approve { job } => {
            if ctx.agent {
                bail!("AI 交的任务要用户自己同意（不带 --agent）");
            }
            let view = backend.post(&format!("{}/actions/approve", job_path(&job)?), None)?;
            if ctx.json {
                ui::print_json(&view);
            } else {
                ui::ok(format!("已同意，{} 开跑", text(&view, "/job_id")));
                println!("查进度    retainpdf jobs wait {}", text(&view, "/job_id"));
            }
            Ok(ExitCode::SUCCESS)
        }
        JobsCommand::Failure { job } => {
            let view = backend.get(&format!("{}/reports/failure", job_path(&job)?))?;
            if ctx.json {
                ui::print_json(&view);
                return Ok(ExitCode::SUCCESS);
            }
            let failure = view.get("failure").filter(|failure| failure.is_object()).unwrap_or(&view);
            for (label, pointer) in [
                ("分类", "/category"),
                ("出在", "/stage"),
                ("原因", "/summary"),
                ("根因", "/root_cause"),
                ("建议", "/suggestion"),
            ] {
                let value = text(failure, pointer);
                if !value.is_empty() {
                    println!("{label}      {value}");
                }
            }
            if let Some(retryable) = failure.get("retryable").and_then(Value::as_bool) {
                println!("能续跑    {}", if retryable { "能：retainpdf jobs resume <任务>" } else { "不能" });
            }
            Ok(ExitCode::SUCCESS)
        }
        JobsCommand::Download { job, formats, out, no_watermark } => {
            let out = out.unwrap_or_else(|| PathBuf::from("."));
            let saved = download(backend, &job, &formats, &out, no_watermark)?;
            if ctx.json {
                ui::print_json(&json!({ "job_id": job.trim(), "files": saved }));
            } else {
                print_saved(&saved);
            }
            Ok(ExitCode::SUCCESS)
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn progress_lines_read_the_stage_snapshot() {
        let running = json!({"status": "running", "stage_snapshot": {"display_stage": "translation", "stage_detail": "正在翻译第 3 / 10 批", "progress": {"percent": 30.0}}});
        assert_eq!(progress_line(&running), "在跑  翻译 30.0%  正在翻译第 3 / 10 批");
        let failed = json!({"status": "failed", "stage_snapshot": null, "failure": {"summary": "模型密钥不对"}});
        assert_eq!(progress_line(&failed), "失败  模型密钥不对");
        assert_eq!(exit_for(&json!({"status": "succeeded"}), true), ExitCode::SUCCESS);
        assert_eq!(exit_for(&json!({"status": "running"}), false), ExitCode::from(EXIT_NOT_FINISHED));
    }

    #[test]
    fn job_paths_are_checked() {
        assert_eq!(job_path(" 20261130-ab12 ").unwrap(), "/api/v1/jobs/20261130-ab12");
        assert!(job_path("../etc").is_err());
    }
}
