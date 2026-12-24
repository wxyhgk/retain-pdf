//! agent 的设置项（模型、思考档位）。

use super::*;

impl Actor {
    pub(super) fn set_options(&mut self, options: Option<Vec<ConfigOption>>) {
        if self.options != options {
            self.options = options;
            self.emit(SessionEvent::ConfigChanged { config_options: self.options.clone().unwrap_or_default() });
        }
    }

    pub(super) async fn remember_config(&self) {
        let (conversation, agent, key) = (self.spec.conversation_id.clone(), self.spec.agent_id.clone(), self.spec.options_key());
        let (config, options) = (self.config.clone(), self.options.as_ref().map(|options| json!(options)));
        if let Err(error) = stored(&self.store, move |store| store.remember_config(&conversation, &agent, &config, options.as_ref(), &key)).await {
            tracing::warn!("could not remember the ask agent settings: {error}");
        }
    }

    pub(super) async fn on_set_config(&mut self, id: String, value: Value, reply: Reply<Vec<ConfigOption>>) {
        // 报过设置项的：先看有没有这一项、收不收这个值；从没起过的先记着，起的时候再设
        if let Some(options) = &self.options {
            let Some(option) = options.iter().find(|option| option.id == id) else {
                let _ = reply.send(Err(AppError::bad_request(format!("this agent has no setting {id:?}"))));
                return;
            };
            if !option.accepts(&value) {
                let _ = reply.send(Err(AppError::bad_request(format!("setting {id:?} does not take that value"))));
                return;
            }
        } else if !(value.is_string() || value.is_boolean()) {
            let _ = reply.send(Err(AppError::bad_request("value must be a string or a boolean")));
            return;
        }
        if let Some(agent) = &mut self.agent {
            match agent.connection.request("session/set_config_option", protocol::set_config_params(&agent.session_id, &id, &value)) {
                Ok(call) => {
                    let deadline = Instant::now() + self.limits.set_config;
                    self.config_calls.insert(call, ConfigCall { id, value, reply, deadline });
                }
                Err(_) => {
                    let _ = reply.send(Err(AppError::bad_gateway_because("ask_agent_gone", "agent 没了，这次设置没生效")));
                    self.on_agent_gone(false).await;
                }
            }
            return;
        }
        self.config_changed_while_starting |= self.starting.is_some();
        let mut options = self.options.clone();
        apply_config(&mut options, None, &id, &value, false);
        self.config.insert(id, value);
        self.set_options(options);
        self.remember_config().await;
        let _ = reply.send(Ok(self.options.clone().unwrap_or_default()));
    }

    pub(super) async fn on_config_response(&mut self, call: ConfigCall, result: Result<Value, RpcError>) {
        match result {
            Ok(result) => {
                let hide = self.agent.as_ref().is_some_and(|agent| agent.hide_model);
                let mut options = self.options.clone();
                apply_config(&mut options, protocol::config_options(&result), &call.id, &call.value, hide);
                self.config.insert(call.id, call.value);
                self.set_options(options);
                self.remember_config().await;
                let _ = call.reply.send(Ok(self.options.clone().unwrap_or_default()));
            }
            Err(error) => {
                let _ = call.reply.send(Err(AppError::bad_gateway_because("ask_config_rejected", error.classify().message)));
            }
        }
    }

    /// 起的时候又改了的设置：现在补设，排在这一问前面，不等结果。
    pub(super) fn push_changed_config(&mut self) {
        let Some(agent) = &mut self.agent else { return };
        let changed: Vec<(String, Value)> = self
            .options
            .iter()
            .flatten()
            .filter_map(|option| {
                let wanted = self.config.get(&option.id)?;
                (option.current_value != *wanted && option.accepts(wanted)).then(|| (option.id.clone(), wanted.clone()))
            })
            .collect();
        for (id, value) in changed {
            if let Ok(call) = agent.connection.request("session/set_config_option", protocol::set_config_params(&agent.session_id, &id, &value)) {
                let deadline = Instant::now() + self.limits.set_config;
                self.config_calls.insert(call, ConfigCall { id, value, reply: oneshot::channel().0, deadline });
            }
        }
    }
}
