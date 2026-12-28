//! 一本书从通读翻到审校：`runs.jsonl` 一行一本，照 Python 版录的（`tools/record_runs.py`），比发出的请求、每块的译文、
//! 断点目录里的每个文件；停下来的接着跑。请求、大的结果只记 sha256 的头 16 位。
//!
//! 有意改了行为就 `UPDATE_RUNS=1 cargo test -p retainpdf-translation-agent --test runs` 重写答案，看 diff 只该有预期的。
//! 重写时第几个请求就给录下的第几个回答，不看问的是什么；请求多出来了就再给一遍最后那个。
#[allow(dead_code)]
#[path = "../examples/translation_replay.rs"]
mod replay;

use retainpdf_json::{array, parse, to_string, Object, Style, Value};
use retainpdf_py::hash::sha256_hex;
use retainpdf_regex::{regex, Lenient};
use std::path::Path;
use std::sync::Mutex;

fn show(value: &Value) -> String {
    to_string(value, &Style::utf8(None))
}

fn digest(text: &str) -> String {
    sha256_hex(text.as_bytes())[..16].into()
}

/// 断点目录里各文件的摘要；时间、用时不算。
fn files(root: &Path, dir: &Path, out: &mut Vec<(String, String)>) {
    for path in std::fs::read_dir(dir).unwrap().map(|entry| entry.unwrap().path()) {
        if path.is_dir() {
            files(root, &path, out);
            continue;
        }
        let text = std::fs::read_to_string(&path).unwrap();
        let text = regex!(r#""ts": [\d.]+"#).swap(r#""ts": 0"#, &text);
        let text = regex!(r#""latency_ms": \d+"#).swap(r#""latency_ms": 0"#, &text);
        out.push((path.strip_prefix(root).unwrap().to_string_lossy().replace('\\', "/"), digest(&text)));
    }
}

/// 跑一趟，返回同一个样子的 `replies`、`expected`。
fn leg(case: &Object, root: &Path, replies: &[Value], is_update: bool) -> Value {
    let mut case = case.clone();
    case.insert("state_dir", &*root.join("state").to_string_lossy());
    case.insert("cache_dir", &*root.join("cache").to_string_lossy());
    let asked = Mutex::new(Vec::new());
    let mut done = replay::run(&case.into(), |body| {
        let mut asked = asked.lock().unwrap();
        let key = digest(&show(body));
        let known = replies.get(asked.len()).or(replies.last().filter(|_| is_update)).unwrap_or(&Value::Null);
        assert!(is_update || known[0].as_str() == Some(&key), "第 {} 个请求和录的不一样：{}", asked.len() + 1, show(body));
        asked.push(array![key, known[1].clone()]);
        replay::recorded(&known[1])
    });
    let glossary = done.get("outcome").map(|outcome| digest(&show(&outcome["glossary"])));
    done.get_mut("outcome").and_then(Value::as_object_mut).unwrap().insert("glossary", glossary.unwrap());
    for page in done.get_mut("pages").and_then(Value::as_array_mut).unwrap() {
        let brief = |block: &Value| array![block["id"].clone(), block["status"].clone(), block["translation"].clone(), digest(&show(block))];
        let blocks: Value = page[2].as_array().unwrap().iter().map(brief).collect();
        page.as_array_mut().unwrap()[2] = blocks;
    }
    let mut found = Vec::new();
    files(root, &root.join("state"), &mut found);
    found.sort();
    done.insert("files", found.into_iter().collect::<Object>());
    let replies = asked.into_inner().unwrap();
    [("replies", Value::from(replies)), ("expected", done.into())].into_iter().collect::<Object>().into()
}

#[test]
fn whole_books_come_out_as_recorded() {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/tests/runs.jsonl");
    let is_update = std::env::var_os("UPDATE_RUNS").is_some();
    let (mut lines, mut wrong) = (String::new(), String::new());
    for (at, line) in std::fs::read_to_string(path).unwrap().lines().enumerate() {
        let mut case = parse(line).unwrap().as_object().unwrap().clone();
        let root = std::env::temp_dir().join(format!("retainpdf-runs-{}-{at}", std::process::id()));
        _ = std::fs::remove_dir_all(&root);
        let mut legs = Vec::new();
        for recorded in case.get("legs").and_then(Value::as_array).unwrap() {
            let found = leg(&case, &root, recorded["replies"].as_array().unwrap(), is_update);
            for key in ["outcome", "usage", "pages", "files"] {
                let (expected, found) = (&recorded["expected"][key], &found["expected"][key]);
                if key == "files" && !is_update {
                    let is_same = |(name, digest): &(&str, &Value)| expected[*name] == **digest;
                    let found = found.as_object().unwrap();
                    let changed: Vec<_> = found.iter().filter(|file| !is_same(file)).map(|(name, _)| name).collect();
                    if !changed.is_empty() || found.len() != expected.as_object().unwrap().len() {
                        wrong += &format!("\n{} 的文件不一样：{changed:?}", show(&case.get("name").unwrap().clone()));
                    }
                } else if !is_update && expected != found {
                    let (expected, found) = (show(expected), show(found));
                    let same = found.chars().zip(expected.chars()).take_while(|(a, b)| a == b).count();
                    let near = |text: &str| text.chars().skip(same.saturating_sub(60)).take(260).collect::<String>();
                    wrong += &format!("\n{} 的 {key}\n  应是 …{}\n  得到 …{}", show(case.get("name").unwrap()), near(&expected), near(&found));
                }
            }
            legs.push(found);
        }
        std::fs::remove_dir_all(root).unwrap();
        case.insert("legs", legs);
        lines += &(show(&case.into()) + "\n");
    }
    if is_update {
        std::fs::write(path, lines).unwrap();
    }
    assert!(wrong.is_empty(), "{wrong}");
}
