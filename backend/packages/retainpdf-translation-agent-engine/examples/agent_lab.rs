//! 翻译 agent 的评测（`backend/pipeline/devtools/agent_lab`）用：标准输入一行 JSON 是整本书，翻完的结果是标准输出最后一行。
//! 只接 Anthropic；Key 读环境变量 `ANTHROPIC_API_KEY`。
#[allow(dead_code)]
#[path = "../../retainpdf-translation-agent/examples/translation_replay.rs"]
mod replay;

use replay::{page, text};
use retainpdf_http::ModelHttp;
use retainpdf_json::{object, parse, to_string, Object, Style, Value};
use retainpdf_model_client::{Client, Settings};
use retainpdf_translation_agent::{glossary_from_entries, Agent, Call, DocumentRun, Options, Structure, Usage, DEFAULT_MODEL, PROMPT_VERSION};
use retainpdf_translation_agent_engine::connect;
use retainpdf_translation_workflow::engine::Endpoint;
use std::sync::Arc;

type Failure = Box<dyn std::error::Error>;

fn call(it: &Call) -> Value {
    object! {
        "label" => &*it.label, "key" => &*it.key, "role" => it.role, "model" => &*it.model,
        "cached" => it.is_cached, "latency_ms" => it.latency_ms, "usage" => it.usage.clone(),
    }
}

fn run(input: &Value) -> Result<Value, Failure> {
    let model = Some(text(input, "model")).filter(|model| !model.is_empty()).unwrap_or(DEFAULT_MODEL.into());
    let api_key = std::env::var("ANTHROPIC_API_KEY").map_err(|_| "ANTHROPIC_API_KEY is not set")?;
    let endpoint = Endpoint { model: model.clone(), base_url: text(input, "base_url"), api_key };
    let client = Client::new(Arc::new(ModelHttp::keep_alive()), Settings::from_env());
    let connection = connect(&client, &endpoint, None)?;
    let mut agent = Agent::new(Options {
        model: model.clone(),
        reviewer_model: None,
        send: Box::new(|body| connection.send(body)),
        cache_dir: Some(text(input, "cache_dir").into()),
        effort: input["effort"].as_str().map(str::to_owned),
        instructions: String::new(),
    });
    let document = DocumentRun {
        state_dir: text(input, "state_dir").into(),
        glossary: glossary_from_entries(input["glossary"].as_array().unwrap_or(&[]), ""),
        structure: if input["structure"].as_str() == Some("section") { Structure::Section } else { Structure::Page },
    };
    let pages = input["pages"].as_array().unwrap_or(&[]).iter().map(page).collect();
    let mut blocks = Object::new();
    let outcome = document.run(&mut agent, pages, &mut |done| {
        for block in done.results.iter() {
            blocks.insert(&*block.id, block.to_json());
        }
        Ok(())
    })?;
    let Usage { requests, cached, input_tokens, output_tokens, latency_ms } = agent.usage;
    Ok(object! {
        "model" => model,
        "prompt_version" => PROMPT_VERSION,
        "status" => if outcome.stopped.is_some() { "stopped" } else { "done" },
        "stop_reason" => outcome.stopped.as_ref().map_or("", |(stop, _)| stop.reason()),
        "stop_message" => outcome.stopped.as_ref().map_or("", |(_, message)| message),
        "glossary" => outcome.glossary.to_json(),
        "blocks" => blocks,
        "calls" => agent.calls.iter().map(call).collect::<Value>(),
        "usage" => object! {
            "requests" => requests, "cached" => cached, "input_tokens" => input_tokens,
            "output_tokens" => output_tokens, "latency_ms" => latency_ms,
        },
    })
}

fn main() -> Result<(), Failure> {
    let input = parse(&std::io::read_to_string(std::io::stdin())?)?;
    println!("{}", to_string(&run(&input)?, &Style::utf8(None)));
    Ok(())
}
