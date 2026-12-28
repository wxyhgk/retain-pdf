//! 服务商没给 Markdown 时，从 `document.v1` 自己拼一份 `md/full.md`。
use super::consumer_reader::{
    block_asset_ids, block_kind, block_layout_role, block_reading_order, block_structure_role, block_sub_type,
    block_text, ensure_normalized_document, pages, plain_int,
};
use crate::py::{less, lines, read_json, str_repr, strip, type_name, Error, Py, Result};
use retainpdf_json::{Object, Value};
use retainpdf_regex::{regex, Flags};
use std::collections::HashMap;
use std::io::{ErrorKind, Write};
use std::path::{Component, Path, PathBuf};

/// 图片编号 → 写进 Markdown 的地址。
pub type AssetUris = HashMap<String, String>;

/// 按页、按阅读顺序把块写成 Markdown。不给图片地址就用文档里登记的。
pub fn render_document_markdown(document: &Value, asset_uris: Option<&AssetUris>) -> Result<String> {
    ensure_normalized_document(document)?;
    let own;
    let uris = match asset_uris.filter(|uris| !uris.is_empty()) {
        Some(uris) => uris,
        None => {
            own = canonical_asset_uris(document)?;
            &own
        }
    };
    let pages = pages(document)?;
    let mut rendered_pages = Vec::new();
    for page in sorted_by_key(&pages, page_sort_key)? {
        let blocks = page.children("blocks")?;
        let mut rendered_blocks = Vec::new();
        for block in sorted_by_key(&blocks, block_sort_key)? {
            let rendered = render_block(block, uris)?;
            if !rendered.is_empty() {
                rendered_blocks.push(rendered);
            }
        }
        if !rendered_blocks.is_empty() {
            rendered_pages.push(rendered_blocks.join("\n\n"));
        }
    }
    let rendered = rendered_pages.join("\n\n");
    let rendered = strip(&rendered);
    Ok(if rendered.is_empty() { String::new() } else { format!("{rendered}\n") })
}

/// `md/full.md` 已经有了就不动；写不出内容返回 `None`。
pub fn materialize_document_markdown_fallback(normalized_json: &Path, job_root: &Path) -> Result<Option<PathBuf>> {
    let full_md = job_root.join("md").join("full.md");
    if full_md.exists() {
        return Ok(Some(full_md));
    }
    let document = read_json(normalized_json)?;
    ensure_normalized_document(&document)?;
    let uris = materialize_assets(&document, job_root)?;
    let markdown = render_document_markdown(&document, Some(&uris))?;
    if markdown.is_empty() {
        return Ok(None);
    }
    std::fs::create_dir_all(job_root.join("md"))?;
    match std::fs::File::create_new(&full_md) {
        Ok(mut file) => file.write_all(markdown.as_bytes())?,
        // 这期间服务商的那份写好了，以它为准。
        Err(error) if error.kind() == ErrorKind::AlreadyExists => {}
        Err(error) => return Err(error.into()),
    }
    Ok(Some(full_md))
}

fn sorted_by_key(items: &[Value], key: impl Fn(usize, &Value) -> Result<Value>) -> Result<Vec<&Value>> {
    let mut keyed = Vec::with_capacity(items.len());
    for (index, item) in items.iter().enumerate() {
        keyed.push((key(index, item)?, item));
    }
    crate::py::sort(&mut keyed, |a, b| less(&a.0, &b.0))?;
    Ok(keyed.into_iter().map(|(_, item)| item).collect())
}

fn page_sort_key(index: usize, page: &Value) -> Result<Value> {
    let own = page.field("page_index")?;
    let number = page.field("page")?;
    let key = match (plain_int(own), plain_int(number)) {
        (Some(own), _) => own.clone(),
        (None, Some(Value::Int(number))) => Value::Int(number.saturating_sub(1).max(0)),
        (None, Some(number)) => number.clone(),
        _ => index.into(),
    };
    Ok([key, index.into()].into_iter().collect())
}

