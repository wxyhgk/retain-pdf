//! 按名字调这个包的函数，`tests/python_cases.rs` 用它的分发。直接运行时标准输入每行 `[函数组, 参数…]`，每行回结果；报错回 `{"error": [类型, 文字]}`。
//! 第一个命令行参数是放临时文件的目录。
use retainpdf_json::{array, object, to_string, Object, Style, Value};
use retainpdf_py::{Error, Py, Result};
use retainpdf_stage_base::error::ErrorInfo;
use retainpdf_translation_core::orchestration::{annotate_abstract_translation_groups, annotate_payload_layout_zones};
use retainpdf_translation_core::payload::flat;
use retainpdf_translation_core::terms::glossary_from_values;
use retainpdf_translation_core::{ItemsByPage, Pages};
use retainpdf_translation_services::continuation::{
    annotate_continuations, review_continuations, ContinuationReview, ContinuationSummary, Decisions, PairBatch,
};
use retainpdf_translation_services::context::annotate_context_windows;
use retainpdf_translation_services::finalization::{max_items, recover_untranslated, FinalRecovery, RecoveryRequest};
use retainpdf_translation_services::glossary_usage::{summarize_glossary_usage, GlossarySource};
use retainpdf_translation_services::qa;
use retainpdf_translation_services::review_report::build_translation_review;
use retainpdf_translation_services::results::{Duplicate, ResultApplier};
use retainpdf_translation_services::policy::{self, PolicyConfig};
use retainpdf_translation_services::validation::{self, Issue, Reviewer};
use std::fs;
use std::os::unix::fs::symlink;
use std::io::{self, BufRead, Write};
use std::path::Path;
use std::sync::Mutex;

fn result<T: Into<Value>, E: Into<Box<ErrorInfo>>>(value: Result<T, E>) -> Value {
    let error = |error: E| {
        let ErrorInfo { kind, message, .. } = *error.into();
        object! { "error" => array![kind, message] }
    };
    value.map_or_else(error, Into::into)
}

fn list(value: &Value) -> Vec<Value> {
    value.as_array().unwrap_or_default().to_vec()
}

fn text(value: &Value) -> &str {
    value.as_str().unwrap_or_default()
}

fn issues(found: Vec<Issue>) -> Value {
    found.iter().map(Issue::to_json).collect()
}

fn review(item: &Value, answer: &Value, glossary: &Value) -> Value {
    let glossary = glossary_from_values(&list(glossary));
    array![
        result(Reviewer::new(&glossary).review(item, answer).map(issues)),
        result(validation::must_translate(item)),
        result(validation::is_keep_origin(answer.field("decision").unwrap_or(&Value::Null))
            .and_then(|keeps| Ok(keeps && validation::should_reject_keep_origin(item, answer)?))),
    ]
}

fn leaks(source: &str, translated: &str) -> Value {
    array![
        result(validation::self_correction_leak(source, translated)),
        result(validation::text_after_self_correction(source, translated)),
        result(validation::looks_like_protocol_shell(translated)),
        result(validation::looks_like_english_prose(translated)),
        result(validation::review_placeholders("x", source, translated).map(issues)),
    ]
}

fn policies(page: &Value, skips_titles: bool) -> Value {
    let mut page = list(page);
    let config = PolicyConfig::new("sci", "", skips_titles, "", "");
    let done = result(policy::apply_translation_policies(&mut page, &config).map(|()| Value::Null));
    array![done, page]
}

fn config(options: &Value, data: &Value, domain: &Value) -> Value {
    let get = |key| text(&options[key]);
    let config = PolicyConfig::new(get("mode"), get("math_mode"), false, get("rule"), get("custom"));
    let infer = |_: &str| domain.as_object().cloned().ok_or_else(|| Error::runtime("x").into());
    let config = policy::build_book_policy(config, data, true, infer).expect("只有读文档会出错");
    array![
        config.to_json(), result(config.domain_guidance()), config.rule_guidance(), result(config.document_domain_guidance()),
        result(policy::ocr_preview_text(data)), config.math_guidance()
    ]
}

fn pages(value: &Value) -> Pages {
    list(value).into_iter().map(|page| (page[0].as_i64().expect("页码"), list(&page[1]))).collect()
}

fn unpages(book: Pages) -> Value {
    book.into_iter().map(|(page, items)| array![page, items]).collect()
}

