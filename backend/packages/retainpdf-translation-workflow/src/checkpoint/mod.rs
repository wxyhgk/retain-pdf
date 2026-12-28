//! 断点：译到哪了，续跑从哪接，哪些页要告诉后端。
//!
//! [`Store`] 独占译文目录、读写文件；[`Session::open`] 对上一次的断点，接得上就把页文件退回断点那一代；
//! 每译完一批 [`Session::update`]，整本译完 [`Session::complete`]。断点文件和 Python 版的可以互相接着用。
mod identity;
mod progress;
mod store;
mod timings;

pub use identity::Inputs;
pub(crate) use progress::project_progress;
pub(crate) use store::SNAPSHOTS_DIR_NAME;
pub use store::{Store, TRANSLATION_CHECKPOINT_FILE_NAME};
pub use timings::Timings;

use retainpdf_json::{object, Object, Value};
use retainpdf_py::{dict, int_or, list, Error, Py, Result};
use retainpdf_stage_base::events::EventSink;
use retainpdf_stage_base::time::{micros, to_micros};
use retainpdf_translation_core::{ItemsByPage, Pages};
use std::collections::BTreeMap;
use std::path::{Path, PathBuf};
use std::time::SystemTime;
use timings::Stage;

/// 翻到哪个阶段了，只能往后走。
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord)]
pub enum Phase {
    Preparing,
    PolicyReady,
    Translating,
    Repairing,
    Validating,
    Committed,
}

impl Phase {
    fn as_str(self) -> &'static str {
        match self {
            Self::Preparing => "preparing",
            Self::PolicyReady => "policy_ready",
            Self::Translating => "translating",
            Self::Repairing => "repairing",
            Self::Validating => "validating",
            Self::Committed => "committed",
        }
    }
}

/// 这一次改了哪些块。
#[derive(Clone, Copy, Debug)]
pub enum Changes<'a> {
    /// 不报块，只报字节变了的页。
    Ignored,
    /// 自己和上一次的断点比。
    Detected,
    /// 引擎说的，核对过再信。
    Hinted(&'a ItemsByPage),
}

pub enum Opened<'a> {
    Session(Session<'a>),
    /// 断点是从 `source_attempt_id` 那次拷来的，输入变了，接不上。作废它（[`Store::discard_copied`]）再开一次就是从头翻。
    Mismatch { source_attempt_id: String, reason: &'static str },
}

/// 页交上去以后要做的事，参数是这一次报给后端的页。
type Observer<'a> = Box<dyn FnMut(&[Value]) + Send + 'a>;

pub struct Session<'a> {
    store: &'a Store,
    sink: &'a dyn EventSink,
    phase: Phase,
    payload: Value,
    observer: Option<Observer<'a>>,
    timings: Timings,
}

pub(crate) fn now() -> String {
    to_micros(micros(SystemTime::now()))
}

fn generation(payload: &Value) -> Result<i64> {
    Ok(int_or(payload.field("generation")?, 0)?.as_i64().unwrap_or_default())
}

