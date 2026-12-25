//! 要用户答的：agent 的权限请求和反问、控制树改译文的确认。

use super::*;

impl Actor {
    pub(super) fn on_request(&mut self, id: Value, method: &str, params: &Value) {
        let parsed = protocol::parse_request(method, params);
        let Some(agent) = &self.agent else { return };
        let answerable = self.turn.as_ref().is_some_and(|turn| turn.sent.is_some() && turn.cancel_by.is_none());
        let (request, tool) = match parsed {
            // 不认识的会话来的、没在答的时候来的、已经按了停止才来的：都按「已取消」
            Some((session, request)) if answerable && session.as_deref().is_none_or(|session| session == agent.session_id) => match request {
                // 要许可一定得说是哪个会话
                AgentRequest::Permission { tool, options } if session.is_some() => (
                    RequestView {
                        request_id: String::new(),
                        kind: RequestKind::Permission,
                        tool_call_id: Some(tool.id.clone()),
                        message: tool.title.clone().unwrap_or_default(),
                        options,
                        schema: None,
                        created_at: now(),
                    },
                    Some(tool),
                ),
                AgentRequest::Question { message, schema, tool_call_id } => (
                    RequestView {
                        request_id: String::new(),
                        kind: RequestKind::Question,
                        tool_call_id,
                        message,
                        options: Vec::new(),
                        schema: Some(schema),
                        created_at: now(),
                    },
                    None,
                ),
                AgentRequest::Permission { .. } => {
                    let _ = protocol::refuse_request(&agent.connection, &id, method);
                    return;
                }
            },
            _ => {
                let _ = protocol::refuse_request(&agent.connection, &id, method);
                return;
            }
        };
        // 按钮画在工具卡片上：没宣布过的先有卡片
        if let Some(tool) = tool {
            self.on_content(AgentUpdate::Tool(Box::new(tool)));
        }
        self.open_request(request, Pending::Agent(id));
    }

    pub(super) fn open_request(&mut self, mut request: RequestView, pending: Pending) {
        request.request_id = self.next_id("req");
        self.pending.insert(request.request_id.clone(), pending);
        self.emit(SessionEvent::RequestOpened { request });
    }

    /// 控制树要改译文，先问用户：一张编辑卡片（旧译文 → 新译文）加一个请求。和桥的 `PermissionRelay` 一个意思。
    pub(super) fn on_control_ask(&mut self, ask: PermissionAsk) {
        let answerable = self.turn.as_ref().is_some_and(|turn| turn.sent.is_some() && turn.cancel_by.is_none());
        if !answerable {
            let _ = ask.reply.send(PermissionAnswer::Reject);
            return;
        }
        let card = self.next_id("retainpdf-control");
        let diff = ToolContent::Diff { path: ask.item_id, old_text: ask.old_text, new_text: ask.new_text };
        let patch = ToolPatch {
            id: card.clone(),
            announced: true,
            title: Some(ask.title.clone()),
            kind: Some("edit".into()),
            status: Some(ToolStatus::Pending),
            content: Some(vec![diff.clone()]),
            ..Default::default()
        };
        self.on_content(AgentUpdate::Tool(Box::new(patch)));
        let option = |id: &str, name: &str| RequestOption { option_id: id.into(), name: name.into(), kind: id.into() };
        let request = RequestView {
            request_id: String::new(),
            kind: RequestKind::Permission,
            tool_call_id: Some(card.clone()),
            message: ask.title,
            options: vec![option("allow_once", "改"), option("allow_always", "以后都不用问"), option("reject_once", "不改")],
            schema: None,
            created_at: now(),
        };
        self.open_request(request, Pending::Control { reply: ask.reply, outcome: ask.outcome, edit: EditCard { id: card, diff } });
    }

    /// 用户同意的那一处改完了，或者没改成（没过检查……）：卡片这时才定状态。
    pub(super) fn on_edit_finished(&mut self, edit: EditCard, result: Result<(), String>) {
        let mut patch = ToolPatch { id: edit.id, status: Some(ToolStatus::Completed), ..Default::default() };
        if let Err(problem) = result {
            patch.status = Some(ToolStatus::Failed);
            patch.content = Some(vec![edit.diff, ToolContent::Text { text: format!("没改成：{problem}") }]);
        }
        self.update_card(patch);
    }

