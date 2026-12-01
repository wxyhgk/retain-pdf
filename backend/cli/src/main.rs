//! `retainpdf`:RetainPDF 的命令行。
//!
//! 配置在 `~/.retainpdf/`(见 retainpdf-config),与桌面版共用。后端开着时会改东西的命令转给
//! 后端,没开时直接操作数据目录(见 `context.rs`)。默认输出给人看,`--json` 给脚本。

mod cmd;
mod context;
mod launch;
mod ui;

use std::path::PathBuf;
use std::process::ExitCode;

use clap::{Parser, Subcommand};

use crate::cmd::{agent, backup, books, compact, config, db_snapshot, doctor, jobs, mcp, notes, serve, setup, status, sync};
use crate::context::Ctx;

#[derive(Parser)]
#[command(name = "retainpdf", version, about = "RetainPDF 命令行:翻译、任务、书库、笔记、配置、状态、环境检查、备份、同步、书文件夹、MCP")]
struct Cli {
    /// 输出 JSON(给脚本用)
    #[arg(long, global = true)]
    json: bool,
    /// 数据目录(默认:配置里的,或桌面版的)
    #[arg(long, global = true, value_name = "目录")]
    data: Option<PathBuf>,
    /// 给 AI 用：用 AI 专用密钥调后端（<数据目录>/auth/agent-key），只能做后端放给 AI 的事，不直接改数据目录
    #[arg(long, global = true)]
    agent: bool,
    #[command(subcommand)]
    command: Command,
}

#[derive(Subcommand)]
enum Command {
    /// 一问一答地配置:翻译服务商、模型、并发、API Key、OCR
    Setup,
    /// 查看和修改配置(~/.retainpdf/)
    Config {
        #[command(subcommand)]
        action: config::ConfigCommand,
    },
    /// 翻译一个 PDF：上传、建任务；--wait 等它跑完，--out 跑完下载结果（要后端开着）
    Translate(jobs::TranslateArgs),
    /// 任务：列、看、等、取消、续跑、失败原因、下载结果（要后端开着）
    Jobs {
        #[command(subcommand)]
        action: jobs::JobsCommand,
    },
    /// 不开桌面版也起后端：前台跑，或 --detach 转到后台；serve status|stop|logs
    Serve(serve::ServeArgs),
    /// 后端、数据目录、书库、同步、备份的概况
    Status,
    /// 检查环境哪里不对
    Doctor,
    /// 书库数据库的备份与恢复
    Backup {
        #[command(subcommand)]
        action: backup::BackupCommand,
    },
    /// 书库：列书、看一本、全文检索、改书名和阅读状态、打标签；书文件夹导出（要后端开着）
    Books {
        #[command(subcommand)]
        action: books::BooksCommand,
    },
    /// 阅读页笔记：列、记、改、删（要后端开着）
    Notes {
        #[command(subcommand)]
        action: notes::NotesCommand,
    },
    /// 给 AI agent 用的 MCP 服务（stdio，由 agent 起）：改译文、看页图。用 AI 专用密钥（RETAINPDF_AGENT_KEY，没有就读 <数据目录>/auth/agent-key）
    Mcp,
    /// 给 AI agent 用的东西：AI 专用密钥（agent key path|rotate）
    Agent {
        #[command(subcommand)]
        action: agent::AgentCommand,
    },
    /// 整理书库数据库、把空间还给磁盘（只在后端没开时用；先自动备份）
    Compact(compact::CompactArgs),
    /// 多设备同步
    Sync {
        #[command(subcommand)]
        action: sync::SyncCommand,
    },
    /// 数据库重做的比对工具：迁移前后导出、比对读出来的东西（开发用）
    #[command(hide = true)]
    DbSnapshot {
        #[command(subcommand)]
        action: db_snapshot::DbSnapshotCommand,
    },
}

fn main() -> ExitCode {
    let cli = Cli::parse();
    let data = cli.data.clone();
    let outcome = Ctx::load_as(cli.json, cli.data, cli.agent).and_then(|ctx| match cli.command {
        Command::Setup => setup::run(&ctx),
        Command::Config { action } => config::run(&ctx, action),
        Command::Translate(args) => jobs::translate(&ctx, args),
        Command::Jobs { action } => jobs::run(&ctx, action),
        Command::Serve(args) => serve::run(&ctx, args),
        Command::Status => status::run(&ctx),
        Command::Doctor => doctor::run(&ctx),
        Command::Backup { action } => backup::run(&ctx, action),
        Command::Books { action } => books::run(&ctx, action),
        Command::Notes { action } => notes::run(&ctx, action),
        Command::Mcp => mcp::run(&ctx, data),
        Command::Agent { action } => agent::run(&ctx, action),
        Command::Compact(args) => compact::run(&ctx, args),
        Command::Sync { action } => sync::run(&ctx, action),
        Command::DbSnapshot { action } => db_snapshot::run(&ctx, action),
    });
    match outcome {
        Ok(code) => code,
        Err(error) => {
            if cli.json {
                let mut report = serde_json::json!({ "ok": false, "error": format!("{error:#}") });
                // 后端回的错带上错误码，给脚本和 AI 分支用。
                if let Some(backend) = error.downcast_ref::<context::BackendError>() {
                    report["http_status"] = backend.http_status.into();
                    report["code"] = backend.code.clone().into();
                    if !backend.reason.is_empty() {
                        report["reason"] = backend.reason.clone().into();
                    }
                }
                eprintln!("{report}");
            } else {
                eprintln!("错误:{error:#}");
            }
            ExitCode::from(1)
        }
    }
}
