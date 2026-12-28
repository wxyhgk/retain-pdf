//! 这次运行的工作目录：模型的文件工具只能进出这里。
//!
//! 书的内容不可信（可能藏着让模型干别的话），所以路径一律当成别人写的来检查：只收相对路径，出不去；
//! 经过符号链接的都拒绝；准备好的输入只读，模型写的文件另算，有大小和个数上限。
use std::collections::{BTreeMap, HashSet};
use std::path::{Path, PathBuf};

use retainpdf_json::Value;
use retainpdf_py::unicode::{casefold, nfc};
use retainpdf_py::{lines, prefix, read_text, str_repr, strip};

use crate::{os, told, Problem};

const READ_CHARS: usize = 40_000;
const LIST_ENTRIES: usize = 500;
const FILE_BYTES: usize = 2_000_000;
const TOTAL_BYTES: usize = 20_000_000;
const MAX_FILES: usize = 200;
const IMAGE_SUFFIXES: [&str; 4] = ["png", "jpg", "jpeg", "pdf"];

type Result<T> = std::result::Result<T, Problem>;

pub struct Workspace {
    pub root: PathBuf,
    /// 准备好的输入，按 [`key`]。
    inputs: HashSet<String>,
    /// 模型写的文件：[`key`] → 相对路径。
    authored: BTreeMap<String, String>,
}

/// 同一个文件的不同写法（macOS、Windows 不分大小写）算一个。
fn key(relative: &str) -> String {
    casefold(&nfc(relative))
}

/// 小写的扩展名，没有是空串。
pub fn suffix(path: &Path) -> String {
    path.extension().unwrap_or_default().to_string_lossy().to_lowercase()
}

pub fn is_picture(path: &Path) -> bool {
    IMAGE_SUFFIXES.contains(&&*suffix(path))
}

impl Workspace {
    /// 现在就在里面的都算准备好的输入。
    pub fn new(root: &Path) -> Result<Self> {
        let root = os(root.canonicalize(), root)?;
        let mut workspace = Self { root, inputs: HashSet::new(), authored: BTreeMap::new() };
        workspace.inputs = workspace.walk()?.0.iter().map(|name| key(name)).collect();
        Ok(workspace)
    }

    // ── 路径 ──

    /// 模型给的路径 → 工作目录里的绝对路径；出得去的一律拒绝。
    pub fn resolve(&self, path: &Value) -> Result<PathBuf> {
        let Some(path) = path.as_str().filter(|path| !strip(path).is_empty()) else {
            return told("要给一个工作目录里的相对路径，例如 main.typ。");
        };
        if path.contains(|char| matches!(char, '\\' | ':' | '\0'..='\x1f')) {
            return told(format!("路径里有不能用的字符：{}。用 / 分隔的相对路径。", str_repr(path)));
        }
        if path.starts_with(['/', '~']) {
            return told(format!("不能用绝对路径：{path}。只能用工作目录里的相对路径。"));
        }
        let mut target = self.root.clone();
        for part in path.split('/').filter(|part| !matches!(*part, "" | ".")) {
            if part == ".." {
                return told(format!("路径不能出工作目录：{path}。"));
            }
            target.push(part);
        }
        if target.ancestors().take_while(|path| *path != self.root).any(Path::is_symlink) {
            return told(format!("路径经过符号链接，不能用：{path}。"));
        }
        Ok(target)
    }

    pub fn relative(&self, target: &Path) -> String {
        let parts = target.strip_prefix(&self.root).unwrap_or(target).components();
        parts.map(|part| part.as_os_str().to_string_lossy()).collect::<Vec<_>>().join("/")
    }

