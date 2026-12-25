//! 一轮回答怎么长出来：agent 的一条更新 → 该发哪几个事件。纯函数，不碰进程、网络、数据库。

use std::collections::HashSet;

use super::protocol::{AgentUpdate, ToolPatch};
use super::view::{Block, SessionEvent, ToolCallBlock, ToolContent, ToolStatus, TurnStatus, TurnView};

/// 前几轮用过的工具编号：它们迟到的更新不算进这一轮。
#[derive(Debug, Default)]
pub struct RetiredTools(HashSet<String>);

impl RetiredTools {
    pub fn retire(&mut self, turn: &TurnView) {
        self.0.extend(turn.blocks.iter().filter_map(|block| match block {
            Block::ToolCall(tool) => Some(tool.tool_call_id.clone()),
            _ => None,
        }));
    }

    pub fn clear(&mut self) {
        self.0.clear();
    }
}

/// 还开着的思考在 `now` 结束。
fn close_thoughts(turn: &TurnView, now: &str) -> Vec<SessionEvent> {
    turn.blocks
        .iter()
        .enumerate()
        .filter_map(|(index, block)| match block {
            Block::Thought { text, started_at, ended_at: None } => Some(SessionEvent::BlockUpdated {
                index,
                block: Block::Thought { text: text.clone(), started_at: started_at.clone(), ended_at: Some(now.to_string()) },
            }),
            _ => None,
        })
        .collect()
}

fn added(turn: &TurnView, block: Block, now: &str) -> Vec<SessionEvent> {
    let mut events = close_thoughts(turn, now);
    events.push(SessionEvent::BlockAdded { index: turn.blocks.len(), block });
    events
}

/// 回答的内容（正文、思考、工具、计划、子 agent）→ 事件。用量、设置项不在这里（会话那层管）。
pub fn content_events(turn: &TurnView, retired: &mut RetiredTools, update: AgentUpdate, now: &str) -> Vec<SessionEvent> {
    let last = turn.blocks.len().checked_sub(1);
    match update {
        AgentUpdate::Text(text) => match (last, turn.blocks.last()) {
            (Some(index), Some(Block::Text { .. })) => vec![SessionEvent::BlockDelta { index, text }],
            _ => added(turn, Block::Text { text }, now),
        },
        AgentUpdate::Thought(text) => match (last, turn.blocks.last()) {
            (Some(index), Some(Block::Thought { ended_at: None, .. })) => vec![SessionEvent::BlockDelta { index, text }],
            _ => added(turn, Block::Thought { text, started_at: now.to_string(), ended_at: None }, now),
        },
        AgentUpdate::Tool(patch) => tool_events(turn, retired, *patch, now),
        AgentUpdate::Plan(entries) => {
            // 计划整份换，留在第一次出现的位置
            let block = Block::Plan { entries };
            match turn.blocks.iter().position(|block| matches!(block, Block::Plan { .. })) {
                Some(index) => vec![SessionEvent::BlockUpdated { index, block }],
                None => added(turn, block, now),
            }
        }
        AgentUpdate::Subagent { id, title, description, state } => {
            let known = turn.blocks.iter().enumerate().find_map(|(index, block)| match block {
                Block::Subagent { id: known, title, description, state } if *known == id => Some((index, title, description, state)),
                _ => None,
            });
            match known {
                Some((index, old_title, old_description, old_state)) => {
                    let block = Block::Subagent {
                        id,
                        title: title.unwrap_or_else(|| old_title.clone()),
                        description: description.unwrap_or_else(|| old_description.clone()),
                        state: state.unwrap_or_else(|| old_state.clone()),
                    };
                    vec![SessionEvent::BlockUpdated { index, block }]
                }
                None => {
                    let block = Block::Subagent {
                        id,
                        title: title.unwrap_or_else(|| "子 agent".into()),
                        description: description.unwrap_or_default(),
                        state: state.unwrap_or_else(|| "running".into()),
                    };
                    added(turn, block, now)
                }
            }
        }
        AgentUpdate::Usage(_) | AgentUpdate::Config(_) => Vec::new(),
    }
}

