//! 一页目录的规则草稿：每段字（片段）是什么、归哪一条。认上下文的输入和输出都是它。
//!
//! 草稿由流水线按文字层拆条目的同一套规则给出。模型只能改片段的角色和条目的归属，字、框、字号、基线原样带回去，
//! 流水线照它重建条目块。
use retainpdf_json::{Object, Value};
use retainpdf_py as py;
use retainpdf_py::{Py, Result};
use retainpdf_regex::{regex, Lenient, Regex};
use std::collections::HashMap;

/// 片段的角色：标题的字要翻，别的留原图。后两种（页眉页脚、落单的字）不归哪一条，前面的都要归到某一条里。
pub const ROLES: [&str; 8] = ["title", "number", "label", "leader", "page", "author", "header", "other"];
pub const TEXT_LAYER_VISIBLE: &str = "visible";
/// 扫描件上的 OCR 文字层：字是图，文字层看不见。
pub const TEXT_LAYER_INVISIBLE: &str = "invisible";

const ARABIC_PAGE: &str = r"(?:[A-Z]{1,2}-?)?\d{1,4}[a-z]?(?:[.\-–:]\d{1,4}){0,2}(?:[\-–]\d{1,4}(?::\d{1,4})?)?";
const ROMAN_PAGE: &str = "(?:[ivxlcdm]{1,7}|[IVXLCDM]{1,7})";

/// 页码：「12」「12a」「S2」「A-3」「5-35」「57.1」，或罗马数字。
pub(super) fn page_pattern() -> &'static Regex {
    regex!(&format!("^(?:{ARABIC_PAGE}|{ROMAN_PAGE})$"))
}

pub(super) fn is_free(role: &str) -> bool {
    matches!(role, "header" | "other")
}

#[derive(Clone, Debug, PartialEq)]
pub struct Fragment {
    pub id: String,
    /// 视觉行号，从 1 数（截图上叠的行号）。
    pub line: i64,
    pub text: String,
    pub role: String,
    pub bbox: [f64; 4],
    pub size: f64,
    pub bold: bool,
    pub italic: bool,
    pub font: String,
    /// 草稿里的原样（基线等），写回时带上。
    raw: Object,
}

/// 用在行号、级别上：大得装不下的取最大、最小的。
pub(super) fn small(value: &Value) -> i64 {
    value.as_i64().unwrap_or(if py::str(value).starts_with('-') { i64::MIN } else { i64::MAX })
}

fn numbers<const N: usize>(value: &Value) -> Result<[f64; N]> {
    let numbers = py::items_or_empty(value)?.iter().map(py::float).collect::<Result<Vec<_>>>()?;
    Ok(numbers.first_chunk().copied().unwrap_or([0.0; N]))
}

impl Fragment {
    fn from_json(data: &Object) -> Result<Self> {
        let raw = data.clone();
        let data = Value::from(data.clone());
        Ok(Self {
            id: data.text("id")?.into_owned(),
            line: small(&py::int_or(&data["line"], 0)?),
            text: data.text("text")?.into_owned(),
            role: data.text("role")?.into_owned(),
            bbox: numbers(&data["bbox"])?,
            size: py::float_or_zero(&data["size"])?,
            bold: py::truthy(&data["bold"]),
            italic: py::truthy(&data["italic"]),
            font: data.text("font")?.into_owned(),
            raw,
        })
    }

    fn to_json(&self) -> Object {
        let mut out = self.raw.clone();
        out.insert("id", &*self.id);
        out.insert("line", self.line);
        out.insert("text", &*self.text);
        out.insert("role", &*self.role);
        out
    }

    pub(super) fn is_page_like(&self) -> bool {
        page_pattern().lead(py::strip(&self.text)).is_some()
    }
}

#[derive(Clone, Debug, Default, PartialEq)]
pub struct DraftEntry {
    pub id: String,
    pub fragments: Vec<String>,
    pub level: i64,
    /// 不翻的原因（代码名、人名、作者……）；空 = 翻。
    pub keep: String,
    /// 接上一页最后那条没完的标题。
    pub continues_prev_page: bool,
}