fn block_sort_key(index: usize, block: &Value) -> Result<Value> {
    let order = plain_int(block.field("order")?).cloned().unwrap_or_else(|| index.into());
    Ok([block_reading_order(block)?, order, index.into()].into_iter().collect())
}

fn render_block(block: &Value, uris: &AssetUris) -> Result<String> {
    let kind = block_kind(block)?;
    let text = block_text(block)?;
    let text = strip(&text);
    let layout = block_layout_role(block)?;
    let structure = block_structure_role(block)?;
    let sub_type = strip(&block_sub_type(block)?).to_lowercase();
    if kind == "image" || matches!(sub_type.as_str(), "image" | "figure" | "chart") {
        let links = image_links(block, uris)?;
        return Ok(if links.is_empty() { text.to_owned() } else { links.join("\n\n") });
    }
    if kind == "formula" || sub_type.contains("formula") {
        return Ok(render_formula(text));
    }
    if kind == "table" || matches!(sub_type.as_str(), "table" | "table_html") {
        let html = block.child("content")?.text("table_html")?;
        return Ok(strip(if html.is_empty() { text } else { &html }).to_owned());
    }
    Ok(if text.is_empty() {
        String::new()
    } else if layout == "title"
        || matches!(structure.as_str(), "document_title" | "title")
        || matches!(sub_type.as_str(), "title" | "doc_title")
    {
        format!("# {text}")
    } else if layout == "heading" || structure == "heading" || sub_type == "heading" {
        format!("## {text}")
    } else if layout == "list_item" {
        let filled = lines(text).filter(|line| !strip(line).is_empty());
        filled.map(|line| format!("- {line}")).collect::<Vec<_>>().join("\n")
    } else {
        text.to_owned()
    })
}

fn render_formula(text: &str) -> String {
    let wrapped =
        (text.starts_with("$$") && text.ends_with("$$")) || (text.starts_with("\\[") && text.ends_with("\\]"));
    if text.is_empty() || wrapped {
        text.to_owned()
    } else {
        format!("$$\n{text}\n$$")
    }
}

fn image_links(block: &Value, uris: &AssetUris) -> Result<Vec<String>> {
    let alt = image_alt(block)?;
    let ids = block_asset_ids(block)?;
    let uris = ids.iter().filter_map(|id| uris.get(id)).map(|uri| strip(uri)).filter(|uri| !uri.is_empty());
    Ok(uris.map(|uri| format!("![{alt}]({uri})")).collect())
}

