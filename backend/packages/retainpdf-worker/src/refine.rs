//! 渲染前的精修：挑错、定点修改，写回译文。出什么错都只记一行，照样渲染。
use crate::say;
use retainpdf_http::ModelHttp;
use retainpdf_json::Value;
use retainpdf_model_client::{Client, ExecutorRoute, Settings};
use retainpdf_py::Py;
use retainpdf_render::stage::Spec;
use retainpdf_stage_base::events::Events;
use retainpdf_stage_base::usage::Ledger;
use retainpdf_translation_refine::refine::{self, Config, Mode};
use std::sync::Arc;

/// 审校没单独配的项用翻译的这几样。
const MODEL_FIELDS: [&str; 5] = ["model", "base_url", "credential_ref", "api_protocol", "thinking"];

/// `params.refine` 没开、学习版（换进去的英文词会当成漏翻）不做。
pub fn run(spec: &Spec, params: &Value, events: &Events) {
    if spec.is_study() || params["refine"].as_object().is_none() {
        return;
    }
    let mut config = params["refine"].clone();
    let filled = MODEL_FIELDS.iter().try_for_each(|key| config.set(key, params[*key].clone()));
    let config = Config::read(&config);
    if config.mode == Mode::Off {
        return;
    }
    let executor = match filled.map_err(Into::into).and_then(|()| ExecutorRoute::from_env()) {
        Ok(executor) => executor,
        Err(error) => return say(&format!("refine: skipped after error {}: {error}", error.kind())),
    };
    let client = Client::new(Arc::new(ModelHttp::keep_alive()), Settings::from_env())
        .with_events(events.clone())
        .with_ledger(Ledger::from_env())
        .with_executor(executor);
    refine::run(&client, events, &spec.job_root, spec.translations_dir(), &config);
}