    /// 所有文件，排好序；还有碰到的第一个符号链接。
    fn walk(&self) -> Result<(Vec<String>, Option<String>)> {
        let (mut files, mut link) = (Vec::new(), None);
        let mut pending = vec![self.root.clone()];
        while let Some(dir) = pending.pop() {
            for entry in os(std::fs::read_dir(&dir), &dir)? {
                let entry = os(entry, &dir)?;
                let (path, kind) = (entry.path(), os(entry.file_type(), &dir)?);
                if kind.is_symlink() {
                    link.get_or_insert_with(|| self.relative(&path));
                }
                match kind.is_dir() {
                    true => pending.push(path),
                    false if path.is_dir() => {}
                    false => files.push(self.relative(&path)),
                }
            }
        }
        files.sort_unstable();
        Ok((files, link))
    }

    /// 编译前查一遍：Typst 会跟着符号链接读到 `--root` 外面去。
    pub fn assert_no_links(&self) -> Result<()> {
        match self.walk()?.1 {
            Some(link) => told(format!("工作目录里有符号链接，不编译：{link}")),
            None => Ok(()),
        }
    }

    // ── 四个文件工具 ──

    /// `path` 是空串就全列。
    pub fn list(&self, path: &Value) -> Result<String> {
        let base = match path.as_str() {
            Some("" | "." | "./") => self.root.clone(),
            _ => self.resolve(path)?,
        };
        if !base.is_dir() {
            return told(format!("没有这个目录：{}。", path.as_str().unwrap_or_default()));
        }
        let within = if base == self.root { String::new() } else { self.relative(&base) + "/" };
        let mut lines = Vec::new();
        for name in self.walk()?.0.iter().filter(|name| name.starts_with(&within)) {
            let path = self.root.join(name);
            let size = os(path.symlink_metadata(), &path)?.len();
            let mark = if self.inputs.contains(&key(name)) { "" } else { "  你写的" };
            lines.push(format!("{name}  {size} 字节{mark}"));
        }
        if lines.is_empty() {
            return Ok("（空）".into());
        }
        let rest = lines.len().saturating_sub(LIST_ENTRIES);
        if rest > 0 {
            lines.truncate(LIST_ENTRIES);
            lines.push(format!("……还有 {rest} 个，给 path 只列一个目录。"));
        }
        Ok(lines.join("\n"))
    }

    fn text(&self, path: &Value) -> Result<String> {
        let target = self.resolve(path)?;
        let path = path.as_str().unwrap_or_default();
        if !target.is_file() {
            return told(format!("没有这个文件：{path}。用 list_files 看有哪些。"));
        }
        if is_picture(&target) {
            return told(format!("{path} 是图片或 PDF，用 render 看。"));
        }
        match read_text(&target) {
            Ok(text) => Ok(text.replace("\r\n", "\n").replace('\r', "\n")),
            Err(error) if error.kind == "UnicodeDecodeError" => told(format!("{path} 不是文本文件。")),
            Err(error) => Err(error.into()),
        }
    }

    /// 从第 `offset` 行起读；一次最多 [`READ_CHARS`] 字，没读完在最后说从哪一行接着读。
    pub fn read(&self, path: &Value, offset: i64, limit: Option<i64>) -> Result<String> {
        let text = self.text(path)?;
        let starts: Vec<usize> = lines(&text).map(|line| line.as_ptr() as usize - text.as_ptr() as usize).collect();
        let total = starts.len();
        let whole = |count: i64| usize::try_from(count.max(1)).unwrap_or(usize::MAX);
        let start = whole(offset) - 1;
        if total > 0 && start >= total {
            return told(format!("{} 只有 {total} 行。", path.as_str().unwrap_or_default()));
        }
        let stop = limit.map_or(total, |limit| total.min(start.saturating_add(whole(limit))));
        let (mut out, mut size, mut end) = (String::new(), 0, start);
        while end < stop {
            let line = &text[starts[end]..starts.get(end + 1).copied().unwrap_or(text.len())];
            let count = line.chars().count();
            if end > start && size + count > READ_CHARS {
                break;
            }
            out.push_str(prefix(line, READ_CHARS));
            if count > READ_CHARS {
                out.push_str("……（这一行太长，后面没给）\n");
            }
            size += count;
            end += 1;
        }
        if out.is_empty() {
            out.push_str("（空文件）");
        }
        if end < total {
            out.push_str(&format!("\n……（共 {total} 行，读到第 {end} 行；接着读用 offset={}）", end + 1));
        }
        Ok(out)
    }