#[derive(Clone, Debug)]
pub struct PageDraft {
    pub page_index: i64,
    pub fragments: Vec<Fragment>,
    pub entries: Vec<DraftEntry>,
    /// 规则认了这一块（已经拆成条目）；不认的只是候选。
    pub accepted: bool,
    pub reason: String,
    pub region: [f64; 4],
    pub page_size: [f64; 2],
    pub text_layer: String,
    pub parent_block_id: String,
    pub not_toc: bool,
    /// `text_layer`：文字层的片段；`ocr_lines`：扫描件在图上检测出来的文字行（截图上画框和编号）。
    pub box_source: String,
    /// 双栏目录的栏线 x（规则认出来的）；条目从它左边起的是左栏。
    pub column_cut: Option<f64>,
}

impl PageDraft {
    pub fn from_json(data: &Value) -> Result<Self> {
        let text_or = |key: &str, fallback: &str| -> Result<String> {
            let text = data.text(key)?;
            Ok(if text.is_empty() { fallback.to_owned() } else { text.into_owned() })
        };
        let mut entries = Vec::new();
        for (index, item) in data.children("entries")?.iter().enumerate().filter(|(_, item)| item.as_object().is_some()) {
            let id = item.text("id")?;
            entries.push(DraftEntry {
                id: if id.is_empty() { format!("e{}", index + 1) } else { id.into_owned() },
                fragments: item.children("fragments")?.iter().map(|id| py::str(id).into_owned()).collect(),
                level: small(&py::int_or(&item["level"], 1)?),
                keep: item.text("keep")?.into_owned(),
                continues_prev_page: py::truthy(&item["continues_prev_page"]),
            });
        }
        Ok(Self {
            page_index: small(&py::int_or(&data["page_index"], 0)?),
            fragments: data.children("fragments")?.iter().filter_map(Value::as_object).map(Fragment::from_json).collect::<Result<_>>()?,
            entries,
            accepted: data.find("accepted")?.is_none_or(py::truthy),
            reason: text_or("reason", "")?,
            region: numbers(&data["region"])?,
            page_size: numbers(&data["page_size"])?,
            text_layer: text_or("text_layer", TEXT_LAYER_VISIBLE)?,
            parent_block_id: text_or("parent_block_id", "")?,
            not_toc: py::truthy(&data["not_toc"]),
            box_source: text_or("box_source", "text_layer")?,
            column_cut: Some(&data["column_cut"]).filter(|cut| !cut.is_null()).map(py::float).transpose()?,
        })
    }

    pub fn to_json(&self) -> Object {
        let entry = |entry: &DraftEntry| {
            let mut out = Object::new();
            out.insert("id", &*entry.id);
            out.insert("fragments", entry.fragments.iter().map(|id| &**id).collect::<Value>());
            out.insert("level", entry.level);
            if !entry.keep.is_empty() {
                out.insert("keep", &*entry.keep);
            }
            if entry.continues_prev_page {
                out.insert("continues_prev_page", true);
            }
            out
        };
        let mut out = Object::new();
        out.insert("page_index", self.page_index);
        out.insert("parent_block_id", &*self.parent_block_id);
        out.insert("region", self.region.into_iter().collect::<Value>());
        out.insert("page_size", self.page_size.into_iter().collect::<Value>());
        out.insert("accepted", self.accepted);
        out.insert("reason", &*self.reason);
        out.insert("text_layer", &*self.text_layer);
        out.insert("box_source", &*self.box_source);
        out.insert("column_cut", self.column_cut);
        out.insert("not_toc", self.not_toc);
        out.insert("fragments", self.fragments.iter().map(Fragment::to_json).collect::<Value>());
        out.insert("entries", self.entries.iter().map(entry).collect::<Value>());
        out
    }

    fn position(&self, id: &str) -> Option<usize> {
        self.fragments.iter().rposition(|fragment| fragment.id == id)
    }

    pub(super) fn fragment(&self, id: &str) -> Option<&Fragment> {
        self.position(id).map(|at| &self.fragments[at])
    }

    pub(super) fn fragment_mut(&mut self, id: &str) -> Option<&mut Fragment> {
        self.position(id).map(|at| &mut self.fragments[at])
    }

