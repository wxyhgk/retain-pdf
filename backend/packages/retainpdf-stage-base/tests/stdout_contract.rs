//! 标准输出契约（`backend/contracts/pipeline-stdout.v1.schema.json`）发出的那一侧：契约里的每样东西 worker 真的在打。
//! 收的那一侧在 `retainpdf-runner` 的 `stdout_parser/contract_lock.rs`。改协议先改契约，再改两边。
use retainpdf_json::Value;
use std::path::{Path, PathBuf};

/// 往标准输出打东西的 worker。
const WORKERS: [&str; 7] =
    ["stage-base", "ocr", "normalize", "translate", "translation-workflow", "render", "worker"];
/// 只有删掉的 Python 直跑、Python 渲染打过；收的一侧还认，契约里留着。
const NO_LONGER_EMITTED: [&str; 5] = ["batch_id", "full_zip_url", "upload done: ", ": state=", "save time"];

fn packages() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("..")
}

fn contract() -> Value {
    let path = packages().join("../contracts/pipeline-stdout.v1.schema.json");
    retainpdf_json::parse(&std::fs::read_to_string(path).unwrap()).unwrap()
}

fn source(path: &str) -> String {
    std::fs::read_to_string(packages().join(path)).unwrap_or_else(|error| panic!("{path}: {error}"))
}

fn add_sources(dir: &Path, sources: &mut Vec<String>) {
    for path in std::fs::read_dir(dir).unwrap().map(|entry| entry.unwrap().path()) {
        let name = path.file_name().unwrap().to_str().unwrap();
        if path.is_dir() {
            add_sources(&path, sources);
        } else if name.ends_with(".rs") && !name.ends_with("tests.rs") && name != "contracts.rs" {
            let text = std::fs::read_to_string(&path).unwrap();
            sources.push(text.split("#[cfg(test)]\nmod ").next().unwrap().to_owned());
        }
    }
}

fn worker_sources() -> Vec<String> {
    let mut sources = Vec::new();
    for worker in WORKERS {
        add_sources(&packages().join(format!("retainpdf-{worker}/src")), &mut sources);
    }
    sources
}

fn keys(value: &Value) -> Vec<String> {
    value.as_object().unwrap().iter().map(|(key, _)| key.to_string()).collect()
}

fn strings(value: &Value) -> Vec<&str> {
    let list = value.as_array().unwrap();
    assert!(!list.is_empty());
    list.iter().map(|item| item.as_str().unwrap()).collect()
}

/// `contracts.rs` 里的（常量名，标签）。
fn labels() -> Vec<(String, String)> {
    let line = |line: &str| {
        let (name, value) = line.strip_prefix("pub const STDOUT_LABEL_")?.split_once(": &str = \"")?;
        Some((format!("STDOUT_LABEL_{name}"), value.strip_suffix("\";")?.to_owned()))
    };
    source("retainpdf-stage-base/src/contracts.rs").lines().filter_map(line).collect()
}

fn prints(sources: &[String], label: &str) -> bool {
    sources.iter().any(|text| text.contains(&format!("\"{label}: ")) || text.contains(&format!("(\"{label}\", ")))
}

#[test]
fn labels_are_all_in_the_contract() {
    let contract = contract();
    let known = [keys(&contract["artifact_labels"]), keys(&contract["emit_only_labels"])].concat();
    let labels = labels();
    assert!(labels.len() > 5, "没从 contracts.rs 读出标签");
    for (name, label) in labels {
        assert!(known.contains(&label), "{name} 的 {label} 不在契约里");
    }
}

#[test]
fn every_label_and_metric_is_printed_somewhere() {
    let (contract, sources, constants) = (contract(), worker_sources(), labels());
    let is_dropped = |text: &str| NO_LONGER_EMITTED.contains(&text);
    for label in keys(&contract["artifact_labels"]).iter().filter(|label| !is_dropped(label)) {
        let constant = constants.iter().find(|(_, value)| value == label).map(|(name, _)| name);
        let by_constant = constant.is_some_and(|name| sources.iter().any(|text| text.contains(name)));
        assert!(by_constant || prints(&sources, label), "契约标签 {label} 没有 worker 在打；改名、删除要同步契约和收的一侧");
    }
    for metric in contract["metric_lines"].as_array().unwrap() {
        let prefix = metric["example"].as_str().unwrap().split(':').next().unwrap();
        assert!(is_dropped(prefix) || prints(&sources, prefix), "指标行 {prefix} 没有 worker 在打");
    }
    for rule in contract["stage_prefix_rules"].as_array().unwrap() {
        let prefix = rule["prefix"].as_str().unwrap();
        assert!(is_dropped(prefix) || sources.iter().any(|text| text.contains(&format!("\"{prefix}"))), "{prefix}");
    }
}

#[test]
fn published_artifact_keys_are_in_the_contract() {
    let contract = contract();
    let event = &contract["artifact_event"];
    let mut known = keys(&event["emit_only_keys"]);
    for (key, aliases) in event["artifact_keys"].as_object().unwrap().iter() {
        known.push(key.to_string());
        known.extend(aliases.as_array().unwrap().iter().map(|alias| alias.as_str().unwrap().to_owned()));
    }
    let mut used = 0;
    for text in worker_sources() {
        for call in ["artifact_published(\"", "publish(\""] {
            for (at, _) in text.match_indices(call) {
                let key = text[at + call.len()..].split('"').next().unwrap();
                assert!(known.iter().any(|name| name == key), "发布了契约之外的产物 {key}");
                used += 1;
            }
        }
    }
    assert!(used > 3, "没扫到发布产物的调用");
}

#[test]
fn events_carry_every_required_field() {
    let contract = contract();
    let has = |text: &str, names: &[&str]| {
        for name in names {
            assert!(text.contains(&format!("\"{name}\"")), "没有 {name}");
        }
    };
    let checkpoint = source("retainpdf-translation-workflow/src/checkpoint/mod.rs");
    has(&checkpoint, &[contract["checkpoint_event"]["event_type"].as_str().unwrap()]);
    has(&checkpoint, &strings(&contract["checkpoint_event"]["required_payload_fields"]));

    let stage = &contract["stage_observation_event"];
    let events = source("retainpdf-stage-base/src/events.rs");
    has(&events, &[stage["schema"].as_str().unwrap()]);
    has(&events, &strings(&stage["event_types"]));
    has(&events, &strings(&stage["required_fields"]));

    let wait = &stage["upstream_wait"];
    has(&events, &[wait["payload_key"].as_str().unwrap(), wait["transition_key"].as_str().unwrap()]);
    has(&events, &strings(&wait["transitions"]));
    has(&source("retainpdf-stage-base/src/upstream_wait.rs"), &strings(&wait["fields"]));
    let example = retainpdf_json::parse(wait["example"].as_str().unwrap()).unwrap();
    let mut shown = keys(&example["payload"]["upstream_wait"]);
    let mut fields = strings(&wait["fields"]);
    shown.sort();
    fields.sort();
    assert_eq!(shown, fields);
}