    /// 返回写到了哪。
    pub fn write(&mut self, path: &Value, content: &Value) -> Result<String> {
        let Some(content) = content.as_str() else { return told("content 要是一段文字。") };
        let target = self.resolve(path)?;
        let name = self.relative(&target);
        let path = path.as_str().unwrap_or_default();
        if target.is_dir() {
            return told(format!("{path} 是目录。"));
        }
        if self.inputs.contains(&key(&name)) {
            return told(format!("{name} 是准备好的输入，只读；要改就另存成别的文件名。"));
        }
        if content.contains('\0') {
            return told("只能写文本文件。");
        }
        if content.len() > FILE_BYTES {
            return told(format!("太大：{} 字节，一个文件最多 {FILE_BYTES}。", content.len()));
        }
        let others: Vec<&String> = self.authored.iter().filter(|(other, _)| **other != key(&name)).map(|(_, name)| name).collect();
        let used: u64 = others.iter().filter_map(|name| Some(self.root.join(name).metadata().ok()?.len())).sum();
        if used as usize + content.len() > TOTAL_BYTES || others.len() + 1 > MAX_FILES {
            return told(format!("写的东西太多：总共最多 {TOTAL_BYTES} 字节、{MAX_FILES} 个文件。"));
        }
        let written = std::fs::create_dir_all(target.parent().unwrap_or(&self.root)).and_then(|()| std::fs::write(&target, content));
        if let Err(error) = written {
            let reason = error.to_string();
            return told(format!("写不了 {path}：{}。", reason.split(" (os error").next().unwrap_or(&reason)));
        }
        self.authored.insert(key(&name), name.clone());
        Ok(name)
    }

    /// 返回换了几处。
    pub fn edit(&mut self, path: &Value, old: &Value, new: &Value, replace_all: bool) -> Result<usize> {
        let (Some(old), Some(new)) = (old.as_str().filter(|old| !old.is_empty()), new.as_str()) else {
            return told("old、new 都要是文字，old 不能是空的。");
        };
        let text = self.text(path)?;
        let name = path.as_str().unwrap_or_default();
        let count = text.matches(old).count();
        if count == 0 {
            return told(format!("{name} 里没有找到 old 这段文字（要一字不差，包括空格和换行）。"));
        }
        if count > 1 && !replace_all {
            return told(format!("old 在 {name} 里出现了 {count} 次；多带几行上下文让它唯一，或者 replace_all=true。"));
        }
        self.write(path, &text.replace(old, new).into())?;
        Ok(count)
    }

    // ── 给编译 ──

    /// 模型写的文件和内容，按路径排。
    pub fn authored(&self) -> Result<Vec<(&str, Vec<u8>)>> {
        let mut names: Vec<&str> = self.authored.values().map(String::as_str).collect();
        names.sort_unstable();
        let read = |name: &'_ str| {
            let path = self.root.join(name);
            os(std::fs::read(&path), &path)
        };
        names.into_iter().filter(|name| self.root.join(name).is_file()).map(|name| Ok((name, read(name)?))).collect()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::tests::temp_dir;

    fn message<T: std::fmt::Debug>(result: Result<T>) -> String {
        match result {
            Err(Problem::Told(message)) => message,
            other => panic!("{other:?}"),
        }
    }

    fn workspace(name: &str) -> (PathBuf, Workspace) {
        let dir = temp_dir(name);
        std::fs::create_dir(dir.join("pages")).unwrap();
        std::fs::write(dir.join("README.md"), "一\r\n二\n三").unwrap();
        std::fs::write(dir.join("pages/a.json"), "{}").unwrap();
        let workspace = Workspace::new(&dir).unwrap();
        (dir, workspace)
    }

