//! 领域识别：缓存、超时、读不懂的回答。共用缓存的位置是进程级的环境变量，所以只有一条测试。
mod common;

use common::{chat, client, Reply};
use retainpdf_model_client::{infer_domain_context, Client, Infer, Settings};
use retainpdf_net::{Cancel, Failure, Http, Request, Response};
use std::sync::Arc;
use std::time::Duration;

/// 一直不回。
struct Stuck;

impl Http for Stuck {
    fn send(&self, _: &Request, _: &Cancel) -> Result<Response, Failure> {
        std::thread::sleep(Duration::from_secs(9));
        Err(Failure::ReadTimeout)
    }
}

#[test]
fn a_document_is_asked_about_once() {
    let root = std::env::temp_dir().join(format!("retainpdf-model-client-domain-{}", std::process::id()));
    _ = std::fs::remove_dir_all(&root);
    std::env::set_var("OUTPUT_ROOT", &root);
    let how = |name: &str| Infer { model: "m".into(), base_url: "https://x.example/v1".into(), output_dir: Some(root.join(name)), ..Infer::default() };
    let answer = r#"{"domain":"物理","summary":"讲 $\beta$","translation_guidance":""}"#;
    let ours = |replies: Vec<Reply>| {
        let (client, http, _) = client(replies);
        (Arc::new(client), http)
    };

    let (client, http) = ours(vec![chat(answer)]);
    let first = infer_domain_context(&client, "preview", &how("a")).unwrap();
    assert_eq!(first.get("summary").and_then(|it| it.as_str()), Some("讲 $\\beta$"));
    // 同一个任务、别的任务都不再问
    assert_eq!(infer_domain_context(&client, " preview ", &how("a")).unwrap(), first);
    assert_eq!(infer_domain_context(&client, "preview", &how("b")).unwrap(), first);
    assert_eq!(http.count(), 1);

    let (client, _) = ours(vec![chat("什么也不是")]);
    infer_domain_context(&client, "other", &how("c")).unwrap_err();
    assert_eq!(std::fs::read_to_string(root.join("c/domain-context.raw.txt")).unwrap(), "什么也不是");

    let settings = Settings { domain_timeout: Duration::from_millis(30), ..Settings::default() };
    let stuck = Arc::new(Client::new(Arc::new(Stuck), settings));
    assert_eq!(infer_domain_context(&stuck, "slow", &how("d")).unwrap().get("domain").and_then(|it| it.as_str()), Some(""));
    std::fs::remove_dir_all(&root).unwrap();
}
