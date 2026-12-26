//! 任务节点里不用任务运行时的部分：参数、用哪套设置。交、挂起、取消走真接口的在 rust_api 的 `api_tests/ai_control_jobs.rs`。

use super::*;
use retainpdf_core::models::request::CreateJobInput;
use retainpdf_data::db::Db;

struct Library {
    root: std::path::PathBuf,
    db: Db,
}

impl Library {
    fn new() -> Self {
        let root = std::env::temp_dir().join(format!("retainpdf-control-jobs-{:016x}", fastrand::u64(..)));
        std::fs::create_dir_all(root.join("data")).unwrap();
        let db = Db::new(root.join("db.sqlite"), root.join("data"));
        db.init().unwrap();
        Self { root, db }
    }

    fn deps(&self) -> LibraryDeps<'_> {
        LibraryDeps {
            db: &self.db,
            data_root: &self.root,
            output_root: &self.root,
            downloads_dir: &self.root,
            scripts_dir: &self.root,
            python_bin: "python3",
            pipeline_command: "retainpdf-pipeline",
        }
    }

    fn settings(&self, lines: &[(&str, &str)]) -> Settings {
        let home = retainpdf_config::ConfigHome::at(self.root.join("home"));
        for (key, value) in lines {
            home.set(key, value).unwrap();
        }
        home.settings().unwrap()
    }
}

impl Drop for Library {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.root);
    }
}

fn job(status: JobStatusKind, configure: impl FnOnce(&mut CreateJobInput)) -> JobSnapshot {
    let mut input = CreateJobInput::default();
    configure(&mut input);
    let mut job = JobSnapshot::new("job-last".into(), input, vec![]);
    job.status = status;
    job
}

fn options(pages: &[u32]) -> TranslateOptions {
    TranslateOptions { pages: pages.to_vec(), engine: Some("legacy".into()), ..Default::default() }
}

#[test]
fn the_config_file_wins_over_the_last_job() {
    let library = Library::new();
    let settings = library.settings(&[("translation.provider", "deepseek"), ("providers.deepseek.api_key", "sk-config-0000")]);
    let last = [job(JobStatusKind::Succeeded, |input| input.translation.subscription = true)];
    let connection = connection(&library.deps(), Some(&settings), &last, &options(&[2, 3])).unwrap();
    assert!(!connection.subscription);
    assert_eq!(connection.translation["api_key"], "sk-config-0000");
    assert_eq!(connection.translation["page_ranges"], json!([2, 3]));
    assert!(!connection.note.contains("sk-config"), "{}", connection.note);
}

#[test]
fn without_a_configured_key_the_last_usable_job_decides() {
    let library = Library::new();
    let deps = library.deps();
    // 配置文件在、没填密钥：和没有一样
    let settings = library.settings(&[("translation.provider", "deepseek")]);
    let error = connection(&deps, Some(&settings), &[], &options(&[1])).unwrap_err();
    assert!(error.contains("retainpdf setup") && error.contains("不要让用户把密钥发给你"), "{error}");

    // 凭据已经从凭据库删掉的那个任务跳过
    let gone = job(JobStatusKind::Succeeded, |input| {
        input.translation.credential_ref = "cred-gone".into();
        input.translation.model = "m".into();
        input.translation.base_url = "https://api.example.com/v1".into();
    });
    assert!(connection(&deps, None, std::slice::from_ref(&gone), &options(&[1])).is_err());

    let subscribed = job(JobStatusKind::Failed, |input| input.translation.subscription = true);
    let jobs = [gone, subscribed];
    let found = connection(&deps, None, &jobs, &options(&[1])).unwrap();
    assert!(found.subscription);
    assert_eq!(found.translation["subscription"], true);
    assert!(found.translation.get("model").is_none());
    // 订阅的模型不能由 AI 定
    let with_model = TranslateOptions { model: Some("other".into()), ..options(&[1]) };
    assert!(connection(&deps, None, &jobs, &with_model).unwrap_err().contains("订阅"));
}

#[test]
fn which_pages_a_running_job_is_on() {
    assert_eq!(chosen_pages(&job(JobStatusKind::Running, |_| {})), None);
    assert_eq!(chosen_pages(&job(JobStatusKind::Running, |input| input.translation.page_ranges = vec![3, 4])), Some(vec![3, 4]));
    assert_eq!(chosen_pages(&job(JobStatusKind::Running, |input| input.ocr.page_ranges = "5-6".into())), Some(vec![5, 6]));
}

#[test]
fn glossary_terms_are_checked() {
    let entries = glossary_entries(&json!({"glossary": [{"source": " band gap ", "target": "带隙"}]})).unwrap();
    let term = |source: &str, target: &str| json!({"source": source, "target": target, "note": "", "match_mode": "case_insensitive"});
    assert_eq!(entries, [term("band gap", "带隙"), term("band gaps", "带隙")]);
    assert!(glossary_entries(&json!({"glossary": [{"source": "x"}]})).is_err());
    assert!(glossary_entries(&json!({"glossary": [{"source": "x", "target": "y", "zh": "z"}]})).is_err());
    assert!(glossary_entries(&json!({"glossary": "x=y"})).is_err());
}

/// 「annotator 保留英文」：译法就是原文的标成「保留」（换占位、原样放回），正文里的复数 annotators 也算。
#[test]
fn words_to_keep_in_english_are_locked_with_their_plural() {
    let entries = |glossary: Value| glossary_entries(&json!({"glossary": glossary})).unwrap();
    let kept = |word: &str| json!({"source": word, "target": word, "note": "", "level": "preserve", "match_mode": "case_insensitive"});
    assert_eq!(entries(json!([{"source": "annotator", "target": "annotator"}])), [kept("annotator"), kept("annotators")]);
    // 有大写的照原样比（IT 不能碰上 it），也不猜复数；已经是复数、不是英文的不加
    assert_eq!(entries(json!([{"source": "IT", "target": "IT"}])), [json!({"source": "IT", "target": "IT", "note": "", "level": "preserve"})]);
    assert_eq!(entries(json!([{"source": "logits", "target": "logits"}])), [kept("logits")]);
    assert_eq!(entries(json!([{"source": "带隙", "target": "能隙"}])), [json!({"source": "带隙", "target": "能隙", "note": ""})]);
    // 用户另给了复数的译法就用用户的
    let both = entries(json!([{"source": "agent", "target": "智能体"}, {"source": "agents", "target": "多个智能体"}]));
    assert_eq!(both.iter().map(|entry| entry["target"].as_str().unwrap()).collect::<Vec<_>>(), ["智能体", "多个智能体"]);
}