    #[test]
    fn paths_cannot_leave_the_directory() {
        let (dir, mut workspace) = workspace("paths");
        for path in ["../x", "a/../../x", "/etc/passwd", "~/x", "a\\b", "C:x", "a\nb", "  "] {
            assert!(matches!(workspace.resolve(&path.into()), Err(Problem::Told(_))), "{path:?}");
            assert!(matches!(workspace.write(&path.into(), &"x".into()), Err(Problem::Told(_))), "{path:?}");
        }
        assert!(message(workspace.resolve(&Value::Null)).contains("相对路径"));
        assert_eq!(workspace.relative(&workspace.resolve(&"./a//b.typ".into()).unwrap()), "a/b.typ");
        #[cfg(unix)]
        {
            std::os::unix::fs::symlink("/etc", dir.join("out")).unwrap();
            std::os::unix::fs::symlink("/nowhere", dir.join("gone.typ")).unwrap();
            assert!(message(workspace.read(&"out/hosts".into(), 1, None)).contains("符号链接"));
            assert!(message(workspace.write(&"gone.typ".into(), &"x".into())).contains("符号链接"));
            assert!(message(workspace.assert_no_links()).starts_with("工作目录里有符号链接"));
        }
        std::fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn inputs_are_read_only_and_written_files_are_marked() {
        let (dir, mut workspace) = workspace("inputs");
        assert!(message(workspace.write(&"readme.MD".into(), &"x".into())).contains("只读"));
        assert!(message(workspace.write(&"pages".into(), &"x".into())).contains("是目录"));
        assert!(message(workspace.write(&"a.typ".into(), &"x".repeat(FILE_BYTES + 1).into())).starts_with("太大："));
        assert_eq!(message(workspace.write(&"README.md/x".into(), &"x".into())).split('：').next(), Some("写不了 README.md/x"));
        assert_eq!(workspace.write(&"b/main.typ".into(), &"a a".into()).unwrap(), "b/main.typ");
        assert_eq!(workspace.list(&"".into()).unwrap(), "README.md  12 字节\nb/main.typ  3 字节  你写的\npages/a.json  2 字节");
        assert_eq!(workspace.list(&"pages/".into()).unwrap(), "pages/a.json  2 字节");
        assert!(message(workspace.edit(&"b/main.typ".into(), &"a".into(), &"c".into(), false)).contains("出现了 2 次"));
        assert_eq!(workspace.edit(&"b/main.typ".into(), &"a".into(), &"c".into(), true).unwrap(), 2);
        assert_eq!(workspace.authored().unwrap(), [("b/main.typ", b"c c".to_vec())]);
        std::fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn long_files_are_read_in_parts() {
        let (dir, mut workspace) = workspace("read");
        assert_eq!(workspace.read(&"README.md".into(), 2, Some(1)).unwrap(), "二\n\n……（共 3 行，读到第 2 行；接着读用 offset=3）");
        assert_eq!(message(workspace.read(&"README.md".into(), 9, None)), "README.md 只有 3 行。");
        workspace.write(&"long.txt".into(), &format!("{}\n短\n", "字".repeat(READ_CHARS + 5)).into()).unwrap();
        let text = workspace.read(&"long.txt".into(), 0, None).unwrap();
        assert!(text.ends_with("字……（这一行太长，后面没给）\n\n……（共 2 行，读到第 1 行；接着读用 offset=2）"));
        workspace.write(&"empty.txt".into(), &"".into()).unwrap();
        assert_eq!(workspace.read(&"empty.txt".into(), 5, None).unwrap(), "（空文件）");
        std::fs::write(dir.join("bad.txt"), [0xff]).unwrap();
        assert_eq!(message(workspace.read(&"bad.txt".into(), 1, None)), "bad.txt 不是文本文件。");
        std::fs::remove_dir_all(dir).unwrap();
    }
}
