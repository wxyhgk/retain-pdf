//! 一轮提问：落库、起或接 agent、发出去、停、收尾、看队列；边答边存。

use super::*;

/// 这一轮里还在跑的命令（`execute`、参数里有 `command` 的工具），最早一个是什么时候开始的（Unix 秒，往前留一秒：
/// 进程可能先起、消息后到，Linux 上进程的启动时间也只准到一秒内）。没有在跑命令就没有。只有这种工具会起进程；
/// OpenCode 的 `execute` 是一段脚本（`code`），不算。
fn command_running_since(turn: &TurnView) -> Option<f64> {
    turn.blocks
        .iter()
        .filter_map(|block| match block {
            Block::ToolCall(tool) if tool.kind == "execute" && !tool.status.finished() && tool.input.get("command").is_some() => {
                chrono::DateTime::parse_from_rfc3339(&tool.started_at).ok()
            }
            _ => None,
        })
        .map(|started| started.timestamp_millis() as f64 / 1000.0 - 1.0)
        .min_by(f64::total_cmp)
}

impl Actor {
    /// 问先落库，再去找 agent。库不收（对话归档了……）就没有这一轮。
    pub(super) async fn start_turn(&mut self, prompt_id: String, prompt: PromptInput) -> Result<PromptAccepted, AppError> {
        let (conversation, agent_id, message) = (self.spec.conversation_id.clone(), self.spec.agent_id.clone(), prompt.message.clone());
        let (begun, current) = stored(&self.store, move |store| {
            let begun = store.begin_turn(&conversation, &agent_id, &message)?;
            let current = match &begun {
                BegunTurn::New { heard, .. } => store.agent_session_is_current(&conversation, &agent_id, &heard.before).unwrap_or(false),
                BegunTurn::Asked { .. } => false,
            };
            Ok((begun, current))
        })
        .await?;
        let (user, answer, heard) = match begun {
            BegunTurn::New { user, answer, heard } => (user, answer, heard.after),
            BegunTurn::Asked { user, answer } => return Ok(finished_before(user.message_id, answer.map(|answer| answer.message_id))),
        };
        let accepted = PromptAccepted {
            prompt_id: Some(prompt_id.clone()),
            state: PromptState::Running,
            duplicate: false,
            user_message_id: Some(user.message_id.clone()),
            answer_message_id: Some(answer.message_id.clone()),
        };
        let at = now();
        self.emit(SessionEvent::TurnStarted {
            turn: TurnView {
                prompt_id,
                client_message_id: prompt.client_message_id.clone(),
                user_message_id: user.message_id,
                answer_message_id: answer.message_id.clone(),
                text: prompt.message.text.clone(),
                phase: Some(TurnPhase::Starting),
                status: TurnStatus::Streaming,
                stop_reason: None,
                error: None,
                blocks: Vec::new(),
                usage: Map::new(),
                started_at: at.clone(),
                finished_at: None,
                last_activity_at: at,
            },
        });
        let current = current && !std::mem::take(&mut self.force_fresh);
        self.turn = Some(ActiveTurn {
            prompt,
            answer_id: answer.message_id,
            heard,
            session_current: current,
            sent: None,
            agent_session: None,
            send_by: None,
            cancel_by: None,
            started: Instant::now(),
            first_output: None,
            dirty: false,
            saved_at: Instant::now(),
            answer_bytes: 0,
            truncated: false,
        });
        // 会话开着、听到的也对得上才接着用；中间换过 agent、改过问、压缩过、同步进来过别的设备的消息的，换一个
        if self.agent.is_some() && !current {
            self.drop_agent();
        }
        if self.agent.is_some() {
            self.set_state(SessionState::Running);
            if let Some(turn) = &mut self.turn {
                turn.send_by = Some(Instant::now() + self.limits.settle_max);
            }
        } else {
            self.launch(current);
        }
        Ok(accepted)
    }