/// 工具按编号合并：先更新后宣布、重复宣布都只有一张卡片；完成了的不会退回「进行中」。
pub fn tool_events(turn: &TurnView, retired: &mut RetiredTools, patch: ToolPatch, now: &str) -> Vec<SessionEvent> {
    let Some((index, old)) = turn.tool(&patch.id) else {
        if retired.0.contains(&patch.id) {
            if !patch.announced {
                return Vec::new();
            }
            // 有的 agent 每轮从头编号：重新宣布的是新的
            retired.0.remove(&patch.id);
        }
        if !patch.announced && patch.says_nothing() && !patch.status.is_some_and(ToolStatus::finished) {
            // 没见过的工具只报一声「还在跑」（Claude Code 后台任务的计时）：没有东西可画。
            // 先说完成、后宣布的不能丢
            return Vec::new();
        }
        let status = patch.status.unwrap_or(ToolStatus::Pending);
        let title = patch.title.or_else(|| patch.name.clone()).unwrap_or_else(|| "工具".into());
        let kind = patch.kind.unwrap_or_else(|| "other".into());
        let block = ToolCallBlock {
            tool_call_id: patch.id,
            name: patch.name.unwrap_or_else(|| kind.clone()),
            title,
            kind,
            status,
            locations: patch.locations.unwrap_or_default(),
            input: patch.input.unwrap_or_default(),
            output: patch.output.unwrap_or_default(),
            content: patch.content.unwrap_or_default(),
            memory: patch.memory,
            started_at: now.to_string(),
            ended_at: status.finished().then(|| now.to_string()),
        };
        return added(turn, Block::ToolCall(block), now);
    };
    let mut tool = old.clone();
    if let Some(name) = patch.name {
        tool.name = name;
    }
    if let Some(title) = patch.title {
        tool.title = title;
    }
    if let Some(kind) = patch.kind {
        tool.kind = kind;
    }
    if let Some(status) = patch.status.filter(|status| status.finished() || !old.status.finished()) {
        tool.status = status;
    }
    if let Some(locations) = patch.locations {
        tool.locations = locations;
    }
    if let Some(input) = patch.input {
        tool.input = input;
    }
    if let Some(output) = patch.output {
        tool.output = output;
    }
    if let Some(content) = patch.content {
        // 后来的更新常常不再带改动：先前的留着
        let is_diff = |item: &ToolContent| matches!(item, ToolContent::Diff { .. });
        let kept: Vec<ToolContent> = if content.iter().any(is_diff) { Vec::new() } else { tool.content.iter().filter(|item| is_diff(item)).cloned().collect() };
        tool.content = kept.into_iter().chain(content).collect();
    }
    if patch.memory.is_some() {
        tool.memory = patch.memory;
    }
    if tool.status.finished() && tool.ended_at.is_none() {
        tool.ended_at = Some(now.to_string());
    }
    if tool == *old {
        return Vec::new();
    }
    vec![SessionEvent::BlockUpdated { index, block: Block::ToolCall(tool) }]
}

/// 一轮结束时：没完成的工具、子 agent 收尾，开着的思考结束。之后没有「进行中」的东西。
pub fn settle_events(turn: &TurnView, status: TurnStatus, now: &str) -> Vec<SessionEvent> {
    let done = status == TurnStatus::Complete;
    let mut events = close_thoughts(turn, now);
    for (index, block) in turn.blocks.iter().enumerate() {
        let block = match block {
            Block::ToolCall(tool) if !tool.status.finished() => Block::ToolCall(ToolCallBlock {
                status: if done { ToolStatus::Completed } else { ToolStatus::Failed },
                ended_at: Some(now.to_string()),
                ..tool.clone()
            }),
            Block::Subagent { id, title, description, state } if state == "running" => Block::Subagent {
                id: id.clone(),
                title: title.clone(),
                description: description.clone(),
                state: if done { "completed" } else { "stopped" }.into(),
            },
            _ => continue,
        };
        events.push(SessionEvent::BlockUpdated { index, block });
    }
    events
}