impl<'a> Session<'a> {
    /// 开始记断点。`identity` 是这一次的指纹；`legacy_identities` 只在它对不上时才算。
    pub fn open(
        store: &'a Store, sink: &'a dyn EventSink, identity: &Object, source_pdf: Option<&Path>,
        legacy_identities: impl FnOnce() -> Result<Vec<Object>>,
    ) -> Result<Opened<'a>> {
        let attempt_id = store.attempt_id();
        let previous = store.load()?;
        if let Some(previous) = &previous {
            store.restore_committed_pages(previous)?;
            if !identity::resumes(previous, identity, source_pdf)? {
                let mut is_legacy = false;
                for candidate in legacy_identities()? {
                    is_legacy = is_legacy || identity::resumes(previous, &candidate, source_pdf)?;
                }
                if !is_legacy {
                    let reason = identity::mismatch_reason(previous, identity);
                    let source_attempt_id = previous.text("attempt_id")?.into_owned();
                    if !source_attempt_id.is_empty() && source_attempt_id != attempt_id {
                        return Ok(Opened::Mismatch { source_attempt_id, reason });
                    }
                    let message = "Translation checkpoint fingerprint mismatch within the same attempt";
                    return Err(Error::runtime(format!("{message} ({reason})")));
                }
                retainpdf_stage_base::log!("book: translation checkpoint fingerprint upgraded to the input-only identity");
            }
            replay(previous, sink)?;
        }
        let payload = new_checkpoint(identity, &attempt_id, previous.as_ref())?;
        let timings = Timings::default();
        let mut session = Self { store, sink, phase: Phase::Preparing, payload, observer: None, timings };
        session.persist(Vec::new())?;
        Ok(Opened::Session(session))
    }

    /// 每次断点落盘以后调。
    pub fn on_pages_committed(&mut self, observer: impl FnMut(&[Value]) + Send + 'a) {
        self.observer = Some(Box::new(observer));
    }

    /// 各步花了多久；拿走的那份和会话共用，随时能读。
    pub fn timings(&self) -> Timings {
        self.timings.clone()
    }

    /// 最近一次落盘的计数，如 `completed_item_count`。
    pub fn progress(&self) -> &Value {
        &self.payload["progress"]
    }

    /// 页文件都存好以后，记一次断点。
    pub fn update(&mut self, phase: Phase, book: &mut Pages, paths: &BTreeMap<i64, PathBuf>, changes: Changes) -> Result<()> {
        let timings = self.timings.clone();
        timings.measure(Stage::Update, || self.update_now(phase, book, paths, changes))
    }

    fn update_now(&mut self, phase: Phase, book: &mut Pages, paths: &BTreeMap<i64, PathBuf>, changes: Changes) -> Result<()> {
        let store = self.store;
        let (mut pages, progress) =
            self.timings.measure(Stage::Projection, || progress::project_progress(store, book, paths))?;
        let before: Vec<&Value> = progress::page_entries(&self.payload)?.collect();
        let changed = self.timings.measure(Stage::ChangeValidation, || match changes {
            Changes::Ignored => Ok(ItemsByPage::new()),
            Changes::Detected => progress::changed_items(&before, &pages),
            Changes::Hinted(items) => progress::reconcile_hint(&before, &pages, items),
        })?;
        let committed = progress::committed_pages(&before, &mut pages, &changed)?;
        if phase < self.phase {
            let (from, to) = (self.phase.as_str(), phase.as_str());
            return Err(Error::runtime(format!("Translation checkpoint phase cannot move backwards: {from}->{to}")));
        }
        advance(&mut self.payload, phase, pages, progress)?;
        self.phase = phase;
        self.persist(committed)
    }

    /// 能不能收尾。写清单之前先问：清单一落盘就写着 `complete`，渲染只认它，写了再发现收不了尾，
    /// 一份没译完的文档就冒充成完整的了。
    pub fn assert_committable(&self) -> Result<()> {
        if self.phase != Phase::Validating {
            return Err(Error::runtime("Translation checkpoint can only commit after validation"));
        }
        let count = |key: &str| self.progress()[key].as_i64().unwrap_or(-1);
        if count("blocking_item_count") != 0 {
            return Err(Error::runtime("Translation checkpoint cannot commit with pending items"));
        }
        if count("pending_item_count") > 0 && count("translated_item_count") == 0 {
            let message = "Translation checkpoint cannot commit a document with zero translated items";
            return Err(Error::new(NOTHING_TRANSLATED, message));
        }
        Ok(())
    }

    /// 清单写好了，断点记成译完。
    pub fn complete(&mut self, manifest: &Path) -> Result<()> {
        self.assert_committable()?;
        self.phase = Phase::Committed;
        self.payload.set("status", "complete")?;
        self.payload.set("phase", self.phase.as_str())?;
        self.payload.set("updated_at", now())?;
        self.payload.set("final_manifest", manifest.file_name().map(|name| name.to_string_lossy().into_owned()))?;
        self.persist(Vec::new())
    }

    fn persist(&mut self, committed: Vec<Value>) -> Result<()> {
        let timings = self.timings.clone();
        timings.measure(Stage::Persist, || {
            let generation = generation(&self.payload)? + 1;
            self.payload.set("generation", generation)?;
            // 先进断点再打到标准输出：两步之间崩溃，下次续跑照断点里这一份补发。
            self.payload.set("committed_pages", committed.clone())?;
            let event = commit_event(&self.payload, committed.clone(), generation)?;
            self.payload.set("committed_pages_event", event.clone())?;
            let pages = self.payload.get_mut("pages").and_then(Value::as_array_mut);
            timings.measure(Stage::Snapshot, || {
                pages.map_or(Ok(()), |pages| self.store.snapshot_pages(generation, pages))
            })?;
            timings.measure(Stage::Save, || self.store.save(&self.payload))?;
            if let Some(observer) = &mut self.observer {
                timings.measure(Stage::Observer, || {
                    observer(&committed);
                    Ok(())
                })?;
            }
            timings.measure(Stage::Prune, || {
                self.store.prune_snapshots(generation);
                Ok(())
            })?;
            timings.measure(Stage::Event, || publish(self.sink, event))
        })
    }
}