    pub(super) fn launch(&mut self, resume: bool) {
        self.set_state(SessionState::Starting);
        self.config_changed_while_starting = false;
        let cleanup: Arc<Mutex<Option<Cleanup>>> = Arc::default();
        let (done, finished) = oneshot::channel();
        let (spec, launcher, control, store) = (self.spec.clone(), self.launcher.clone(), self.control.clone(), self.store.clone());
        let (limits, config, slot) = (self.limits.clone(), self.config.clone(), cleanup.clone());
        let task = tokio::spawn(async move {
            let session = {
                let (conversation, agent, key) = (spec.conversation_id.clone(), spec.agent_id.clone(), spec.options_key());
                match resume {
                    true => stored(&store, move |store| store.agent_session(&conversation, &agent, &key)).await.ok().and_then(|record| record.session_id),
                    false => None,
                }
            };
            let result = start_agent(StartPlan { spec, launcher, control, store, limits, resume: session, config, cleanup: slot }).await;
            let _ = done.send(result);
        });
        self.starting = Some(Starting { done: finished, task: task.abort_handle(), cleanup });
    }

    pub(super) async fn on_started(&mut self, result: Result<Started, StartFailure>) {
        self.starting = None;
        let started = match result {
            Ok(started) => started,
            Err(failure) => {
                if failure.crashed {
                    self.count_crash();
                }
                self.finish_turn(Outcome::failed(failure.error)).await;
                return;
            }
        };
        self.agent = Some(started.agent);
        self.asks = Some(started.asks);
        self.last_inbound = Instant::now();
        self.set_state(SessionState::Running);
        for notice in started.notices {
            self.emit(SessionEvent::Notice { notice });
        }
        if started.options.is_some() {
            self.set_options(started.options);
        }
        for params in &started.early {
            self.on_update(params);
        }
        if std::mem::take(&mut self.config_changed_while_starting) {
            self.push_changed_config();
        }
        self.remember_config().await;
        if started.recreated {
            let history = self.context_text().await.unwrap_or_default();
            // 从没答过的不用说
            if !history.is_empty() {
                self.notice("session_recreated", "agent 那边没有原来的会话了，已新开一个，并把前文交给它");
            }
        }
        self.send_prompt().await;
    }

    pub(super) async fn context_text(&self) -> Result<String, AppError> {
        let conversation = self.spec.conversation_id.clone();
        let document = self
            .turn
            .as_ref()
            .and_then(|turn| turn.prompt.message.document_id.clone())
            .or_else(|| self.spec.book.as_ref().and_then(|book| book.document_id.clone()));
        stored(&self.store, move |store| store.context_text(&conversation, document.as_deref())).await
    }

    /// 真把问发出去。
    pub(super) async fn send_prompt(&mut self) {
        let Some(agent) = &self.agent else { return };
        let context_due = agent.context_due;
        let Some(turn) = &mut self.turn else { return };
        turn.send_by = None;
        if turn.prompt.blocks.iter().any(|block| matches!(block, PromptBlock::Image { .. })) && !agent.caps.image {
            self.finish_turn(Outcome::failed(Reason::ImageUnsupported.error("这个 agent 不收图片，去掉图再问，或者换一个 agent"))).await;
            return;
        }
        let mut blocks = Vec::new();
        if context_due {
            match self.context_text().await {
                Ok(history) if !history.trim().is_empty() => blocks.push(protocol::text_block(history.trim())),
                Ok(_) => {}
                Err(error) => {
                    // 前文取不出来就别问：agent 会在不知道前面聊过什么的情况下答
                    let error = Reason::AgentStartFailed.error(format!("取不出之前的对话：{error}"));
                    self.finish_turn(Outcome::failed(error)).await;
                    return;
                }
            }
        }
        let (Some(agent), Some(turn)) = (&mut self.agent, &mut self.turn) else { return };
        let prompt = &turn.prompt;
        let understands = agent.caps.selection && prompt.meta.is_some();
        if let Some(preamble) = prompt.preamble.as_deref().map(str::trim).filter(|text| !text.is_empty() && !understands) {
            blocks.push(protocol::text_block(preamble));
        }
        blocks.extend(prompt.blocks.iter().map(|block| match block {
            PromptBlock::Text { text } => protocol::text_block(text),
            PromptBlock::Image { mime_type, data } => protocol::image_block(mime_type, data),
        }));
        if let Some(errors) = &agent.model_errors {
            errors.clear().await;
        }
        // 发之前先记下「这个会话听到了这一轮」：中途后端没了，下次也知道该接哪个
        let (conversation, agent_id) = (self.spec.conversation_id.clone(), self.spec.agent_id.clone());
        let (session_id, heard) = (agent.session_id.clone(), turn.heard.clone());
        let remembered = {
            let session_id = session_id.clone();
            stored(&self.store, move |store| store.remember_agent_session(&conversation, &agent_id, Some(&session_id), &heard)).await
        };
        if let Err(error) = remembered {
            tracing::warn!("could not remember the ask agent session: {error}");
        }
        match agent.connection.request("session/prompt", protocol::prompt_params(&session_id, blocks, prompt.meta.as_ref())) {
            Ok(id) => {
                agent.context_due = false;
                turn.sent = Some(id);
                turn.agent_session = Some(session_id);
                self.emit(SessionEvent::TurnPhase { phase: TurnPhase::Asking });
            }
            Err(_) => self.on_agent_gone(false).await,
        }
    }

