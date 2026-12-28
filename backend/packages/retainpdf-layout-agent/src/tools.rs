//! 给模型的五样工具：读、写、改、列文件，和 `render`。
//!
//! 都是通用的：没有「调字号」「换列宽」这种专用工具，也不替模型判断好不好看——怎么排由模型写在 Typst 里。
//! `render` 一个动作管三种文件：`.typ` 先编译再给页图，PDF（原文 `source.pdf`）和图片直接给图。
use std::path::{Path, PathBuf};
use std::rc::Rc;
use std::sync::LazyLock;

use retainpdf_json::{array, object, Object, Value};
use retainpdf_py::hash::sha256_hex;
use retainpdf_py::{general, is_int, is_number};

use crate::record::{Image, RunLog};
use crate::typst::Typst;
use crate::workspace::{is_picture, suffix, Workspace};
use crate::{os, told, viewer, Problem};

pub const MAIN: &str = "main.typ";
/// 一次 render 最多给几张图。
const MAX_IMAGES: usize = 8;
/// 没说看哪几页时给前几页。
const DEFAULT_IMAGES: i64 = 4;

pub static SPECS: LazyLock<Vec<Value>> = LazyLock::new(specs);

fn specs() -> Vec<Value> {
    let kind = |kind: &str, description: &str| object! { "type" => kind, "description" => description };
    let path = || kind("string", "工作目录里的相对路径");
    let tool = |name: &str, description: &str, properties: Value, required: Value| {
        object! {
            "name" => name,
            "description" => description,
            "parameters" => object! {
                "type" => "object", "properties" => properties, "required" => required, "additionalProperties" => false,
            },
        }
    };
    vec![
        tool("list_files", "列出工作目录里的文件和大小。", object! { "path" => kind("string", "只列这个目录；不给就全列") }, array![]),
        tool(
            "read_file",
            "读一个文本文件。长文件一次给不完，会说从哪一行接着读。",
            object! {
                "path" => path(),
                "offset" => kind("integer", "从第几行读起，从 1 数"),
                "limit" => kind("integer", "最多读几行"),
            },
            array!["path"],
        ),
        tool(
            "write_file",
            "写一个文本文件，已有的整个换掉，目录会自动建。准备好的输入文件只读。",
            object! { "path" => path(), "content" => kind("string", "文件的全部内容") },
            array!["path", "content"],
        ),
        tool(
            "edit_file",
            "把文件里的一段文字换成另一段。old 要一字不差、在文件里唯一。",
            object! {
                "path" => path(),
                "old" => kind("string", "原来的文字"),
                "new" => kind("string", "换成的文字"),
                "replace_all" => kind("boolean", "出现多次时全换"),
            },
            array!["path", "old", "new"],
        ),
        tool(
            "render",
            "看图。.typ 文件先编译，过了给页图，没过给编译错误；.pdf 和图片直接给图。成品就是 main.typ 编译出来的 PDF。",
            object! {
                "path" => path(),
                "pages" => object! {
                    "type" => "array",
                    "items" => object! { "type" => "integer" },
                    "description" => format!(
                        "看哪几页，从 1 数，一次最多 {MAX_IMAGES} 页；不给就看前 {DEFAULT_IMAGES} 页，给 [] 只编译不看图"
                    ),
                },
                "region" => object! {
                    "type" => "array",
                    "items" => object! { "type" => "number" },
                    "minItems" => 4,
                    "maxItems" => 4,
                    "description" => "只看页上的一块并放大：[左, 上, 右, 下]，单位 pt，原点在左上角",
                },
            },
            array!["path"],
        ),
    ]
}

#[derive(Debug, Default)]
pub struct ToolResult {
    pub text: String,
    pub images: Vec<Image>,
    pub is_error: bool,
}

impl ToolResult {
    fn error(text: impl Into<String>) -> Self {
        Self { text: text.into(), is_error: true, ..Self::default() }
    }
}

/// 一次编译。
#[derive(Debug)]
pub struct Version {
    pub number: i64,
    source: String,
    /// 当时源码的指纹，没变就不重编。
    pub digest: String,
    pub pdf: PathBuf,
    /// 空的就是编译过了。
    pub error: String,
    warnings: String,
}

pub struct ToolBox<'a> {
    pub workspace: Workspace,
    pub typst: Typst,
    pub log: RunLog,
    /// 每编译一次叫一下，说过没过。
    pub on_compile: &'a dyn Fn(bool),
    versions: Vec<Rc<Version>>,
    last_good: Option<Rc<Version>>,
}

type Result<T> = std::result::Result<T, Problem>;

