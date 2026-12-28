//! 精修发的请求：记账，守预算。
use super::config::Connection;
use crate::ask::in_parallel;
use retainpdf_json::{array, object, to_string, Object, Style, Value};
use retainpdf_model_client::{Call, Client, Error, Result};
use retainpdf_py::str_or_empty;
use retainpdf_translation_core::artifacts::{RunDiagnostics, RunSettings};
use retainpdf_translation_core::hash::sha256;
use std::collections::BTreeMap;
use std::sync::{Mutex, PoisonError};

/// 预算不够发下一次的错误，类名和 Python 的一样，会写进报告。
const OVER_BUDGET: &str = "RefineBudgetExceeded";

pub fn is_over_budget(error: &Error) -> bool {
    error.kind() == OVER_BUDGET
}

#[derive(Clone, Copy, Default)]
struct Count {
    requests: i64,
    prompt: i64,
    completion: i64,
    total: i64,
}

impl Count {
    fn add(&mut self, other: Count) {
        self.requests += other.requests;
        self.prompt += other.prompt;
        self.completion += other.completion;
        self.total += other.total;
    }
}

/// 一次精修的账，几个角色共用。
#[derive(Default)]
pub struct Tokens {
    /// 0 不限。
    limit: i64,
    count: Count,
    /// 服务商没报用量、按字数估的几次。
    estimated: i64,
    by_phase: BTreeMap<String, Count>,
}

impl Tokens {
    pub fn new(limit: i64) -> Mutex<Self> {
        Mutex::new(Self { limit, ..Default::default() })
    }

    /// `usage` 是服务商报的 `(输入, 输出, 合计)`。
    fn record(&mut self, phase: &str, prompt: i64, answer: &str, usage: Option<(i64, i64, i64)>) {
        let (prompt, completion, total) = usage.unwrap_or_else(|| {
            self.estimated += 1;
            (prompt, estimate(answer), prompt + estimate(answer))
        });
        let count = Count { requests: 1, prompt, completion, total };
        self.count.add(count);
        self.by_phase.entry(phase.into()).or_default().add(count);
    }

    pub fn to_json(&self) -> Value {
        let reported = self.count.requests - self.estimated;
        let by_phase = self.by_phase.iter().map(|(phase, count)| {
            let count = object! {
                "requests" => count.requests,
                "prompt_tokens" => count.prompt,
                "completion_tokens" => count.completion,
                "total_tokens" => count.total,
            };
            (phase.clone(), count)
        });
        object! {
            "requests" => self.count.requests,
            "requests_with_usage" => reported,
            "estimated_requests" => self.estimated,
            "usage_source" => match (reported, self.estimated) {
                (0, 0) => "none",
                (_, 0) => "provider",
                (0, _) => "estimated",
                _ => "mixed",
            },
            "prompt_tokens" => self.count.prompt,
            "completion_tokens" => self.count.completion,
            "total_tokens" => self.count.total,
            "by_phase" => by_phase.collect::<Object>(),
        }
    }
}

/// 两个字算一个，宁可早停也不超支。
fn estimate(text: &str) -> i64 {
    text.chars().count() as i64 / 2 + 1
}

pub struct Chat<'a> {
    pub client: &'a Client,
    pub tokens: &'a Mutex<Tokens>,
    pub to: Connection,
}

impl Chat<'_> {
    pub fn request(&self, phase: &str, messages: &[Value]) -> Result<String> {
        let prompt: Vec<_> = messages.iter().map(|message| str_or_empty(&message["content"])).collect();
        let prompt = estimate(&prompt.join("\n"));
        let tokens = || self.tokens.lock().unwrap_or_else(PoisonError::into_inner);
        {
            let tokens = tokens();
            let used = tokens.count.total;
            if tokens.limit > 0 && (used >= tokens.limit || used + prompt > tokens.limit) {
                return Err(Error::new(OVER_BUDGET, phase));
            }
        }
        // 每次请求单独一份诊断，用完从里面取用量；不能和别的线程混在一起。
        let to = &self.to.to;
        let settings = RunSettings {
            provider_family: "refine".into(),
            model: to.model.clone(),
            base_url: to.base_url.clone(),
            workers: 1,
            batch_size: 0,
            classify_batch_size: 0,
        };
        let diagnostics = RunDiagnostics::new(settings, None);
        let style = Style { sort_keys: true, ..Style::utf8(None) };
        let digest = sha256(to_string(&array![phase, messages.to_vec()], &style));
        let answer = self.client.scoped(&format!("refine_{phase}"), vec![digest].into(), |unit| {
            self.client.request(&Call {
                messages,
                api_key: &to.api_key,
                model: &to.model,
                base_url: &to.base_url,
                temperature: 0.0,
                format: Some(&object! { "type" => "json_object" }),
                timeout_s: 180,
                label: &format!("refine-{phase}"),
                max_attempts: Some(2),
                protocol: &self.to.protocol,
                thinking: &self.to.thinking,
                diagnostics: Some(&diagnostics),
                unit,
            })
        })?;
        let summary = Value::from(diagnostics.build_summary());
        let usage = &summary["token_usage"];
        let [prompt_tokens, completion, total] =
            ["prompt_tokens", "completion_tokens", "total_tokens"].map(|key| usage[key].as_i64().unwrap_or(0));
        tokens().record(phase, prompt, &answer, (total != 0).then_some((prompt_tokens, completion, total)));
        Ok(answer)
    }

    /// 按批发，结果按原来的次序。预算用完以后的批不再发，也算预算用完。每批完了（成没成都算）叫一次 `done(完了几批)`。
    pub fn request_all(
        &self, phase: &str, batches: &[[Value; 2]], workers: usize, mut done: impl FnMut(usize) -> Result<()>,
    ) -> Result<Vec<Result<String>>> {
        if workers > 1 && batches.len() > 1 {
            let mut count = 0;
            return in_parallel(batches, workers, |_, messages| self.request(phase, messages), |_, _| {
                count += 1;
                done(count)
            });
        }
        let mut answers = Vec::with_capacity(batches.len());
        for messages in batches {
            answers.push(self.request(phase, messages));
            done(answers.len())?;
            if matches!(answers.last(), Some(Err(error)) if is_over_budget(error)) {
                answers.resize_with(batches.len(), || Err(Error::new(OVER_BUDGET, phase)));
                break;
            }
        }
        Ok(answers)
    }
}