    pub(super) async fn cancel(&mut self) {
        let Some(turn) = &mut self.turn else { return };
        if turn.sent.is_none() {
            // 还没发出去：agent 收不到这一问。正在起的进程不要了
            self.abort_start();
            self.finish_turn(Outcome::cancelled()).await;
            return;
        }
        if turn.cancel_by.is_some() {
            return;
        }
        // 先开始计时，再答请求、再说取消：后面两步不管 agent 理不理，时限都在走
        turn.cancel_by = Some(Instant::now() + self.limits.cancel_grace);
        self.emit(SessionEvent::TurnPhase { phase: TurnPhase::Cancelling });
        self.cancel_requests();
        let command_since = self.feed.with(|state| state.turn.as_ref().and_then(command_running_since));
        let told = self.agent.as_ref().map(|agent| agent.connection.notify("session/cancel", json!({"sessionId": agent.session_id})));
        if !matches!(told, Some(Ok(()))) {
            self.on_agent_gone(false).await;
        } else if let (Some(agent), Some(since)) = (&self.agent, command_since) {
            agent.child.end_commands_since(since, self.limits.command_grace, self.limits.term_grace);
        }
    }

    /// 一轮的收尾，只有第一次有用：结算工具、清掉请求、存库、告诉看的人、看队列。
    pub(super) async fn finish_turn(&mut self, outcome: Outcome) {
        let Some(turn) = self.turn.take() else { return };
        self.last_used = Instant::now();
        self.cancel_requests();
        let Some(view) = self.feed.with(|state| state.turn.clone()) else { return };
        for event in settle_events(&view, outcome.status, &now()) {
            self.emit(event);
        }
        let view = self.feed.with(|state| state.turn.clone()).unwrap_or(view);
        self.retired.retire(&view);
        let mut usage = view.usage.clone();
        usage.insert("elapsedMs".into(), json!(turn.started.elapsed().as_millis() as u64));
        if let Some(first) = turn.first_output {
            usage.insert("firstTokenMs".into(), json!(first.duration_since(turn.started).as_millis() as u64));
        }
        if let Some(thought) = thinking_ms(&view) {
            usage.insert("thoughtMs".into(), json!(thought));
        }
        self.emit(SessionEvent::UsageUpdated { usage });
        // 没发出去过的一轮：会话那边没听到，但也没错过什么，下次照样接着用
        if turn.sent.is_none() && turn.session_current {
            let (conversation, agent, key, heard) =
                (self.spec.conversation_id.clone(), self.spec.agent_id.clone(), self.spec.options_key(), turn.heard.clone());
            let kept = stored(&self.store, move |store| {
                let session = store.agent_session(&conversation, &agent, &key)?.session_id;
                store.remember_agent_session(&conversation, &agent, session.as_deref(), &heard)
            })
            .await;
            if let Err(error) = kept {
                tracing::warn!("could not keep the ask agent session: {error}");
            }
        }
        if let Some(saving) = self.saving.take() {
            let _ = saving.await;
        }
        let save = self.answer_save(outcome.status, outcome.error.as_ref(), turn.agent_session.clone());
        let mut saved = Err(AppError::internal("not saved yet"));
        for attempt in 0..FINAL_SAVE_TRIES {
            if attempt > 0 {
                tokio::time::sleep(std::time::Duration::from_millis(200 * attempt as u64)).await;
            }
            let (id, save) = (turn.answer_id.clone(), save.clone());
            saved = stored(&self.store, move |store| store.save_answer(&id, &save)).await;
            if saved.is_ok() {
                break;
            }
        }
        if let Err(error) = saved {
            tracing::error!("could not store a finished ask answer: {error}");
            self.notice("answer_not_saved", "这条回答没能存进数据库，重启后会标成没答完");
        }
        let complete = outcome.status == TurnStatus::Complete;
        let conversation = self.spec.conversation_id.clone();
        if complete && stored(&self.store, move |store| store.compaction_due(&conversation)).await.unwrap_or(false) {
            self.notice("compaction_due", "前文太长了，可以压缩");
        }
        self.emit(SessionEvent::TurnFinished { status: outcome.status, stop_reason: outcome.stop_reason, error: outcome.error });
        self.rest();
        let paused = self.feed.with(|state| state.queue_paused);
        if complete && !paused {
            self.next_in_queue().await;
        } else if !complete && !paused && !self.queue.is_empty() {
            self.emit_queue(true);
        }
    }