impl<'a> ToolBox<'a> {
    pub fn new(workspace: Workspace, typst: Typst, log: RunLog, on_compile: &'a dyn Fn(bool)) -> Self {
        Self { workspace, typst, log, on_compile, versions: Vec::new(), last_good: None }
    }

    /// 跑一个工具。模型用错了、文件不对都是给它看的结果；自己坏了（Typst 起不来）才报错。
    pub fn run(&mut self, name: &str, arguments: &Value) -> retainpdf_py::Result<ToolResult> {
        let names = || SPECS.iter().filter_map(|spec| spec["name"].as_str());
        let Some(spec) = SPECS.iter().find(|spec| spec["name"].as_str() == Some(name)) else {
            return Ok(ToolResult::error(format!("没有工具 {name}；能用的是 {}。", names().collect::<Vec<_>>().join("、"))));
        };
        let Some(arguments) = arguments.as_object() else {
            return Ok(ToolResult::error("参数不是完整的 JSON 对象，没有执行。如果是内容太长被截断了，分几次写。"));
        };
        let required = spec["parameters"]["required"].as_array().unwrap_or_default().iter().filter_map(Value::as_str);
        let absent: Vec<&str> = required.filter(|key| !arguments.contains_key(key)).collect();
        let known = &spec["parameters"]["properties"];
        let unknown: Vec<&str> = arguments.iter().map(|(key, _)| key).filter(|key| known.get(key).is_none()).collect();
        let problems = [("少了", absent), ("不认识", unknown)].into_iter().filter(|(_, keys)| !keys.is_empty());
        let problems: Vec<String> = problems.map(|(what, keys)| format!("{what} {}", keys.join("、"))).collect();
        if !problems.is_empty() {
            return Ok(ToolResult::error(format!("参数不对：{}。", problems.join("；"))));
        }
        match self.call(name, arguments) {
            Err(Problem::Told(message)) => Ok(ToolResult::error(message)),
            Err(Problem::Broken(error)) => Err(error),
            Ok(result) => Ok(result),
        }
    }

    fn call(&mut self, name: &str, arguments: &Object) -> Result<ToolResult> {
        let get = |key: &str| arguments.get(key).unwrap_or(&Value::Null);
        let path = get("path");
        let text = match name {
            "list_files" => self.workspace.list(arguments.get("path").unwrap_or(&"".into()))?,
            "read_file" => {
                // 给 0 和没给一样
                let offset = integer(get("offset"), "offset")?.filter(|offset| *offset != 0).unwrap_or(1);
                self.workspace.read(path, offset, integer(get("limit"), "limit")?)?
            }
            "write_file" => format!("写好了：{}。", self.workspace.write(path, get("content"))?),
            "edit_file" => {
                let count = self.workspace.edit(path, get("old"), get("new"), get("replace_all").as_bool() == Some(true))?;
                format!("改好了，换了 {count} 处。")
            }
            _ => return self.render(path, get("pages"), get("region")),
        };
        Ok(ToolResult { text, ..ToolResult::default() })
    }

    fn render(&mut self, path: &Value, pages: &Value, region: &Value) -> Result<ToolResult> {
        let wanted = wanted_pages(pages)?;
        let region = wanted_region(region)?;
        let target = self.workspace.resolve(path)?;
        let (document, mut text) = if suffix(&target) == "typ" {
            let version = self.compile(&target)?;
            if !version.error.is_empty() {
                return told(format!("没有编译通过：\n{}", version.error));
            }
            let warnings = if version.warnings.is_empty() { String::new() } else { format!("警告：\n{}\n", version.warnings) };
            (version.pdf.clone(), format!("编译通过。{warnings}"))
        } else if !is_picture(&target) {
            return told("render 只看 .typ、.pdf 和图片；文本用 read_file。");
        } else if !target.is_file() {
            return told(format!("没有这个文件：{}。", path.as_str().unwrap_or_default()));
        } else {
            (target, String::new())
        };
        let view = viewer::view(&document, &wanted, region)?;
        let list = |pages: &[i64]| pages.iter().map(i64::to_string).collect::<Vec<_>>().join("、");
        let (width, height) = view.page_size;
        text.push_str(&format!("共 {} 页，第 1 页 {}×{} pt。", view.page_count, general(width), general(height)));
        if !view.shown.is_empty() {
            let part = if region.is_some() { "的这一块。" } else { "。" };
            text.push_str(&format!("图依次是第 {} 页{part}", list(&view.shown)));
            if view.zoom < 1.0 {
                text.push_str(&format!("图缩小了，每 pt 只有 {:.2} 像素，小字看不清；要细看就用 region 分段看。", view.zoom));
            }
        }
        let absent: Vec<i64> = wanted.into_iter().filter(|page| !view.shown.contains(page)).collect();
        if !absent.is_empty() && !pages.is_null() {
            text.push_str(&format!("没有第 {} 页。", list(&absent)));
        }
        Ok(ToolResult { text, images: view.images, is_error: false })
    }