/// 思考一共多少毫秒（每一段的起止加起来）；没有思考是 None。
pub fn thinking_ms(turn: &TurnView) -> Option<i64> {
    let parse = |at: &str| chrono::DateTime::parse_from_rfc3339(at).ok();
    let mut total = None;
    for block in &turn.blocks {
        if let Block::Thought { started_at, ended_at: Some(ended_at), .. } = block {
            if let (Some(start), Some(end)) = (parse(started_at), parse(ended_at)) {
                total = Some(total.unwrap_or(0) + (end - start).num_milliseconds().max(0));
            }
        }
    }
    total
}

/// 这一轮新记下的记忆编号（早就记过的不算）。
pub fn memory_ids(turn: &TurnView) -> Vec<String> {
    let mut ids: Vec<String> = Vec::new();
    for block in &turn.blocks {
        let Block::ToolCall(ToolCallBlock { memory: Some(memory), .. }) = block else { continue };
        let created = memory.get("created").and_then(serde_json::Value::as_bool).unwrap_or(true);
        if let Some(id) = memory.get("id").and_then(serde_json::Value::as_str).filter(|_| created) {
            if !ids.iter().any(|known| known == id) {
                ids.push(id.to_string());
            }
        }
    }
    ids
}

#[cfg(test)]
pub(super) mod tests {
    use super::*;
    use crate::acp::live::view::{EventEnvelope, SessionSnapshot, SessionState, TurnPhase};

    pub fn snapshot() -> SessionSnapshot {
        SessionSnapshot {
            session_id: "live-1".into(),
            conversation_id: "conv-1".into(),
            agent_id: "a".into(),
            job_id: None,
            seq: 0,
            state: SessionState::Running,
            turn: Some(TurnView {
                prompt_id: "p1".into(),
                client_message_id: "c1".into(),
                user_message_id: "m1".into(),
                answer_message_id: "m2".into(),
                text: "问".into(),
                phase: Some(TurnPhase::Asking),
                status: TurnStatus::Streaming,
                stop_reason: None,
                error: None,
                blocks: vec![],
                usage: Default::default(),
                started_at: "2026-12-24T00:00:00.000Z".into(),
                finished_at: None,
                last_activity_at: "2026-12-24T00:00:00.000Z".into(),
            }),
            requests: vec![],
            queue: vec![],
            queue_paused: false,
            agent_blocked: false,
            config_options: vec![],
            context: Default::default(),
            notices: vec![],
            created_at: "2026-12-24T00:00:00.000Z".into(),
        }
    }

    fn feed(state: &mut SessionSnapshot, retired: &mut RetiredTools, update: AgentUpdate) -> usize {
        let events = content_events(state.turn.as_ref().unwrap(), retired, update, "2026-12-24T00:00:01.000Z");
        apply(state, events)
    }

    fn apply(state: &mut SessionSnapshot, events: Vec<SessionEvent>) -> usize {
        let count = events.len();
        for event in events {
            let seq = state.seq + 1;
            state.apply(&EventEnvelope { seq, at: "2026-12-24T00:00:01.000Z".into(), event });
        }
        count
    }

    fn tool(id: &str, announced: bool, status: Option<ToolStatus>) -> AgentUpdate {
        AgentUpdate::Tool(Box::new(ToolPatch { id: id.into(), announced, status, ..Default::default() }))
    }

