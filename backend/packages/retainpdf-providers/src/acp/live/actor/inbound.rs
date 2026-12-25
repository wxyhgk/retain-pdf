//! agent 说的话：内容、用量、响应，和它没了。

use super::*;

impl Actor {
    pub(super) async fn on_inbound(&mut self, message: Inbound) {
        self.last_inbound = Instant::now();
        match message {
            Inbound::Notification { method, params } if method == "session/update" => self.on_update(&params),
            Inbound::Notification { method, .. } => tracing::debug!("ignoring an ask agent notification: {method}"),
            Inbound::Request { id, method, params } => self.on_request(id, &method, &params),
            Inbound::Response { id, result } => self.on_response(id, result).await,
            Inbound::Closed { too_long } => self.on_agent_gone(too_long).await,
        }
    }

    /// 正在收内容的一轮：问发出去了、还没结束。
    pub(super) fn receiving(&self) -> bool {
        self.turn.as_ref().is_some_and(|turn| turn.sent.is_some())
    }

    pub(super) fn on_update(&mut self, params: &Value) {
        let mut params = params.clone();
        if let Some(update) = params.get_mut("update") {
            self.titles.rewrite(update);
        }
        let Some((session, update)) = protocol::parse_update(&params) else { return };
        let Some(agent) = &self.agent else { return };
        if session != agent.session_id {
            return;
        }
        match update {
            AgentUpdate::Config(mut options) => {
                if agent.hide_model {
                    protocol::hide_model_option(&mut options);
                }
                self.set_options(Some(options));
            }
            AgentUpdate::Usage(patch) => self.on_usage(patch),
            // 没有哪一轮在答：上一轮迟到的，不算
            _ if !self.receiving() => {}
            update => self.on_content(update),
        }
    }

    pub(super) fn on_content(&mut self, update: AgentUpdate) {
        let limit = self.limits.max_answer_bytes;
        let Some(turn) = &mut self.turn else { return };
        turn.first_output.get_or_insert_with(Instant::now);
        if let AgentUpdate::Text(text) | AgentUpdate::Thought(text) = &update {
            turn.answer_bytes += text.len();
            if turn.answer_bytes > limit {
                if !std::mem::replace(&mut turn.truncated, true) {
                    self.notice("answer_truncated", "回答太长，后面的没有留");
                }
                return;
            }
        }
        turn.dirty = true;
        let events = self.feed.with(|state| {
            state.turn.as_ref().map(|view| content_events(view, &mut self.retired, update, &now())).unwrap_or_default()
        });
        for event in events {
            self.emit(event);
        }
    }

    pub(super) fn on_usage(&mut self, patch: UsagePatch) {
        let (mut context, mut usage) = self.feed.with(|state| (state.context.clone(), state.turn.as_ref().map(|turn| turn.usage.clone()).unwrap_or_default()));
        let before = context.clone();
        // 没给的留旧值
        context.used = patch.context_used.or(context.used);
        context.size = patch.context_size.or(context.size);
        context.cost = patch.cost.or(context.cost);
        if context != before {
            self.emit(SessionEvent::ContextUpdated { context: context.clone() });
        }
        if !self.receiving() {
            return;
        }
        usage.extend(patch.turn);
        for (key, value) in [("contextUsed", context.used.map(Value::from)), ("contextSize", context.size.map(Value::from)), ("cost", context.cost)] {
            if let Some(value) = value {
                usage.insert(key.into(), value);
            }
        }
        self.emit(SessionEvent::UsageUpdated { usage });
        if let Some(turn) = &mut self.turn {
            turn.dirty = true;
        }
    }