    /// 发下一条排队的。库不收就停住队列，等用户看。
    pub(super) async fn next_in_queue(&mut self) {
        let Some(next) = self.queue.pop_front() else { return };
        self.emit_queue(false);
        let Waiting { prompt_id, created_at, prompt } = next;
        if let Err(error) = Box::pin(self.start_turn(prompt_id.clone(), prompt.clone())).await {
            self.queue.push_front(Waiting { prompt_id, created_at, prompt });
            self.emit_queue(true);
            self.notice("queue_stopped", format!("排队的这一问发不出去：{error}"));
        }
    }


    pub(super) fn answer_save(&self, status: TurnStatus, error: Option<&TurnError>, session_id: Option<String>) -> AskAnswerSave {
        self.feed.with(|state| {
            let turn = state.turn.as_ref();
            AskAnswerSave {
                text: turn.map(TurnView::text).unwrap_or_default(),
                thought: turn.and_then(TurnView::thought),
                usage: turn.map(|turn| turn.usage.clone()).filter(|usage| !usage.is_empty()).map(Value::Object),
                blocks: turn.map(|turn| serde_json::to_value(&turn.blocks).unwrap_or_default()),
                status: status.as_str().into(),
                error: error.map(|error| json!(error)),
                session_id,
                memory_ids: turn.filter(|_| status != TurnStatus::Streaming).map(memory_ids).unwrap_or_default(),
            }
        })
    }

    /// 边答边存：有新内容、过了间隔、上一次存完了才存；不等它。
    pub(super) fn save_progress(&mut self) {
        if self.saving.as_ref().is_some_and(|saving| !saving.is_finished()) {
            if let Some(turn) = &mut self.turn {
                turn.saved_at = Instant::now();
            }
            return;
        }
        let Some(turn) = self.turn.as_ref().filter(|turn| turn.dirty && turn.saved_at + self.limits.save_every <= Instant::now()) else {
            return;
        };
        let (id, save, store) = (turn.answer_id.clone(), self.answer_save(TurnStatus::Streaming, None, turn.agent_session.clone()), self.store.clone());
        self.saving = Some(tokio::task::spawn_blocking(move || {
            if let Err(error) = store.save_answer(&id, &save) {
                tracing::warn!("could not store the ask answer so far: {error}");
            }
        }));
        if let Some(turn) = &mut self.turn {
            turn.dirty = false;
            turn.saved_at = Instant::now();
        }
    }
}