/// 假模型：按两边原文的长短答连、不连、不答。
fn continuation(book: &Value, known: &Value, workers: usize, fails: bool) -> Value {
    let mut book = pages(book);
    let mut out = Vec::new();
    let done: Result<Value, Box<ErrorInfo>> = (|| {
        for items in book.values_mut() {
            annotate_payload_layout_zones(items)?;
        }
        annotate_abstract_translation_groups(&mut flat(&mut book))?;
        out.push(result(annotate_continuations(&mut flat(&mut book)).map(|count| count as i64)));
        let summary = ContinuationSummary::of(book.values().flatten())?;
        out.push(array![summary.joined() as i64, summary.provider_joined as i64, summary.rule_joined as i64, summary.candidates as i64]);
        let mut known: Decisions = list(known).iter().map(|d| ((text(&d[0]).into(), text(&d[1]).into()), d[2] == true.into())).collect();
        let asked = Mutex::new(Vec::new());
        let ask = |batch: &PairBatch| {
            let [system, user] = batch.messages();
            asked.lock().expect("没坏").push(array![batch.label.as_str(), system, user.as_str()]);
            if fails && batch.label.contains(" 2/") {
                return Err(Error::runtime("boom").into());
            }
            let user = retainpdf_json::parse(&user).expect("是 JSON");
            let length = |pair: &Value, key: &str| text(&pair[key]).chars().count();
            let kind = |pair: &Value| (length(pair, "prev_text") + length(pair, "next_text")) % 5;
            let answers = list(&user["pairs"]).into_iter().filter(|pair| kind(pair) < 4);
            Ok(answers.map(|pair| (text(&pair["pair_id"]).to_owned(), kind(&pair) < 2)).collect())
        };
        let (mut progress, mut saved) = (Vec::new(), 0);
        let review = ContinuationReview {
            ask: &ask,
            workers,
            on_progress: &mut |done, total| progress.push(array![done as i64, total as i64]),
            on_decided: &mut |_, _| Ok(()),
        };
        let reviewed = review_continuations(&mut book, &mut known, review, |_| {
            saved += 1;
            Ok(())
        });
        let mut asked = asked.into_inner().expect("没坏");
        asked.sort_by_key(|asked| asked[0].as_str().map(str::to_owned));
        let known: Value = known.iter().map(|((a, b), joins)| array![a.as_str(), b.as_str(), *joins]).collect();
        out.push(array![result(reviewed.map(|count| count as i64)), asked, progress, saved, known]);
        Ok(Value::Null)
    })();
    array![result(done), out, unpages(book)]
}

fn windows(book: &Value, mode: &str) -> Value {
    let mut book = pages(book);
    array![result(annotate_context_windows(&mut book, mode).map(|count| count as i64)), unpages(book)]
}

fn usage(glossary: &Value, book: &Value, options: &Value) -> Value {
    let source = GlossarySource {
        id: text(&options[0]), name: "名字", resource_entries: 3, inline_entries: options[1].as_i64().unwrap_or(0), overridden_entries: -1,
    };
    result(summarize_glossary_usage(&glossary_from_values(&list(glossary)), &pages(book), source))
}

fn by_page(items: &ItemsByPage) -> Value {
    items.iter().map(|(page, ids)| array![*page, ids.iter().map(String::as_str).collect::<Value>()]).collect()
}

fn apply(book: &Value, batches: &Value, duplicates: &Value) -> Value {
    let mut book = pages(book);
    let copies = |copies: &Value| {
        list(copies).iter().map(|copy| Duplicate { item_id: text(&copy[0]).into(), page_idx: copy[1].as_i64() }).collect()
    };
    let duplicates = list(duplicates).iter().map(|d| (text(&d[0]).to_owned(), copies(&d[1]))).collect();
    let mut out = Vec::new();
    let done: Result<Value, Box<ErrorInfo>> = (|| {
        let mut applier = ResultApplier::new(&book, duplicates)?;
        for batch in list(batches) {
            let (expanded, changed) = applier.apply(&mut book, batch.as_object().expect("是对象"))?;
            out.push(array![expanded, by_page(&changed)]);
        }
        Ok(Value::Null)
    })();
    array![result(done), out, unpages(book)]
}

