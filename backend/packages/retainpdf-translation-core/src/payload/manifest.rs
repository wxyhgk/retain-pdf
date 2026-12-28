//! 译文目录的清单：哪一页是哪个文件。渲染只认清单里有的。
use retainpdf_json::{object, Object, Value};
use retainpdf_py::{int, path_text, read_json, Error, Py, Result};
use retainpdf_stage_base::io::{save_json_atomic, Layout};
use retainpdf_stage_base::paths::resolve;
use std::collections::BTreeMap;
use std::path::{Path, PathBuf};

pub const TRANSLATION_MANIFEST_FILE_NAME: &str = "translation-manifest.json";
const SCHEMA: &str = "translation_manifest_v1";

pub fn translation_manifest_path(translations_dir: &Path) -> PathBuf {
    translations_dir.join(TRANSLATION_MANIFEST_FILE_NAME)
}

/// `glossary` 空的不写；`summary` 的字段接在后面，同名的盖掉。写完把清单里没有的 `page-*.json` 删掉。
pub fn write_translation_manifest(
    translations_dir: &Path, paths: &BTreeMap<i64, PathBuf>, glossary: &Object, summary: &Object,
) -> Result<PathBuf> {
    std::fs::create_dir_all(translations_dir).map_err(|error| Error::os(&error, translations_dir))?;
    let base = resolve(translations_dir);
    let mut pages = Vec::new();
    for (index, path) in paths {
        let resolved = resolve(path);
        let relative = resolved.strip_prefix(&base).map_err(|_| {
            Error::runtime(format!("Translation payload path must be under translations_dir: {}", path_text(path)))
        })?;
        pages.push(object! { "page_index" => *index, "page_number" => index + 1, "path" => path_text(relative) });
    }
    let mut payload = object! { "schema" => SCHEMA, "schema_version" => 1, "status" => "complete", "pages" => pages };
    if !glossary.is_empty() {
        payload.set("glossary", glossary.clone())?;
    }
    for (key, value) in summary.iter() {
        payload.set(key, value.clone())?;
    }
    let manifest = translation_manifest_path(translations_dir);
    save_json_atomic(&manifest, &payload, Layout::Indent(2), true)?;
    prune(translations_dir, paths);
    Ok(manifest)
}

/// 页数变少的重跑会留下多余的页文件；删不掉不要紧。
fn prune(translations_dir: &Path, paths: &BTreeMap<i64, PathBuf>) {
    let kept: Vec<PathBuf> = paths.values().map(|path| resolve(path)).collect();
    for entry in std::fs::read_dir(translations_dir).into_iter().flatten().flatten() {
        let name = entry.file_name();
        let is_page = name.to_str().is_some_and(|name| name.starts_with("page-") && name.ends_with(".json"));
        if is_page && !kept.contains(&resolve(&entry.path())) {
            _ = std::fs::remove_file(entry.path());
        }
    }
}

pub fn load_translation_manifest(translations_dir: &Path) -> Result<BTreeMap<i64, PathBuf>> {
    load_translation_manifest_file(&translation_manifest_path(translations_dir), translations_dir)
}

/// 清单不在译文目录里时用。文件路径必须是 `translations_dir` 底下的相对路径。
pub fn load_translation_manifest_file(manifest: &Path, translations_dir: &Path) -> Result<BTreeMap<i64, PathBuf>> {
    let payload = read_json(manifest)?;
    let schema = payload.text("schema")?;
    if schema != SCHEMA {
        let schema = if schema.is_empty() { "<missing>" } else { &schema };
        return Err(Error::runtime(format!("Unsupported translation manifest schema: {schema}")));
    }
    let Some(pages) = payload["pages"].as_array() else {
        return Err(Error::runtime(format!("Invalid translation manifest pages: {}", path_text(manifest))));
    };
    let base = resolve(translations_dir);
    let mut paths = BTreeMap::new();
    for page in pages {
        if page.as_object().is_none() {
            return Err(Error::runtime(format!("Invalid translation manifest page entry: {}", path_text(manifest))));
        }
        let index = match int(page.field("page_index")?)? {
            Value::Int(index) => index,
            _ => return Err(Error::value("translation manifest page index is out of range")),
        };
        let raw = page.trimmed("path")?;
        if raw.is_empty() {
            return Err(Error::runtime(format!("Translation manifest page {index} is missing path")));
        }
        if Path::new(&raw).is_absolute() {
            return Err(Error::runtime(format!("Translation manifest page {index} uses absolute payload path: {raw}")));
        }
        let path = translations_dir.join(&raw);
        if !resolve(&path).starts_with(&base) {
            return Err(Error::runtime(format!(
                "Translation manifest page {index} payload path escapes translations_dir: {raw}"
            )));
        }
        if paths.insert(index, path).is_some() {
            return Err(Error::runtime(format!("Duplicate translation manifest page index: {index}")));
        }
    }
    Ok(paths)
}
