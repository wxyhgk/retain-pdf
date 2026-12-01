//! `retainpdf agent`：给 AI agent 用的东西。现在只有 AI 专用密钥（2026-12-01）：
//! - `agent key path`：钥匙在哪、有没有（不打印钥匙本身）；
//! - `agent key rotate`：换一把，旧的马上作废（后端认钥匙时看文件变没变，不用重启）。AI 自己（`--agent`）不能换。
//!
//! 第 5 步的 `agent install|uninstall|status`（装 skills 和 MCP）也放这里。

use std::process::ExitCode;

use anyhow::{bail, Result};
use clap::Subcommand;
use retainpdf_core::agent_key::{agent_key_path, read_agent_key, rotate_agent_key};
use serde_json::json;

use crate::context::Ctx;

#[derive(Subcommand)]
pub enum AgentCommand {
    /// AI 专用密钥：后端第一次启动时生成，存在 <数据目录>/auth/agent-key；命令行 --agent、retainpdf mcp 用它
    Key {
        #[command(subcommand)]
        action: KeyCommand,
    },
}

#[derive(Subcommand)]
pub enum KeyCommand {
    /// 钥匙文件在哪、有没有（不打印钥匙）
    Path,
    /// 换一把新的，旧的马上作废（后端开着也不用重启）
    Rotate,
}

pub fn run(ctx: &Ctx, action: AgentCommand) -> Result<ExitCode> {
    match action {
        AgentCommand::Key { action: KeyCommand::Path } => {
            let path = agent_key_path(&ctx.data_dir);
            let exists = read_agent_key(&ctx.data_dir)?.is_some();
            if ctx.json {
                println!("{}", json!({ "path": path, "exists": exists }));
            } else if exists {
                println!("{}", path.display());
            } else {
                println!("{}（还没有：后端第一次启动时生成）", path.display());
            }
            Ok(ExitCode::SUCCESS)
        }
        AgentCommand::Key { action: KeyCommand::Rotate } => {
            if ctx.agent {
                bail!("AI 专用密钥要用户自己换（不带 --agent）");
            }
            if !ctx.data_dir.is_dir() {
                bail!("数据目录 {} 不存在：先打开一次 RetainPDF，或用 --data 指定", ctx.data_dir.display());
            }
            let path = agent_key_path(&ctx.data_dir);
            rotate_agent_key(&ctx.data_dir)?;
            if ctx.json {
                println!("{}", json!({ "path": path, "rotated": true }));
            } else {
                println!("已换新的 AI 专用密钥：{}", path.display());
                println!("旧的马上作废。正在进行的阅读页提问对话拿的是旧钥匙，新开一次对话就好；");
                println!("环境变量 RETAINPDF_AGENT_KEY 里写死了钥匙的 agent 要自己改。");
            }
            Ok(ExitCode::SUCCESS)
        }
    }
}