/// 整本一块都没译成的错误类型。单独一类，调用方好补上为什么（多半是上游全拒了）。
pub const NOTHING_TRANSLATED: &str = "NothingTranslatedError";

fn new_checkpoint(identity: &Object, attempt_id: &str, previous: Option<&Value>) -> Result<Value> {
    let nothing = Value::Null;
    let previous = previous.unwrap_or(&nothing);
    let old = |key: &str| previous.get(key).unwrap_or(&Value::Null);
    let time = now();
    let created_at = retainpdf_py::str_or_empty(old("created_at"));
    let mut payload: Object = [
        ("schema", "translation_checkpoint_v1".into()),
        ("schema_version", 1.into()),
        ("status", "in_progress".into()),
        ("phase", Phase::Preparing.as_str().into()),
        ("attempt_id", attempt_id.into()),
        ("created_at", Value::from(if created_at.is_empty() { &time } else { &*created_at })),
        ("updated_at", time.as_str().into()),
        ("generation", int_or(old("generation"), 0)?),
    ]
    .into_iter()
    .collect();
    for (key, value) in identity.iter() {
        payload.insert(key, value.clone());
    }
    let list_of = |key| previous.get(key).map_or(Ok(Vec::new()), list);
    payload.insert("pages", list_of("pages")?);
    payload.insert("progress", previous.get("progress").map_or(Ok(Object::new()), dict)?);
    payload.insert("committed_pages", list_of("committed_pages")?);
    payload.insert("final_manifest", Value::Null);
    let source = retainpdf_py::str_or_empty(old("attempt_id"));
    if !source.is_empty() && source != attempt_id {
        payload.insert("resumed_from_attempt_id", &*source);
    }
    Ok(payload.into())
}

/// 换上新算的进度。译完的块变回待办是出错了，不改。
pub(crate) fn advance(payload: &mut Value, phase: Phase, pages: Vec<Value>, progress: Object) -> Result<()> {
    progress::check_not_regressed(&progress::page_entries(payload)?.collect::<Vec<_>>(), &pages)?;
    let last_unit = last_committed_unit(&pages);
    payload.set("status", "in_progress")?;
    payload.set("phase", phase.as_str())?;
    payload.set("updated_at", now())?;
    payload.set("pages", pages)?;
    payload.set("progress", progress)?;
    payload.set("last_committed_unit", last_unit)
}

/// 最后一页里最后一个译完的块，断点告诉别人「译到这里了」。
fn last_committed_unit(pages: &[Value]) -> Value {
    let Some((page, unit)) =
        pages.iter().rev().find_map(|page| Some((page, page["last_committed_unit"].as_object()?)))
    else {
        return Value::Null;
    };
    let mut unit = unit.clone();
    unit.insert("page_index", page["page_index"].clone());
    unit.insert("page_hash", page["page_hash"].clone());
    unit.into()
}

fn commit_event(payload: &Value, committed: Vec<Value>, generation: i64) -> Result<Value> {
    Ok(object! {
        "schema" => "pipeline_checkpoint_v1",
        "schema_version" => 1,
        "stage" => "translate",
        "phase" => &*payload.text("phase")?,
        "status" => &*payload.text("status")?,
        "producer_generation" => generation,
        "committed_pages" => committed,
        "progress" => payload.get("progress").map_or(Ok(Object::new()), dict)?,
    })
}

fn publish(sink: &dyn EventSink, event: Value) -> Result<()> {
    sink.publish(&object! { "event_type" => "pipeline_checkpoint", "payload" => event })
}

/// 上一次断点落盘了、事件可能没发出去，补发一次；后端按 `producer_generation` 去重。
fn replay(previous: &Value, sink: &dyn EventSink) -> Result<()> {
    let committed = previous["committed_pages"].as_array().unwrap_or_default();
    if committed.is_empty() {
        return Ok(());
    }
    let generation = generation(previous)?;
    let event = &previous["committed_pages_event"];
    let is_valid = event["schema"].as_str() == Some("pipeline_checkpoint_v1")
        && event["schema_version"].as_i64() == Some(1)
        && event["producer_generation"].as_i64() == Some(generation)
        && event["committed_pages"] == previous["committed_pages"];
    if is_valid {
        return publish(sink, event.clone());
    }
    let committed = committed.iter().filter(|page| page.as_object().is_some()).cloned().collect();
    publish(sink, commit_event(previous, committed, generation)?)
}
