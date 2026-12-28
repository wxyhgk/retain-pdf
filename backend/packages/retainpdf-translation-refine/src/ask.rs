//! 向翻译模型发请求时各处都一样的部分。
use retainpdf_json::{object, to_string, Style, Value};
use retainpdf_model_client::{Call, Result};
use retainpdf_translation_core::hash::sha256_json;
use retainpdf_translation_workflow::engine::Plan;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Mutex;

/// 单子里写内容、温度、格式这些；连接和记账这里填。`kind`、`identities` 每次运行都要一样，执行器靠它认出问过的请求。
pub(crate) fn ask(plan: &Plan, kind: &str, identities: Vec<String>, call: Call) -> Result<String> {
    let (client, to) = (plan.shared.client, &plan.request.translator);
    client.scoped(kind, identities.into(), |unit| {
        client.request(&Call {
            model: &to.model,
            base_url: &to.base_url,
            api_key: &to.api_key,
            diagnostics: Some(&plan.diagnostics),
            unit,
            ..call
        })
    })
}

pub(crate) fn messages(system: &str, user: &Value) -> [Value; 2] {
    let user = to_string(user, &Style::utf8(None));
    [object! { "role" => "system", "content" => system }, object! { "role" => "user", "content" => user }]
}

/// 请求内容的指纹：提示词的版本、模型、消息有一样变了就算新的请求。
pub(crate) fn request_digest(prompt_version: &str, model: &str, messages: &[Value]) -> String {
    sha256_json(&object! { "prompt_version" => prompt_version, "model" => model, "messages" => messages.to_vec() })
}

/// 几个线程一起做，结果按原来的次序。一件没做成不影响别的。
pub(crate) fn in_parallel<T: Sync, R: Send>(jobs: &[T], workers: usize, work: impl Fn(usize, &T) -> R + Sync) -> Vec<R> {
    if workers <= 1 || jobs.len() <= 1 {
        return jobs.iter().enumerate().map(|(at, job)| work(at, job)).collect();
    }
    let next = AtomicUsize::new(0);
    let results: Vec<_> = jobs.iter().map(|_| Mutex::new(None)).collect();
    std::thread::scope(|scope| {
        for _ in 0..workers.min(jobs.len()) {
            scope.spawn(|| loop {
                let at = next.fetch_add(1, Ordering::Relaxed);
                let Some(job) = jobs.get(at) else { break };
                let result = work(at, job);
                *results[at].lock().unwrap() = Some(result);
            });
        }
    });
    results.into_iter().map(|result| result.into_inner().unwrap().expect("每件都做了")).collect()
}