    pub(super) async fn on_response(&mut self, id: u64, result: Result<Value, RpcError>) {
        if let Some(call) = self.config_calls.remove(&id) {
            self.on_config_response(call, result).await;
            return;
        }
        let Some(turn) = self.turn.as_ref().filter(|turn| turn.sent == Some(id)) else { return };
        let cancelling = turn.cancel_by.is_some();
        let outcome = match result {
            Ok(result) => {
                let (stop_reason, usage) = protocol::parse_prompt_result(&result);
                if !usage.is_empty() {
                    let mut merged = self.feed.with(|state| state.turn.as_ref().map(|turn| turn.usage.clone()).unwrap_or_default());
                    merged.extend(usage);
                    self.emit(SessionEvent::UsageUpdated { usage: merged });
                }
                // 用户按了停止，agent 恰好答完：照用户的意思，队列也停住
                let model_error = match self.agent.as_ref().and_then(|agent| agent.model_errors.as_ref()) {
                    Some(errors) => errors.last().await,
                    None => None,
                };
                if cancelling || stop_reason == "cancelled" {
                    Outcome::cancelled()
                } else if let Some(error) = model_error {
                    // agent 说正常结束，其实模型报了错
                    Outcome::failed(error)
                } else {
                    self.notice_empty_answer();
                    Outcome { status: TurnStatus::Complete, stop_reason: Some(stop_reason), error: None }
                }
            }
            Err(_) if cancelling => Outcome::cancelled(),
            Err(error) => {
                let classified = error.classify();
                if Reason::needs_login(&classified.reason) {
                    self.drop_agent();
                }
                Outcome::failed(classified)
            }
        };
        self.finish_turn(outcome).await;
    }

    /// 答完了却什么都没说：多半是模型那边出错、agent 没转告，提醒一声。斜杠命令本来就可以没有回答。
    fn notice_empty_answer(&self) {
        let empty = self.feed.with(|state| {
            state.turn.as_ref().is_some_and(|turn| {
                !turn.text.trim_start().starts_with('/') && turn.blocks.iter().all(|block| matches!(block, Block::Thought { .. }))
            })
        });
        if empty {
            self.notice("empty_answer", "agent 说答完了，但什么都没说。多半是模型那边出错了：看看密钥、余额、网络，或者换个模型再问");
        }
    }

    /// agent 没了（退出、管道断了、一条消息太大）。
    pub(super) async fn on_agent_gone(&mut self, too_long: bool) {
        let cancelling = self.turn.as_ref().is_some_and(|turn| turn.cancel_by.is_some());
        let error = match &mut self.agent {
            Some(_) if too_long => Reason::MessageTooLarge.error("agent 发来的一条消息太大，没法接着读"),
            Some(agent) => Reason::AgentExited.error(agent.child.exit_summary().await),
            None => return,
        };
        tracing::warn!(agent = %self.spec.agent_id, "ask agent is gone: {}", error.message);
        self.drop_agent();
        if !cancelling {
            self.count_crash();
        }
        if self.turn.is_some() {
            self.finish_turn(if cancelling { Outcome::cancelled() } else { Outcome::failed(error) }).await;
        } else {
            self.rest();
        }
    }

    pub(super) fn count_crash(&mut self) {
        let now = Instant::now();
        self.crashes.push_back(now);
        while self.crashes.front().is_some_and(|at| *at + self.limits.crash_window < now) {
            self.crashes.pop_front();
        }
        if self.crashes.len() >= self.limits.crash_limit && !self.feed.with(|state| state.agent_blocked) {
            self.emit(SessionEvent::AgentBlocked { blocked: true });
        }
    }

    /// 不要这个 agent 了：连接、控制会话跟着没，进程由看着它的任务收。
    pub(super) fn drop_agent(&mut self) {
        self.asks = None;
        self.retired.clear();
        for (_, call) in self.config_calls.drain() {
            let _ = call.reply.send(Err(AppError::bad_gateway_because("ask_agent_gone", "agent 没了，这次设置没生效")));
        }
        if let Some(agent) = self.agent.take() {
            self.keep_cleanup(agent.child.cleanup());
        }
    }

    pub(super) fn abort_start(&mut self) {
        if let Some(starting) = self.starting.take() {
            starting.task.abort();
            let cleanup = starting.cleanup.lock().unwrap_or_else(|poisoned| poisoned.into_inner()).take();
            if let Some(cleanup) = cleanup {
                self.keep_cleanup(cleanup);
            }
        }
    }

    pub(super) fn keep_cleanup(&mut self, cleanup: Cleanup) {
        let mut lingering = self.lingering.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        lingering.retain(|cleanup| !cleanup.is_finished());
        lingering.push(cleanup);
    }
}