/// 假模型：按原文长短答好的、空的、英文的，或者报错。
fn recover(book: &Value) -> Value {
    let mut book = pages(book);
    let mut progress = Vec::new();
    let ask = |request: &RecoveryRequest| match request.user.chars().count() % 5 {
        0 => Err(Error::runtime("boom").into()),
        1 => Ok(" ".into()),
        2 => Ok(request.user.clone()),
        _ => Ok(format!("译文{}", request.system.chars().count() + request.label.len())),
    };
    let recovery = FinalRecovery {
        ask: &ask,
        target_language: "简体中文",
        max_items: max_items(64),
        workers: 1,
        on_progress: &mut |done, total, id| progress.push(array![done as i64, total as i64, id]),
    };
    let done = recover_untranslated(&mut book, recovery).map(|summary| array![summary.to_json(), by_page(&summary.touched)]);
    array![result(done), progress, unpages(book)]
}

fn refs(source: &str, label: &str) -> Value {
    let found = qa::source_refs(source).map(|refs| {
        refs.into_iter().map(|found| array![found.kind, found.number, found.raw]).collect::<Value>()
    });
    let rewrites = qa::untranslated_ref_rewrites(source, label)
        .map(|pairs| pairs.into_iter().map(|(old, new)| array![old, new]).collect::<Value>());
    array![result(found), result(rewrites)]
}

fn qa_report(dir: &Path, book: &Value, glossary: &Value, review: &Value, files: &Value) -> Value {
    let job = dir.join("job");
    let _ = fs::remove_dir_all(&job);
    let write = |name: &str, text: &str| {
        let path = job.join(name);
        fs::create_dir_all(path.parent().expect("有上一层")).and_then(|()| fs::write(path, text)).expect("写得了");
    };
    fs::create_dir_all(&job).expect("建得了");
    for (name, content) in files.as_object().expect("是对象").iter() {
        write(name, text(content));
    }
    let book = pages(book);
    for (page, items) in &book {
        write(&format!("translated/page-{:03}.json", page + 1), &to_string(&items.clone().into(), &Style::default()));
    }
    let glossary = glossary_from_values(&list(glossary));
    let inputs = qa::QaInputs {
        job_root: &job,
        translations_dir: &job.join("translated"),
        glossary: &glossary,
        review,
        review_source: "inline",
        mode: "inline",
    };
    array![result(qa::build_translation_qa(&book, inputs)), result(qa::build_for_job(&job, None, "post_render"))]
}

fn qa_job(dir: &Path, job: &Path, glossary: &Value) -> Value {
    let view = dir.join("job");
    let _ = fs::remove_dir_all(&view);
    fs::create_dir_all(view.join("specs")).expect("建得了");
    for name in ["translated", "artifacts", "rendered"] {
        symlink(job.join(name), view.join(name)).expect("建得了");
    }
    let spec = object! { "params" => object! { "glossary_entries" => glossary.clone() } };
    fs::write(view.join("specs/translate.spec.json"), to_string(&spec, &Style::default())).expect("写得了");
    result(qa::build_for_job(&view, None, "offline"))
}

pub fn call(dir: &Path, d: &Value) -> Value {
    let (a, b, c) = (&d[1], &d[2], &d[3]);
    match text(&d[0]) {
        "continuation" => continuation(a, b, c.as_i64().expect("几个") as usize, d[4] == true.into()),
        "review_report" => result(build_translation_review(&pages(a), &glossary_from_values(&list(b)))),
        "refs" => refs(text(a), text(b)),
        "qa" => qa_report(dir, a, b, c, &d[4]),
        "qa_found" => {
            let report = &qa_report(dir, a, b, c, &d[4])[0];
            let status = |checks: &Object| checks.iter().map(|(name, check)| (name.to_owned(), check["status"].clone())).collect::<Object>();
            array![report["violations"].clone(), report["checks"].as_object().map(status), report["summary"]["term_consistency"].clone()]
        }
        "qa_job" => qa_job(dir, Path::new(text(a)), b),
        "windows" => windows(a, text(b)),
        "usage" => usage(a, b, c),
        "apply" => apply(a, b, c),
        "recover" => recover(a),
        "review" => review(a, b, c),
        "leaks" => leaks(text(a), text(b)),
        "policies" => policies(a, b.as_bool() == Some(true)),
        "verdict" => result(policy::keep_origin_reason(a)),
        "config" => config(a, b, c),
        name => panic!("没有 {name}"),
    }
}

fn main() -> io::Result<()> {
    let dir = std::env::args().nth(1).expect("要给临时目录");
    let mut out = io::BufWriter::new(io::stdout().lock());
    for line in io::stdin().lock().lines() {
        let request = retainpdf_json::parse(&line?).expect("不是 JSON");
        writeln!(out, "\u{1}{}", to_string(&call(Path::new(&dir), &request), &Style::default()))?;
        out.flush()?;
    }
    Ok(())
}