    // ── 编译和版本 ──

    fn digest(&self, source: &str) -> Result<String> {
        let mut all = source.as_bytes().to_vec();
        for (name, data) in self.workspace.authored()? {
            all.extend(format!("\0{name}\0{}\0", data.len()).into_bytes());
            all.extend(data);
        }
        Ok(sha256_hex(&all))
    }

    /// 编译 `main.typ`。
    pub fn compile_main(&mut self) -> Result<Rc<Version>> {
        self.compile(&self.workspace.root.join(MAIN))
    }

    /// 编译并留一份快照；源码没变就用上次的结果。
    fn compile(&mut self, target: &Path) -> Result<Rc<Version>> {
        let source = self.workspace.relative(target);
        let digest = self.digest(&source)?;
        let done = self.versions.iter().find(|version| version.digest == digest).cloned();
        let version = match done {
            Some(version) => version,
            None => self.compile_new(source, digest)?,
        };
        if version.error.is_empty() && version.source == MAIN {
            self.last_good = Some(version.clone());
        }
        Ok(version)
    }

    fn compile_new(&mut self, source: String, digest: String) -> Result<Rc<Version>> {
        let number = self.versions.len() as i64 + 1;
        let dir = self.log.dir.join("versions").join(format!("{number:03}"));
        let save = |path: PathBuf, data: &[u8]| {
            let parent = path.parent().unwrap_or(&path);
            os(std::fs::create_dir_all(parent).and_then(|()| std::fs::write(&path, data)), &path)
        };
        for (name, data) in self.workspace.authored()? {
            save(dir.join("source").join(name), &data)?;
        }
        let pdf = dir.join("output.pdf");
        let compiled = self.typst.compile(&self.workspace, &source, &pdf)?;
        if !compiled.error.is_empty() {
            save(dir.join("error.txt"), compiled.error.as_bytes())?;
        }
        let is_ok = compiled.error.is_empty();
        self.log.event(
            "compile",
            [
                ("version", number.into()),
                ("source", source.as_str().into()),
                ("ok", is_ok.into()),
                ("error", compiled.error.as_str().into()),
                ("warnings", compiled.warnings.as_str().into()),
            ],
        )?;
        (self.on_compile)(is_ok);
        let version = Rc::new(Version { number, source, digest, pdf, error: compiled.error, warnings: compiled.warnings });
        self.versions.push(version.clone());
        Ok(version)
    }

    /// 最后一次编译通过的 `main.typ`（改回以前的写法，就是以前那一版）；还有之后又改没改过。
    pub fn last_good(&self) -> Result<Option<(Rc<Version>, bool)>> {
        let Some(version) = &self.last_good else { return Ok(None) };
        Ok(Some((version.clone(), self.digest(MAIN)? != version.digest)))
    }
}

/// 特别大的按 i64 的头算。
fn integer(value: &Value, name: &str) -> Result<Option<i64>> {
    match value {
        Value::Null => Ok(None),
        value if is_int(value) && value.as_bool().is_none() => {
            let is_negative = || retainpdf_py::str(value).starts_with('-');
            Ok(Some(value.as_i64().unwrap_or_else(|| if is_negative() { i64::MIN } else { i64::MAX })))
        }
        _ => told(format!("{name} 要是整数。")),
    }
}

fn wanted_pages(value: &Value) -> Result<Vec<i64>> {
    if value.is_null() {
        return Ok((1..=DEFAULT_IMAGES).collect());
    }
    let pages = value.as_array().map(|items| items.iter().map(|page| integer(page, "").ok().flatten()).collect::<Option<Vec<i64>>>());
    let Some(Some(mut pages)) = pages else { return told("pages 要是整数的列表，例如 [1, 2]。") };
    if pages.len() > MAX_IMAGES {
        return told(format!("一次最多看 {MAX_IMAGES} 页，分几次看。"));
    }
    let mut seen = std::collections::HashSet::new();
    pages.retain(|page| seen.insert(*page));
    Ok(pages)
}