    /// 这一条里的片段。
    pub(super) fn parts<'a>(&'a self, entry: &'a DraftEntry) -> impl Iterator<Item = &'a Fragment> {
        entry.fragments.iter().filter_map(|id| self.fragment(id))
    }

    /// 这一条里某个角色的字。
    pub fn role_text(&self, entry: &DraftEntry, role: &str) -> String {
        let texts: Vec<&str> = self.parts(entry).filter(|part| part.role == role).map(|part| &*part.text).collect();
        py::strip(&texts.join(" ")).to_owned()
    }

    pub(super) fn entry_at(&self, id: &str) -> Option<usize> {
        self.entries.iter().position(|entry| entry.id == id)
    }

    /// 条目里的片段按页面顺序排；空条目去掉。条目的先后就是阅读顺序，不在这里排。
    pub(super) fn tidy(&mut self) {
        let mut entries = std::mem::take(&mut self.entries);
        for entry in &mut entries {
            let mut places: Vec<usize> = entry.fragments.iter().filter_map(|id| self.position(id)).collect();
            places.sort_unstable();
            places.dedup();
            entry.fragments = places.into_iter().map(|at| self.fragments[at].id.clone()).collect();
        }
        entries.retain(|entry| !entry.fragments.is_empty());
        self.entries = entries;
    }

    /// 新起的一条插在第一个片段位置比它靠后的那条前面。
    pub(super) fn insert_by_position(&mut self, entry: DraftEntry) {
        let first = |entry: &DraftEntry| entry.fragments.iter().filter_map(|id| self.position(id)).min();
        let place = first(&entry);
        let at = self.entries.iter().position(|other| first(other) > place).unwrap_or(self.entries.len());
        self.entries.insert(at, entry);
    }

    pub(super) fn next_entry_id(&self) -> String {
        let numbers = self.entries.iter().filter_map(|entry| {
            let mut chars = entry.id.chars();
            chars.next()?;
            chars.as_str().parse::<u64>().ok()
        });
        format!("e{}", numbers.max().unwrap_or(0) + 1)
    }

    /// 从左栏起的条目：有栏线按栏线，没有按目录区域的中线。
    fn is_left(&self, entry: &DraftEntry) -> bool {
        let start = entry.fragments.first().and_then(|id| self.fragment(id)).map_or(self.region[0], |part| part.bbox[0]);
        start < self.column_cut.unwrap_or((self.region[0] + self.region[2]) / 2.0)
    }

    /// 按条目顺序，页码往回走了几次（同一个字母前缀里比）。双栏的页（有栏线，或者左半、右半起的各有两条以上）
    /// 每栏各自数、加起来：两栏之间的先后不算乱。
    pub(super) fn page_descents(&self) -> usize {
        let (left, right): (Vec<_>, Vec<_>) = self.entries.iter().partition(|entry| self.is_left(entry));
        if self.column_cut.is_some() || left.len() >= 2 && right.len() >= 2 {
            self.descents(&left) + self.descents(&right)
        } else {
            self.descents(&self.entries.iter().collect::<Vec<_>>())
        }
    }

    fn descents(&self, entries: &[&DraftEntry]) -> usize {
        let mut last: HashMap<String, Vec<u32>> = HashMap::new();
        let pages = entries.iter().filter_map(|entry| page_key(&self.role_text(entry, "page")));
        pages.filter(|(prefix, numbers)| last.insert(prefix.clone(), numbers.clone()).is_some_and(|before| *numbers < before)).count()
    }
}

/// 页码的比较键：（字母前缀，数字们）；罗马数字不比。
fn page_key(label: &str) -> Option<(String, Vec<u32>)> {
    regex!(&format!("^{ARABIC_PAGE}$")).lead(label)?;
    let prefix = label.chars().take_while(char::is_ascii_uppercase).collect();
    let number = |digits: &str| digits.chars().filter_map(py::digit).fold(0, |value, digit| value * 10 + u32::from(digit));
    Some((prefix, regex!(r"\d+").texts(label).into_iter().map(number).collect()))
}
