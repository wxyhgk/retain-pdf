//! 渲染阶段里精修这一步的进度。
use super::config::Mode;
use retainpdf_json::{object, Object, Value};
use retainpdf_model_client::Result;
use retainpdf_stage_base::events::{Event, Events};

/// 总步数在挑完错、知道要改多少之后会变大。
pub struct Progress<'a> {
    pub events: &'a Events,
    pub mode: Mode,
    current: usize,
    pub total: usize,
    /// 编辑部第几轮、最多几轮，前端的流程图要用；普通精修不分轮，都是 0。
    pub round: usize,
    pub max_rounds: usize,
}

impl<'a> Progress<'a> {
    pub fn new(events: &'a Events, mode: Mode) -> Self {
        Self { events, mode, current: 0, total: 0, round: 0, max_rounds: 0 }
    }

    pub fn transition(&self, phase: &str, message: &str, extra: Value) -> Result<()> {
        Ok(self.events.stage_transition(self.event(phase, message, extra))?)
    }

    pub fn step(&mut self, phase: &str, message: &str, extra: Value) -> Result<()> {
        self.current += 1;
        self.total = self.total.max(self.current);
        Ok(self.events.stage_progress(self.event(phase, message, extra))?)
    }

    /// 这一步的第几批完了；批数单独放一份，前端不用从文字里抠。
    pub fn batch(&mut self, phase: &str, message: &str, done: usize, total: usize) -> Result<()> {
        self.step(phase, message, object! { "batch_done" => done, "batch_total" => total })
    }

    fn event<'e>(&self, phase: &str, message: &'e str, extra: Value) -> Event<'e> {
        let mut payload = payload(phase, self.mode);
        if self.max_rounds > 0 {
            payload.insert("refine_round", self.round);
            payload.insert("refine_max_rounds", self.max_rounds);
        }
        for (key, value) in extra.as_object().into_iter().flat_map(Object::iter) {
            payload.insert(key, value.clone());
        }
        Event {
            progress_current: Some(self.current as i64),
            progress_total: Some(self.total as i64),
            payload,
            ..event(message)
        }
    }

    /// 收尾的那一条不带进度。
    pub fn done(&self, message: &str, extra: Value) -> Result<()> {
        let mut payload = payload("done", self.mode);
        for (key, value) in extra.as_object().into_iter().flat_map(Object::iter) {
            payload.insert(key, value.clone());
        }
        Ok(self.events.stage_transition(Event { payload, ..event(message) })?)
    }
}

fn event(message: &str) -> Event<'_> {
    Event { stage: "rendering", substage: "refining", message, ..Default::default() }
}

fn payload(phase: &str, mode: Mode) -> Object {
    let fields = [("user_stage", "render"), ("progress_unit", "step"), ("refine_phase", phase), ("refine_mode", mode.as_str())];
    fields.into_iter().collect()
}
