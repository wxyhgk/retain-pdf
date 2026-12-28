//! 台账 `artifacts/editorial/ledger.jsonl`，只追加：谁交给谁、关于哪些块、什么事。
//!
//! 中断以后再跑，同一份译文、上次没有 `run.end` 的就接着记，用它已经开出的问题单，不再花钱审一遍。
use retainpdf_json::{object, parse, to_string, Object, Style, Value};
use retainpdf_model_wire::random_hex;
use retainpdf_py::{eq, lines, read_text, str, strip, truthy, Error, Py, Result};
use retainpdf_stage_base::time::{micros, to_seconds};
use std::fs::{create_dir_all, OpenOptions};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::time::SystemTime;

pub const PATH: &str = "artifacts/editorial/ledger.jsonl";

pub fn now() -> String {
    to_seconds(micros(SystemTime::now()))
}

pub struct Ledger {
    path: PathBuf,
    pub run_id: String,
    next: usize,
    /// 接着记的话，上次记下的。
    pub earlier: Vec<Value>,
}

impl Ledger {
    /// 有能接着跑的就接着，否则新开一次（要自己记 `run.start`）。
    pub fn open(job_root: &Path, identity: &Value) -> Result<Self> {
        let path = job_root.join(PATH);
        // 写到一半断掉的行不算。
        let text = if path.is_file() { read_text(&path)? } else { String::new() };
        let records = lines(&text).filter_map(|line| parse(strip(line)).ok()).filter(|record| record.as_object().is_some());
        let mut records: Vec<_> = records.collect();
        let run_id = resumable(&records, identity);
        records.retain(|record| run_id.as_ref().is_some_and(|id| eq(&record["run_id"], id)));
        if let Some(parent) = path.parent() {
            create_dir_all(parent)?;
        }
        let run_id = run_id.map_or_else(
            || format!("ed-{}-{}", now().replace(['-', ':'], ""), &random_hex()[..6]),
            |id| str(&id).into_owned(),
        );
        Ok(Self { path, run_id, next: records.len() + 1, earlier: records })
    }

    pub fn is_resumed(&self) -> bool {
        !self.earlier.is_empty()
    }

    pub fn earlier<'a>(&'a self, kind: &'a str) -> impl DoubleEndedIterator<Item = &'a Value> {
        self.earlier.iter().filter(move |record| record["kind"].as_str() == Some(kind))
    }

    /// `data` 是这种事自己的几项。
    pub fn append(&mut self, kind: &str, from: &str, to: &str, refs: &[String], data: Value) -> Result<()> {
        let mut record = object! {
            "id" => format!("{}-{:05}", self.run_id, self.next),
            "run_id" => self.run_id.as_str(),
            "at" => now(),
            "kind" => kind,
            "from" => from,
            "to" => to,
            "refs" => refs.to_vec(),
        };
        for (key, value) in data.as_object().into_iter().flat_map(Object::iter) {
            record.set(key, value.clone())?;
        }
        self.next += 1;
        let line = to_string(&record, &Style { sort_keys: true, ..Style::utf8(None) });
        let failed = |error| Error::os(&error, &self.path);
        let mut file = OpenOptions::new().append(true).create(true).open(&self.path).map_err(failed)?;
        file.write_all((line + "\n").as_bytes()).and_then(|()| file.sync_all()).map_err(failed)
    }
}

/// 最近一次运行的编号，如果它没结束、译文还是那一份。
fn resumable(records: &[Value], identity: &Value) -> Option<Value> {
    let of_kind = |kind: &'static str| records.iter().filter(move |record| record["kind"].as_str() == Some(kind));
    let start = of_kind("run.start").next_back()?;
    let run_id = &start["run_id"];
    let is_same = truthy(&identity["fingerprint"])
        && ["attempt_id", "fingerprint"].iter().all(|key| eq(&start["translation"][*key], &identity[*key]));
    let is_ended = of_kind("run.end").any(|end| eq(&end["run_id"], run_id));
    (is_same && !is_ended).then(|| run_id.clone())
}