fn wanted_region(value: &Value) -> Result<Option<[f64; 4]>> {
    if value.is_null() {
        return Ok(None);
    }
    let side = |side: &Value| side.as_f64().filter(|_| is_number(side) && side.as_bool().is_none());
    let sides = value.as_array().and_then(|sides| sides.iter().map(side).collect::<Option<Vec<f64>>>());
    match sides.as_deref() {
        Some(&[x0, y0, x1, y1]) if x0 < x1 && y0 < y1 => Ok(Some([x0, y0, x1, y1])),
        _ => told("region 要是 [左, 上, 右, 下] 四个数，左小于右、上小于下。"),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::tests::{temp_dir, typst};

    #[test]
    fn wrong_calls_are_told_to_the_model() {
        let dir = temp_dir("tools");
        let workspace = Workspace::new(&dir).unwrap();
        let nothing = Typst { binary: "/nothing".into(), font_dirs: Vec::new(), limits: Default::default() };
        let mut tools = ToolBox::new(workspace, nothing, RunLog::new(&dir.join("run"), "").unwrap(), &|_| {});
        let mut said = |name: &str, arguments: Value| {
            let result = tools.run(name, &arguments).unwrap();
            assert!(result.is_error, "{}", result.text);
            result.text
        };
        assert_eq!(said("shell", object! {}), "没有工具 shell；能用的是 list_files、read_file、write_file、edit_file、render。");
        assert!(said("write_file", "{\"path\": \"ma".into()).contains("不是完整的 JSON"));
        assert_eq!(said("edit_file", object! { "path" => "a", "force" => true }), "参数不对：少了 old、new；不认识 force。");
        assert_eq!(said("read_file", object! { "path" => "a", "offset" => true }), "offset 要是整数。");
        for pages in [array!["1"], Value::from(3), array![true], array![1.5]] {
            assert_eq!(said("render", object! { "path" => "a.pdf", "pages" => pages }), "pages 要是整数的列表，例如 [1, 2]。");
        }
        assert_eq!(said("render", object! { "path" => "a.pdf", "pages" => (1..=9).collect::<Value>() }), "一次最多看 8 页，分几次看。");
        for region in [array![0, 0, 10], array![10, 0, 0, 10], array![0, 0, 1, true]] {
            assert!(said("render", object! { "path" => "a.pdf", "region" => region }).starts_with("region 要是"));
        }
        assert_eq!(said("render", object! { "path" => "a.txt" }), "render 只看 .typ、.pdf 和图片；文本用 read_file。");
        assert_eq!(said("render", object! { "path" => "a.png" }), "没有这个文件：a.png。");
        std::fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn versions_are_kept_and_the_same_source_is_compiled_once() {
        let Some(typst) = typst() else { return };
        let dir = temp_dir("versions");
        std::fs::create_dir(dir.join("workspace")).unwrap();
        let compiled = std::cell::RefCell::new(Vec::new());
        let on_compile = |is_ok| compiled.borrow_mut().push(is_ok);
        let log = RunLog::new(&dir.join("run"), "").unwrap();
        let mut tools = ToolBox::new(Workspace::new(&dir.join("workspace")).unwrap(), typst, log, &on_compile);
        let write = |tools: &mut ToolBox, content: &str| tools.workspace.write(&MAIN.into(), &content.into()).unwrap();
        let render = |tools: &mut ToolBox, pages: Value| tools.run("render", &object! { "path" => MAIN, "pages" => pages }).unwrap();

        write(&mut tools, "#set page(width: 200pt, height: 100pt)\n第一版");
        let first = render(&mut tools, array![1, 2, 1]);
        assert_eq!(first.text, "编译通过。共 1 页，第 1 页 200×100 pt。图依次是第 1 页。没有第 2 页。");
        assert_eq!((first.images.len(), first.images[0].mime), (1, "image/png"));
        let part = tools.run("render", &object! { "path" => MAIN, "region" => array![0, 0, 100, 50] }).unwrap();
        assert!(part.text.ends_with("图依次是第 1 页的这一块。"), "{}", part.text);
        let outside = tools.run("render", &object! { "path" => MAIN, "region" => array![300, 0, 400, 50] }).unwrap();
        assert_eq!(outside.text, "region 不在第 1 页上（200×100 pt）。");

        write(&mut tools, "#let");
        assert!(render(&mut tools, array![]).text.starts_with("没有编译通过：\n"));
        let (good, changed) = tools.last_good().unwrap().unwrap();
        assert_eq!((good.number, changed), (1, true));
        write(&mut tools, "#set page(width: 200pt, height: 100pt)\n第一版");
        assert_eq!(render(&mut tools, array![]).images, []);
        assert!(!tools.last_good().unwrap().unwrap().1);
        assert_eq!(*compiled.borrow(), [true, false]);
        assert!(dir.join("run/versions/002/error.txt").is_file() && dir.join("run/versions/001/source/main.typ").is_file());
        std::fs::remove_dir_all(dir).unwrap();
    }
}
