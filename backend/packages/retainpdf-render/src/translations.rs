//! 读翻译阶段交过来的译文：`translation-manifest.json` 列出每页的文件，每个文件是这一页的译文块。
//!
//! 只读提交过的：旁边有 `translation-checkpoint.v1.json` 时，它得是写完的，每页的文件和它记的 sha256 一样。

use std::collections::BTreeMap;
use std::path::{Component, Path, PathBuf};

use retainpdf_json::Value;
use retainpdf_py::hash::sha256_hex;
use retainpdf_py::{str_or_empty, Error, Result};

const MANIFEST: &str = "translation-manifest.json";
const CHECKPOINT: &str = "translation-checkpoint.v1.json";

/// 每块都得有的字段。
const REQUIRED: [&str; 9] = [
    "block_kind", "layout_role", "semantic_role", "structure_role", "policy_translate", "asset_id", "reading_order", "raw_block_type", "normalized_sub_type",
];

fn broken<T>(message: String) -> Result<T> {
    Err(Error::runtime(message))
}

fn read(path: &Path) -> Result<Vec<u8>> {
    std::fs::read(path).or_else(|error| broken(format!("cannot read {}: {error}", path.display())))
}

fn parse(raw: &[u8], path: &Path) -> Result<Value> {
    let text = std::str::from_utf8(raw).or_else(|error| broken(format!("{}: {error}", path.display())))?;
    retainpdf_json::parse(text).or_else(|error| broken(format!("{}: {error}", path.display())))
}

/// 译文目录里的一个文件；不许指到目录外面去。
fn inside(dir: &Path, name: &str) -> Option<PathBuf> {
    let parts = Path::new(name).components();
    let is_plain = !name.is_empty() && parts.clone().all(|part| matches!(part, Component::Normal(_) | Component::CurDir));
    is_plain.then(|| dir.join(parts.collect::<PathBuf>()))
}

/// 每页的译文文件。
fn listed(manifest: &Value, path: &Path, dir: &Path) -> Result<BTreeMap<usize, PathBuf>> {
    let schema = str_or_empty(&manifest["schema"]);
    if schema != "translation_manifest_v1" {
        return broken(format!("Unsupported translation manifest schema: {}", if schema.is_empty() { "<missing>" } else { &schema }));
    }
    let Some(pages) = manifest["pages"].as_array() else { return broken(format!("Invalid translation manifest pages: {}", path.display())) };
    let mut files = BTreeMap::new();
    for page in pages {
        let Some(index) = page["page_index"].as_i64().and_then(|index| usize::try_from(index).ok()) else {
            return broken(format!("Invalid translation manifest page entry: {}", path.display()));
        };
        let name = str_or_empty(&page["path"]);
        let Some(file) = inside(dir, name.trim()) else {
            return broken(format!("Translation manifest page {index} has no path inside translations_dir: {name:?}"));
        };
        if files.insert(index, file).is_some() {
            return broken(format!("Duplicate translation manifest page index: {index}"));
        }
    }
    Ok(files)
}

/// 检查点里记的每页 sha256；不是提交过的、和清单对不上的回 `None`。
fn committed(checkpoint: &Value, manifest: &Path, files: &BTreeMap<usize, PathBuf>, dir: &Path) -> Option<BTreeMap<usize, String>> {
    let progress = &checkpoint["progress"];
    // 翻不出来、等人处理的块不挡着排版；老检查点没有这个数，看还剩几块
    let left = progress.as_object().and_then(|progress| progress.get("blocking_item_count").or_else(|| progress.get("pending_item_count")))?;
    let says = |key: &str, wanted: &str| checkpoint[key].as_str() == Some(wanted);
    let is_done = says("schema", "translation_checkpoint_v1") && checkpoint["schema_version"].as_i64() == Some(1) && says("status", "complete") && says("phase", "committed");
    if !is_done || left.as_i64() != Some(0) || checkpoint["final_manifest"].as_str() != manifest.file_name()?.to_str() {
        return None;
    }
    let mut hashes = BTreeMap::new();
    for page in checkpoint["pages"].as_array()? {
        let index = usize::try_from(page["page_index"].as_i64()?).ok()?;
        let hash = page["page_hash"].as_str().filter(|hash| hash.len() == 64 && hash.bytes().all(|b| matches!(b, b'0'..=b'9' | b'a'..=b'f')))?;
        if files.get(&index) != Some(&inside(dir, page["path"].as_str()?)?) || hashes.insert(index, hash.to_owned()).is_some() {
            return None;
        }
    }
    hashes.keys().eq(files.keys()).then_some(hashes)
}

