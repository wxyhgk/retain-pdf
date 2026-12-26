// 假的后端托管会话（docs/api/16-AI/04-后端托管的问答会话.md）：一个对话一个会话，记着快照、发过的事件和存好的消息，按接口说明的规矩回话。
// 测试自己决定 agent 什么时候说什么（say / finish），也能断开、重启、让事件补不全。

const failure = (status, reason, message = reason) => Object.assign(new Error(message), { status, reason });

export function createAskBackend({ config = [] } = {}) {
  let session = null;
  let serial = 0;
  let events = [];
  let watchers = new Set();
  let first = 1;
  const calls = [];
  const records = [];
  const seenClientIds = new Map();
  /** 一次性的毛病：下一次 prompt / subscribe / open 照它来。 */
  const faults = { prompt: [], subscribe: [], open: [] };
  const copy = (value) => structuredClone(value);
  const at = () => new Date().toISOString();

  // 状态照接口说明的表自己合，不借前端那份（两边对得上才算数）。
  const emit = (type, fields, change) => {
    session.seq += 1;
    change?.(session);
    const event = { seq: session.seq, at: at(), type, ...copy(fields) };
    events.push(event);
    for (const watcher of [...watchers]) watcher.onEvent(copy(event));
  };
  const setState = (state) => emit("state_changed", { state }, (to) => { to.state = state; });

  const begin = ({ prompt_id, input }) => {
    serial += 1;
    const turn = {
      prompt_id, client_message_id: input.clientId, user_message_id: `msg-q${serial}`, answer_message_id: `msg-a${serial}`, text: input.text,
      phase: "starting", status: "streaming", stop_reason: null, error: null, blocks: [], usage: {}, started_at: at(), finished_at: null, last_activity_at: at(),
    };
    const seq = records.length + 1;
    records.push(
      { message_id: turn.user_message_id, seq, role: "user", text: input.text, edited_from: input.editedFrom ?? null, selection: input.context?.meta?.retainpdf?.selection ?? null },
      { message_id: turn.answer_message_id, seq: seq + 1, role: "assistant", text: "", status: "streaming", blocks: [] },
    );
    setState("running");
    emit("turn_started", { turn }, (to) => { to.turn = copy(turn); to.notices = []; });
    emit("turn_phase", { phase: "asking" }, (to) => { to.turn.phase = "asking"; });
    return turn;
  };

  const finish = (status = "complete", error = null) => {
    const { turn } = session;
    Object.assign(records.find(({ message_id: id }) => id === turn.answer_message_id), {
      status, error, blocks: copy(turn.blocks), text: turn.blocks.filter(({ type }) => type === "text").map(({ text }) => text).join("\n\n"),
    });
    emit("turn_finished", { status, stop_reason: status === "complete" ? "end_turn" : null, error }, () => Object.assign(turn, { status, error, phase: null, stop_reason: status === "complete" ? "end_turn" : null }));
    setState("ready");
    if (!session.queue.length) return;
    // 停掉、没答成：排着的停住，等用户说。
    if (status !== "complete") return emit("queue_changed", { queue: session.queue, paused: true }, (to) => { to.queue_paused = true; });
    next();
  };
  const next = () => {
    const first = waiting.shift();
    queued(false);
    begin(first);
  };
  const queued = (paused) => {
    const queue = waiting.map(({ prompt_id, input }) => ({ prompt_id, client_message_id: input.clientId, text: input.text }));
    emit("queue_changed", { queue, paused }, (to) => Object.assign(to, { queue, queue_paused: paused }));
  };
  const waiting = [];
  const need = (id) => { if (!session || session.session_id !== id || session.state === "closed") throw failure(404, "", "没有这个会话"); };

  const port = {
    open: async ({ agentId, config: chosen, switch: change }) => {
      calls.push(["open", agentId, change, chosen]);
      const fault = faults.open.shift();
      if (fault) throw fault;
      if (!session) {
        session = { session_id: `live-${serial}-${calls.length}`, agent_id: agentId, job_id: null, seq: 0, state: "idle", turn: null, requests: [], queue: [], queue_paused: false, agent_blocked: false, config_options: copy(config), context: { used: null, size: null, cost: null }, notices: [] };
        events = [];
        first = 1;
      } else if (change && session.agent_id !== agentId) {
        if (session.state === "running") throw failure(409, "ask_session_busy");
        emit("agent_changed", { agent_id: agentId, job_id: null }, (to) => { to.agent_id = agentId; });
      }
      return copy(session);
    },
    snapshot: async (id) => { calls.push(["snapshot"]); need(id); return copy(session); },
    subscribe: (id, { after, signal, onOpen, onEvent }) => new Promise((resolve, reject) => {
      calls.push(["subscribe", after]);
      const fault = faults.subscribe.shift();
      if (fault) return void reject(fault);
      try { need(id); } catch (error) { return void reject(error); }
      const watcher = { onEvent: (event) => { if (!signal.aborted) onEvent(event); }, end: (error) => { watchers.delete(watcher); if (error) reject(error); else resolve(); } };
      signal.addEventListener("abort", () => watcher.end());
      queueMicrotask(() => {
        onOpen();
        if (after + 1 < first) { onEvent({ type: "reset" }); return watcher.end(); }
        for (const event of events.filter(({ seq }) => seq > after)) watcher.onEvent(copy(event));
        watchers.add(watcher);
      });
    }),
    prompt: async (id, input) => {
      calls.push(["prompt", input.clientId, input.text]);
      const fault = faults.prompt.shift();
      if (fault?.before !== false && fault) throw fault;
      need(id);
      const known = seenClientIds.get(input.clientId);
      if (known) return { state: session.turn?.prompt_id === known && session.turn.status === "streaming" ? "running" : "finished" };
      const prompt_id = `prm-${seenClientIds.size + 1}`;
      seenClientIds.set(input.clientId, prompt_id);
      if (session.state === "running") {
        waiting.push({ prompt_id, input });
        queued(session.queue_paused);
        return { state: "queued" };
      }
      begin({ prompt_id, input });
      if (fault) throw fault;
      return { state: "running" };
    },
    cancel: async (id) => {
      calls.push(["cancel"]);
      need(id);
      emit("turn_phase", { phase: "cancelling" }, (to) => { to.turn.phase = "cancelling"; });
      queueMicrotask(() => finish("cancelled"));
    },
    resume: async () => {
      calls.push(["resume"]);
      emit("agent_blocked", { blocked: false }, (to) => { to.agent_blocked = false; });
      if (session.queue_paused && session.state !== "running") next();
    },
    withdraw: async (id, promptId) => {
      calls.push(["withdraw", promptId]);
      need(id);
      const at = waiting.findIndex(({ prompt_id }) => prompt_id === promptId);
      if (at < 0) throw failure(409, "ask_prompt_already_sent");
      const [{ input }] = waiting.splice(at, 1);
      seenClientIds.delete(input.clientId);
      queued(session.queue_paused && waiting.length > 0);
    },
    answer: async (id, requestId, answer) => {
      calls.push(["answer", requestId, answer]);
      emit("request_resolved", { resolution: { request_id: requestId } }, (to) => { to.requests = to.requests.filter((one) => one.request_id !== requestId); });
    },
    setConfig: async (id, configId, value) => {
      calls.push(["config", configId, value]);
      session.config_options = session.config_options.map((option) => (option.id === configId ? { ...option, current_value: value } : option));
      emit("config_changed", { config_options: session.config_options });
      return copy(session.config_options);
    },
  };

  return {
    port, calls, records, faults, failure,
    names: () => calls.map(([name]) => name),
    get session() { return copy(session); },
    /** agent 说了一段（接着上一段正文，或另起一块）。 */
    say: (text, type = "text") => {
      const { blocks } = session.turn;
      const index = blocks.length - 1;
      if (blocks[index]?.type === type) return emit("block_delta", { index, text }, () => { blocks[index].text += text; });
      const block = type === "text" ? { type, text } : { type, text, started_at: at(), ended_at: null };
      emit("block_added", { index: index + 1, block }, () => blocks.push(copy(block)));
    },
    tool: (block) => {
      const { blocks } = session.turn;
      const index = blocks.findIndex(({ tool_call_id: id }) => id === block.tool_call_id);
      const whole = { type: "tool_call", name: "", title: "", kind: "other", status: "in_progress", locations: [], input: null, output: null, content: [], started_at: at(), ended_at: null, ...blocks[index], ...block };
      if (index >= 0) emit("block_updated", { index, block: whole }, () => { blocks[index] = whole; });
      else emit("block_added", { index: blocks.length, block: whole }, () => blocks.push(whole));
    },
    request: (request) => emit("request_opened", { request }, (to) => to.requests.push(request)),
    notice: (code, message = code) => emit("notice", { notice: { code, message } }, (to) => to.notices.push({ code, message })),
    block: () => emit("agent_blocked", { blocked: true }, (to) => { to.agent_blocked = true; }),
    finish,
    /** 别的窗口问的。 */
    askElsewhere: (text) => port.prompt(session.session_id, { clientId: `other-${serial}`, text, images: [], context: null }),
    /** 断开所有看着的（网断了）。 */
    drop: () => { for (const watcher of [...watchers]) watcher.end(new TypeError("network")); },
    /** 前面的事件不留了：再从老地方接会收到 reset。 */
    forgetEvents: () => { events = []; first = session.seq + 1; },
    /** 后端重启：会话没了，正在答的标成断了。 */
    restart: () => {
      for (const record of records) if (record.status === "streaming") Object.assign(record, { status: "interrupted", blocks: copy(session.turn.blocks), error: { reason: "interrupted", message: "后端停了" } });
      session = null;
      for (const watcher of [...watchers]) watcher.end(new TypeError("network"));
    },
  };
}
