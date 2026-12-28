//! 检查服务的客户端：用 sh 写的假服务测，协议和 `rpr-math-check.js` 一样；有真引擎时再跑一遍真实例子。
#![cfg(unix)]
use retainpdf_math::render_check::*;
use retainpdf_math::render_prep::prepare_formula_for_render;
use std::path::{Path, PathBuf};
use std::time::Duration;

/// tex 里有 BAD 就报错，有 CRASH 就退出，有 HANG 就不回。收到的每行记进日志。
const FAKE: &str = r#"
echo '{"ready": true, "engine": "fake"}'
id=0
while read -r line; do
  id=$((id + 1))
  echo "$line" >> "$1"
  case "$line" in
    *CRASH*) exit 1;;
    *HANG*) exec sleep 5;;
    *BAD*) echo "{\"id\": $id, \"ok\": false, \"error\": \"fake error\"}";;
    *) echo "{\"id\": $id, \"ok\": true}";;
  esac
done
"#;

fn fake(name: &str, script: &str) -> (NodeRenderer, PathBuf) {
    let log = std::env::temp_dir().join(format!("retainpdf-math-{}-{name}.log", std::process::id()));
    _ = std::fs::remove_file(&log);
    let args = ["-c", script, "sh", log.to_str().unwrap()].map(String::from).to_vec();
    (NodeRenderer::new(Some(CheckCommand { program: "/bin/sh".into(), args, env: Vec::new() })), log)
}

fn inline(tex: &[&str]) -> Vec<Formula> {
    tex.iter().map(|tex| (tex.to_string(), false)).collect()
}

fn blamed(source: &str, translated: &str, renderer: &NodeRenderer) -> Option<Vec<String>> {
    let found = unrenderable_formulas(source, translated, renderer).unwrap()?;
    Some(found.into_iter().map(|item| item.tex).collect())
}

fn asked(log: &Path) -> usize {
    std::fs::read_to_string(log).map_or(0, |text| text.lines().count())
}

#[test]
fn results_follow_the_request_order_and_are_cached() {
    let (renderer, log) = fake("order", FAKE);
    let results = renderer.check(&inline(&["a", "BAD x", "a"])).unwrap();
    let seen: Vec<_> = results.iter().map(|item| (item.tex.as_str(), item.ok, item.error.as_str())).collect();
    assert_eq!(seen, [("a", true, ""), ("BAD x", false, "fake error"), ("a", true, "")]);
    renderer.check(&inline(&["a", "b"])).unwrap();
    assert_eq!(asked(&log), 3, "已经问过的公式不再问");
    _ = std::fs::remove_file(log);
}

#[test]
fn formulas_broken_in_the_source_are_not_blamed_on_the_model() {
    let (renderer, log) = fake("blame", FAKE);
    let source = "原文 $BAD ocr$ 和 $y$";
    assert_eq!(blamed(source, "译文 $BAD ocr$、$BAD new$ 和 $y$", &renderer).unwrap(), ["BAD new"]);
    assert_eq!(blamed(source, "没有公式", &renderer).unwrap(), [""; 0]);
    _ = std::fs::remove_file(log);
}

#[test]
fn an_unusable_service_turns_the_check_off_instead_of_failing() {
    for (name, script, tex, reason) in [
        ("dead", "exit 3", "x", "检查服务意外退出"),
        ("not-ready", "echo '{\"ready\": false}'; cat", "x", "检查服务没有就绪：{'ready': False}"),
        ("wrong-id", "echo '{\"ready\": 1}'; echo '{\"id\": 7}'; cat", "x", "检查服务回复错位：期待 1，收到 7"),
        ("crash", FAKE, "CRASH now", "检查服务意外退出"),
    ] {
        let (renderer, log) = fake(name, script);
        assert_eq!(renderer.check(&inline(&[tex])), None);
        assert_eq!(renderer.disabled_reason().as_deref(), Some(reason));
        assert_eq!(renderer.check(&inline(&["y"])), None, "关掉以后不再尝试");
        assert_eq!(blamed("", "$z$", &renderer), None);
        _ = std::fs::remove_file(log);
    }
}

#[test]
fn a_hung_service_times_out() {
    let (mut renderer, log) = fake("hang", FAKE);
    renderer.reply_timeout = Duration::from_millis(300);
    assert_eq!(renderer.check(&inline(&["HANG"])), None);
    assert!(renderer.disabled_reason().unwrap().contains("没有回应"));
    _ = std::fs::remove_file(log);
}

#[test]
fn with_the_real_engine() {
    let Ok(command) = CheckCommand::from_env() else { return };
    let renderer = NodeRenderer::new(Some(command));
    let Some(results) = renderer.check(&inline(&[r"\rho_{s}(\mathbf{r}})", r"\mathrm{H_aC_aH_b}", r"\frac{a}{b}"])) else {
        return;
    };
    assert_eq!(results.iter().map(|item| item.ok).collect::<Vec<_>>(), [false, true, true]);
    assert!(results[0].error.to_lowercase().contains("brace"));
    // OCR 写坏的上下标：原样排不出来，改写以后排得出来
    for tex in [r"\mathbf{F}_1_* = -\mathbf{g}(\mathbf{x}_l^{1*})", "x^2^3", "x_1^2_3"] {
        let fixed = prepare_formula_for_render(tex, false).unwrap().0;
        let results = renderer.check(&inline(&[tex, &fixed])).unwrap();
        assert_eq!((results[0].ok, results[1].ok), (false, true), "{tex}: {}", results[1].error);
    }
}
