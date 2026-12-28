//! 对照用：`qa <任务目录>…`，按渲染收尾时的算法重算质量报告，一个任务打一行，不存。
use retainpdf_json::{to_string, Value};
use retainpdf_translation_services::qa::build_for_job;

fn main() {
    for job in std::env::args_os().skip(1) {
        let report = build_for_job(job.as_ref(), None, "post_render").unwrap_or_else(|error| Value::from(format!("{}: {}", error.kind, error.message)));
        println!("{}", to_string(&report, &Default::default()));
    }
}