fn page(path: &Path, hash: Option<&String>) -> Result<Vec<Value>> {
    let raw = read(path)?;
    if hash.is_some_and(|hash| sha256_hex(&raw) != *hash) {
        return broken(format!("Committed translation page hash mismatch: {}", path.display()));
    }
    let Value::Array(items) = parse(&raw, path)? else { return broken(format!("invalid translation payload at {}: not a list", path.display())) };
    for (index, item) in items.iter().enumerate() {
        let Some(fields) = item.as_object() else {
            return broken(format!("invalid translation payload at {}: record[{index}] is not an object", path.display()));
        };
        let missing: Vec<&str> = REQUIRED.into_iter().filter(|key| !fields.contains_key(key)).collect();
        if !missing.is_empty() {
            let id = str_or_empty(&item["item_id"]);
            return broken(format!("invalid translation payload at {}: {id} missing strict contract fields: {}", path.display(), missing.join(", ")));
        }
    }
    Ok(items)
}

/// 整本的译文，按原件页号。`manifest` 没给就用译文目录里的。
pub fn load(dir: &Path, manifest: Option<&Path>) -> Result<BTreeMap<usize, Vec<Value>>> {
    let manifest = manifest.map_or_else(|| dir.join(MANIFEST), Path::to_owned);
    if !manifest.is_file() {
        return broken(format!("Render-only input error: translation manifest not found: {}", manifest.display()));
    }
    let checkpoint = dir.join(CHECKPOINT);
    let before = (std::fs::read(&checkpoint).ok(), read(&manifest)?);
    let files = listed(&parse(&before.1, &manifest)?, &manifest, dir)?;
    let mut hashes = BTreeMap::new();
    if let Some(raw) = &before.0 {
        let Some(known) = parse(raw, &checkpoint).ok().and_then(|checkpoint| committed(&checkpoint, &manifest, &files, dir)) else {
            return broken(format!("Translation publication is not committed or consistent: {}", manifest.display()));
        };
        hashes = known;
    }
    if files.is_empty() {
        return broken(format!("No translation pages listed in {}", manifest.display()));
    }
    let pages = files.iter().map(|(index, path)| Ok((*index, page(path, hashes.get(index))?))).collect::<Result<_>>()?;
    if (std::fs::read(&checkpoint).ok(), read(&manifest)?) != before {
        return broken("Translation publication changed while reading; retry after commit".into());
    }
    Ok(pages)
}

#[cfg(test)]
mod tests {
    use retainpdf_json::{object, to_string, Style};

    use super::*;

    struct Dir(PathBuf);

    impl Dir {
        fn new(name: &str) -> Self {
            let dir = std::env::temp_dir().join(format!("retainpdf-translations-{}-{name}", std::process::id()));
            _ = std::fs::remove_dir_all(&dir);
            std::fs::create_dir_all(&dir).unwrap();
            Self(dir)
        }

        fn write(&self, name: &str, value: &Value) -> String {
            let text = to_string(value, &Style::utf8(None));
            std::fs::write(self.0.join(name), &text).unwrap();
            sha256_hex(text.as_bytes())
        }

        /// 一页译文、清单和提交过的检查点。
        fn publish(&self, path: &str) -> String {
            let item: retainpdf_json::Object = REQUIRED.into_iter().map(|key| (key, "")).collect();
            let hash = self.write("page-001.json", &Value::Array(vec![item.into()]));
            self.write(MANIFEST, &object! { "schema" => "translation_manifest_v1", "pages" => Value::Array(vec![object! { "page_index" => 0_i64, "path" => path }]) });
            hash
        }

        fn commit(&self, phase: &str, hash: &str) {
            let page = object! { "page_index" => 0_i64, "path" => "page-001.json", "page_hash" => hash };
            let checkpoint = object! {
                "schema" => "translation_checkpoint_v1", "schema_version" => 1_i64, "status" => "complete", "phase" => phase, "final_manifest" => MANIFEST,
                "progress" => object! { "blocking_item_count" => 0_i64, "pending_item_count" => 3_i64 }, "pages" => Value::Array(vec![page]),
            };
            self.write(CHECKPOINT, &checkpoint);
        }

        fn error(&self) -> String {
            load(&self.0, None).unwrap_err().to_string()
        }
    }

    impl Drop for Dir {
        fn drop(&mut self) {
            _ = std::fs::remove_dir_all(&self.0);
        }
    }

    #[test]
    fn only_committed_pages_are_read() {
        let dir = Dir::new("commit");
        let hash = dir.publish("page-001.json");
        assert_eq!(load(&dir.0, None).unwrap()[&0].len(), 1, "老的译文目录没有检查点");
        dir.commit("committed", &hash);
        assert_eq!(load(&dir.0, None).unwrap().len(), 1, "等人处理的块不挡着排版");
        dir.commit("translating", &hash);
        assert!(dir.error().contains("not committed"));
        dir.commit("committed", &"0".repeat(64));
        assert!(dir.error().contains("hash mismatch"));
    }

    #[test]
    fn pages_outside_the_folder_and_broken_blocks_are_refused() {
        let dir = Dir::new("paths");
        for path in ["../page-001.json", "/etc/passwd", ""] {
            dir.publish(path);
            assert!(dir.error().contains("has no path inside"), "{path}");
        }
        dir.publish("page-001.json");
        dir.write("page-001.json", &Value::Array(vec![object! { "item_id" => "p001-b001" }]));
        assert!(dir.error().contains("p001-b001 missing strict contract fields: block_kind"));
    }
}