    fn update_card(&mut self, patch: ToolPatch) {
        let events = self.feed.with(|state| {
            state.turn.as_ref().map(|view| tool_events(view, &mut self.retired, patch, &now())).unwrap_or_default()
        });
        for event in events {
            self.emit(event);
        }
    }

    pub(super) fn on_answer(&mut self, request_id: &str, answer: &AnswerInput) -> Result<RequestResolution, AppError> {
        let Some(request) = self.feed.with(|state| state.requests.iter().find(|request| request.request_id == request_id).cloned()) else {
            return match self.resolved.iter().find(|resolution| resolution.request_id == request_id) {
                Some(resolution) => Err(AppError::conflict_because_with(
                    "ask_request_already_answered",
                    "这个请求已经答过了",
                    json!({"resolution": resolution}),
                )),
                None => Err(AppError::not_found(format!("request not found: {request_id}"))),
            };
        };
        match (request.kind, answer.option_id.as_deref(), answer.action.as_deref()) {
            (RequestKind::Permission, Some(option), None) if request.options.iter().any(|known| known.option_id == option) => {}
            (RequestKind::Permission, None, Some("cancel")) => {}
            (RequestKind::Permission, ..) => {
                return Err(AppError::bad_request("a permission request needs option_id (one of its options) or action \"cancel\""));
            }
            (RequestKind::Question, None, Some("accept")) if answer.content.as_ref().is_some_and(Value::is_object) => {}
            (RequestKind::Question, None, Some("decline" | "cancel")) => {}
            (RequestKind::Question, ..) => {
                return Err(AppError::bad_request("a question needs action accept (with content, an object), decline or cancel"));
            }
        }
        self.resolve(request_id, ResolvedBy::User, answer).ok_or_else(|| AppError::not_found(format!("request not found: {request_id}")))
    }

    /// 答掉一个请求（用户答的，或者取消、过期）：告诉问的那边，再告诉所有看的人。
    pub(super) fn resolve(&mut self, request_id: &str, by: ResolvedBy, answer: &AnswerInput) -> Option<RequestResolution> {
        match self.pending.remove(request_id)? {
            Pending::Agent(id) => {
                let question = self.feed.with(|state| {
                    state.requests.iter().any(|request| request.request_id == request_id && request.kind == RequestKind::Question)
                });
                let result = match (&answer.option_id, &answer.action) {
                    (Some(option), _) => protocol::permission_selected(option),
                    (None, action) if question => protocol::question_answer(action.as_deref().unwrap_or("cancel"), answer.content.as_ref()),
                    _ => protocol::permission_cancelled(),
                };
                if let Some(agent) = &self.agent {
                    // 写不进去就是 agent 没了，读的那头会知道
                    let _ = agent.connection.respond(&id, result);
                }
            }
            Pending::Control { reply, outcome, edit } => {
                let decision = match answer.option_id.as_deref() {
                    Some("allow_once") => PermissionAnswer::AllowOnce,
                    Some("allow_always") => PermissionAnswer::AllowAlways,
                    _ => PermissionAnswer::Reject,
                };
                let _ = reply.send(decision);
                let rejected = decision == PermissionAnswer::Reject;
                let status = if rejected { ToolStatus::Failed } else { ToolStatus::InProgress };
                self.update_card(ToolPatch { id: edit.id.clone(), status: Some(status), ..Default::default() });
                if !rejected {
                    self.edits.push(outcome, edit);
                }
            }
        }
        let resolution = RequestResolution {
            request_id: request_id.to_string(),
            by,
            option_id: answer.option_id.clone(),
            action: answer.action.clone(),
            client_id: answer.client_id.clone(),
            resolved_at: now(),
        };
        self.resolved.push_back(resolution.clone());
        if self.resolved.len() > REMEMBERED_RESOLUTIONS {
            self.resolved.pop_front();
        }
        self.emit(SessionEvent::RequestResolved { resolution: resolution.clone() });
        Some(resolution)
    }

    /// 没答的全部按「已取消」答掉。
    pub(super) fn cancel_requests(&mut self) {
        let mut ids: Vec<String> = self.pending.keys().cloned().collect();
        ids.sort();
        for id in ids {
            self.resolve(&id, ResolvedBy::Cancelled, &AnswerInput::default());
        }
    }
}
