// 快照 + 一个事件 → 新的快照。规则照接口说明的那张表，和后端 SessionSnapshot::apply 一样（拼出来的和重取的快照相同）。纯函数。
import type { LiveEvent, LiveSnapshot, LiveTurn } from "./types.js";

const MAX_NOTICES = 10;

function onTurn(snapshot: LiveSnapshot, change: (turn: LiveTurn) => LiveTurn): LiveSnapshot {
  return snapshot.turn ? { ...snapshot, turn: change(snapshot.turn) } : snapshot;
}

export function applyLiveEvent(before: LiveSnapshot, event: LiveEvent): LiveSnapshot {
  const snapshot = { ...before, seq: event.seq };
  const { at } = event;
  switch (event.type) {
    case "state_changed": return { ...snapshot, state: event.state };
    case "agent_changed": return { ...snapshot, agent_id: event.agent_id, job_id: event.job_id, context: { used: null, size: null, cost: null }, agent_blocked: false };
    case "turn_started": return { ...snapshot, turn: event.turn, notices: [] };
    case "turn_phase": return onTurn(snapshot, (turn) => ({ ...turn, phase: event.phase }));
    case "block_added": return onTurn(snapshot, (turn) => ({ ...turn, blocks: [...turn.blocks, event.block], last_activity_at: at }));
    case "block_delta": return onTurn(snapshot, (turn) => ({
      ...turn,
      blocks: turn.blocks.map((block, index) => (index === event.index && (block.type === "text" || block.type === "thought") ? { ...block, text: block.text + event.text } : block)),
      last_activity_at: at,
    }));
    case "block_updated": return onTurn(snapshot, (turn) => ({ ...turn, blocks: turn.blocks.map((block, index) => (index === event.index ? event.block : block)), last_activity_at: at }));
    case "usage_updated": return onTurn(snapshot, (turn) => ({ ...turn, usage: event.usage, last_activity_at: at }));
    case "context_updated": return { ...snapshot, context: event.context };
    case "request_opened": return onTurn(
      { ...snapshot, requests: [...snapshot.requests, event.request] },
      (turn) => (turn.status === "streaming" ? { ...turn, last_activity_at: at } : turn),
    );
    case "request_resolved": return { ...snapshot, requests: snapshot.requests.filter((request) => request.request_id !== event.resolution.request_id) };
    case "queue_changed": return { ...snapshot, queue: event.queue, queue_paused: event.paused };
    case "config_changed": return { ...snapshot, config_options: event.config_options };
    case "turn_finished": return onTurn(snapshot, (turn) => ({ ...turn, phase: null, status: event.status, stop_reason: event.stop_reason, error: event.error, finished_at: at }));
    case "agent_blocked": return { ...snapshot, agent_blocked: event.blocked };
    case "notice": return { ...snapshot, notices: [...snapshot.notices, event.notice].slice(-MAX_NOTICES) };
    case "closed": return { ...snapshot, state: "closed" };
    // 以后加的事件：跳过。
    default: return snapshot;
  }
}