fn image_alt(block: &Value) -> Result<String> {
    let content = block.child("content")?;
    let escape = |text: &str| text.replace('[', "\\[").replace(']', "\\]").replace('\n', " ");
    for key in ["alt", "title"] {
        let text = content.trimmed(key)?;
        if !text.is_empty() {
            return Ok(escape(&text));
        }
    }
    let raw = block_text(block)?;
    let found = regex!(r#"\balt\s*=\s*["']([^"']*)["']"#, Flags::IGNORECASE).search(&raw)?;
    let alt = found.and_then(|found| found.group(1)).map(strip).unwrap_or_default();
    Ok(if alt.is_empty() { "Image".into() } else { escape(alt) })
}

/// `document["assets"]` 里是 dict 的那些。
fn asset_items(document: &Value) -> Result<impl Iterator<Item = (&str, &Value)>> {
    let assets = document.child("assets")?;
    let assets: &Object = assets
        .as_object()
        .ok_or_else(|| Error::attribute(format!("'{}' object has no attribute 'items'", type_name(assets))))?;
    Ok(assets.iter().filter(|(_, asset)| asset.as_object().is_some()))
}

fn canonical_asset_uris(document: &Value) -> Result<AssetUris> {
    asset_items(document)?.map(|(id, asset)| Ok((id.to_owned(), relative_uri(&asset.text("uri")?)))).collect()
}

/// 本地图片复制到 `md/images/` 下，返回每张图写进 Markdown 的地址。
fn materialize_assets(document: &Value, job_root: &Path) -> Result<AssetUris> {
    let mut resolved = AssetUris::new();
    for (raw_id, asset) in asset_items(document)? {
        let id = strip(raw_id);
        let uri = asset.trimmed("uri")?;
        if id.is_empty() || uri.is_empty() {
            continue;
        }
        let markdown_uri = relative_uri(&uri);
        let lowered = uri.to_lowercase();
        let external = ["http://", "https://", "data:"].iter().any(|prefix| lowered.starts_with(prefix));
        let mut target_uri = None;
        if !external && !markdown_uri.starts_with("images/") {
            if let (Some(source), Some(relative)) = (asset_source_path(&uri, job_root)?, safe_relative_path(id, &uri)) {
                if source.is_file() {
                    let target = job_root.join("md").join("images").join(&relative);
                    if let Some(parent) = target.parent() {
                        std::fs::create_dir_all(parent)?;
                    }
                    if !target.exists() && resolve(&source)? != resolve(&target)? {
                        copy_with_times(&source, &target)?;
                    }
                    target_uri = Some(format!("images/{relative}"));
                }
            }
        }
        resolved.insert(id.to_owned(), target_uri.unwrap_or(markdown_uri));
    }
    Ok(resolved)
}

/// `shutil.copy2`：内容、权限、修改时间。
fn copy_with_times(source: &Path, target: &Path) -> Result<()> {
    std::fs::copy(source, target)?;
    let modified = std::fs::metadata(source)?.modified()?;
    // 只读的图片打不开写，时间没带上不碍事。
    if let Ok(file) = std::fs::File::options().write(true).open(target) {
        file.set_modified(modified)?;
    }
    Ok(())
}

fn forward_slashes(uri: &str) -> String {
    strip(uri).replace('\\', "/")
}

fn relative_uri(uri: &str) -> String {
    let normalized = forward_slashes(uri);
    let mut path = normalized.as_str();
    while let Some(rest) = path.strip_prefix("./") {
        path = rest;
    }
    if path.starts_with("md/images/") {
        path = &path["md/".len()..];
    }
    path.to_owned()
}

/// 图片文件在哪。相对路径只认任务目录里面的。
fn asset_source_path(uri: &str, job_root: &Path) -> Result<Option<PathBuf>> {
    let normalized = forward_slashes(uri);
    if normalized.starts_with('/') {
        return Ok(Some(normalized.into()));
    }
    if normalized.starts_with("images/") {
        return Ok(Some(job_root.join("md").join(normalized)));
    }
    let resolved = resolve(&job_root.join(normalized))?;
    Ok(resolved.starts_with(resolve(job_root)?).then_some(resolved))
}

/// `md/images/` 下面的相对路径，去掉 `.`、`..`；编号不能用就用文件名。
fn safe_relative_path(asset_id: &str, uri: &str) -> Option<String> {
    let normalized = forward_slashes(asset_id);
    let parts: Vec<&str> = normalized.split('/').filter(|part| !matches!(*part, "" | "." | "..")).collect();
    if !parts.is_empty() {
        return Some(parts.join("/"));
    }
    uri.split('/').rfind(|part| !matches!(*part, "" | ".")).map(str::to_owned)
}

/// `Path.resolve()`：解开符号链接和 `..`，不存在的部分照写；链接绕圈报错。
fn resolve(path: &Path) -> Result<PathBuf> {
    let absolute = std::path::absolute(path).unwrap_or_else(|_| path.to_owned());
    let mut out = PathBuf::new();
    let mut pending: Vec<std::ffi::OsString> =
        absolute.components().rev().map(|part| part.as_os_str().to_owned()).collect();
    let mut links = 0;
    while let Some(part) = pending.pop() {
        if part == ".." {
            out.pop();
            continue;
        }
        let next = out.join(&part);
        match std::fs::read_link(&next) {
            Ok(target) => {
                links += 1;
                if links > 40 {
                    return Err(Error::runtime(format!("Symlink loop from {}", str_repr(&next.to_string_lossy()))));
                }
                pending.extend(
                    target.components().rev().filter(|part| *part != Component::CurDir).map(|part| part.as_os_str().to_owned()),
                );
            }
            Err(_) => out = next,
        }
    }
    Ok(out)
}