    #[test]
    fn text_and_thoughts_join_until_something_else_comes() {
        let (mut state, mut retired) = (snapshot(), RetiredTools::default());
        for update in [
            AgentUpdate::Thought("想".into()),
            AgentUpdate::Thought("想".into()),
            AgentUpdate::Text("答".into()),
            AgentUpdate::Text("案".into()),
            tool("t1", true, None),
            AgentUpdate::Text("完".into()),
        ] {
            feed(&mut state, &mut retired, update);
        }
        let turn = state.turn.unwrap();
        assert_eq!((turn.text().as_str(), turn.thought().as_deref(), turn.blocks.len()), ("答案完", Some("想想"), 4));
        assert!(matches!(&turn.blocks[0], Block::Thought { ended_at: Some(_), .. }), "text closed the thought");
    }

    /// 工具先更新后宣布、重复宣布：一张卡片，完成了的不退回去；改动留着。
    #[test]
    fn a_tool_updated_before_it_is_announced_is_one_card() {
        let (mut state, mut retired) = (snapshot(), RetiredTools::default());
        feed(&mut state, &mut retired, tool("t1", false, Some(ToolStatus::Completed)));
        let diff = vec![ToolContent::Diff { path: "p".into(), old_text: "a".into(), new_text: "b".into() }];
        let patch = ToolPatch { id: "t1".into(), announced: true, title: Some("读第 3 页".into()), status: Some(ToolStatus::Pending), content: Some(diff), ..Default::default() };
        feed(&mut state, &mut retired, AgentUpdate::Tool(Box::new(patch.clone())));
        assert_eq!(feed(&mut state, &mut retired, AgentUpdate::Tool(Box::new(patch))), 0, "announcing again changes nothing");
        let text = ToolPatch { id: "t1".into(), content: Some(vec![ToolContent::Text { text: "好了".into() }]), ..Default::default() };
        feed(&mut state, &mut retired, AgentUpdate::Tool(Box::new(text)));
        let turn = state.turn.unwrap();
        let (_, card) = turn.tool("t1").unwrap();
        assert_eq!((turn.blocks.len(), card.title.as_str(), card.status, card.content.len()), (1, "读第 3 页", ToolStatus::Completed, 2));
    }

    #[test]
    fn late_updates_of_an_earlier_turns_tool_are_dropped() {
        let (mut state, mut retired) = (snapshot(), RetiredTools::default());
        feed(&mut state, &mut retired, tool("t1", true, None));
        retired.retire(state.turn.as_ref().unwrap());
        state.turn.as_mut().unwrap().blocks.clear();
        assert_eq!(feed(&mut state, &mut retired, tool("t1", false, Some(ToolStatus::Completed))), 0);
        // 重新宣布同一个编号：是新的一次调用
        assert_eq!(feed(&mut state, &mut retired, tool("t1", true, None)), 1);
        assert_eq!(feed(&mut state, &mut retired, tool("t1", false, Some(ToolStatus::Completed))), 1);
    }

    #[test]
    fn nothing_is_in_progress_after_a_turn_settles() {
        for (status, expected) in [(TurnStatus::Complete, ToolStatus::Completed), (TurnStatus::Cancelled, ToolStatus::Failed)] {
            let (mut state, mut retired) = (snapshot(), RetiredTools::default());
            feed(&mut state, &mut retired, tool("t1", true, Some(ToolStatus::InProgress)));
            feed(&mut state, &mut retired, tool("t2", true, Some(ToolStatus::Completed)));
            feed(&mut state, &mut retired, AgentUpdate::Subagent { id: "s".into(), title: None, description: None, state: None });
            feed(&mut state, &mut retired, AgentUpdate::Thought("想".into()));
            let events = settle_events(state.turn.as_ref().unwrap(), status, "2026-12-24T00:00:02.000Z");
            assert_eq!(apply(&mut state, events), 3);
            let turn = state.turn.unwrap();
            assert_eq!((turn.tool("t1").unwrap().1.status, turn.tool("t2").unwrap().1.status), (expected, ToolStatus::Completed));
            assert_eq!(thinking_ms(&turn), Some(1000));
            assert!(settle_events(&turn, status, "x").is_empty(), "settling twice does nothing");
        }
    }
}
