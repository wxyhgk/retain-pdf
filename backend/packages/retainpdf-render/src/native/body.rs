//! 原件坐标、色块、字号和接续关系来自 Rust 准备阶段。接续段只在排版时重分行。
use super::*;

/// 细线有时是零宽矩形，按线宽补全。大面积底色不当作分隔线。
fn rule(drawing: &Value) -> Option<Rect> {
    let r = Rect::of(&drawing["rect"])?;
    // 很粗的「线」其实是一块底色；扫描页上很短的是字的一角
    let width = num(&drawing["width"], 0.5);
    if width > 6. || (room::is_raster_ink(drawing) && r.width().max(r.height()) < 40.) {
        return None;
    }
    let d = width.clamp(0.2, 4.) / 2.;
    if r.height() <= 2. && r.width() > 5. {
        Some(r.pad(0., d))
    } else if r.width() <= 2. && r.height() > 5. {
        Some(r.pad(d, 0.))
    } else {
        None
    }
}

/// 收回与原页分隔线、图形边缘重合的外边距，不能把原有图内文字整个挤出图。
fn protect_edge(frame: Rect, obstacle: Rect) -> Rect {
    let hit = frame.intersect(&obstacle);
    let mut trimmed = frame;
    if hit.is_empty() {
        return frame;
    }
    if hit.width() > frame.width() * 0.4 && hit.height() < frame.height() * 0.2 {
        if hit.y0 - frame.y0 < 0.8 {
            trimmed.y0 = hit.y1 + 0.2
        } else if frame.y1 - hit.y1 < 0.8 {
            trimmed.y1 = hit.y0 - 0.2
        }
    } else if hit.height() > frame.height() * 0.4 && hit.width() < frame.width() * 0.2 {
        if hit.x0 - frame.x0 < 0.8 {
            trimmed.x0 = hit.x1 + 0.2
        } else if frame.x1 - hit.x1 < 0.8 {
            trimmed.x1 = hit.x0 - 0.2
        }
    }
    if trimmed.area() < frame.area() * 0.68 {
        frame
    } else {
        trimmed
    }
}

#[derive(Clone, Copy)]
struct Block<'a> {
    page: i64,
    id: &'a str,
    item: &'a str,
    kind: &'a str,
    frame: Rect,
    cover: Rect,
    ink: Rgb,
    fill: Rgb,
    seed: f64,
    indent: f64,
    bold: bool,
    /// 原文只有一行
    is_single: bool,
    translated: &'a str,
    flow: &'a Value,
}
fn fit(atoms: &[Atom], r: Rect, seed: f64, inset: f64) -> (f64, Vec<Line>, f64) {
    let (mut low, mut high) = (0., seed);
    for step in 0..14 {
        let s = if step == 0 { seed } else { (low + high) / 2. };
        let lines = wrap(atoms, r.width() / s, inset);
        if height(&lines, lines::TIGHT) * s <= r.height() + 0.1
            && lines
                .iter()
                .all(|l| (l.width + l.indent) * s <= r.width() + 0.1)
        {
            low = s;
            if s == seed {
                break;
            }
        } else {
            high = s;
        }
    }
    let size = low.max(0.1);
    let lines = wrap(atoms, r.width() / size, inset);
    let mut max = 1.55;
    let mut spacing = lines::TIGHT;
    for _ in 0..9 {
        let mid = (spacing + max) / 2.;
        if height(&lines, mid) * size <= r.height() {
            spacing = mid
        } else {
            max = mid
        }
    }
    (size, lines, spacing)
}

fn fragments(atoms: &[Atom], frames: &[&Block<'_>], size: f64) -> Option<Vec<(usize, usize)>> {
    let mut parts = Vec::new();
    let mut from = 0;
    for (i, b) in frames.iter().enumerate() {
        let lines = wrap(&atoms[from..], b.frame.width() / size, b.indent);
        let mut count = 0;
        let mut baseline = 0.;
        for (j, l) in lines.iter().enumerate() {
            baseline += if j == 0 {
                l.a
            } else {
                1.13_f64.max(lines[j - 1].d + l.a + 0.08)
            };
            if (l.width + l.indent) * size > b.frame.width() + 0.1
                || (baseline + l.d) * size > b.frame.height() + 0.1
            {
                break;
            }
            count = j + 1
        }
        if count == 0 {
            return None;
        }
        // 空间富余时按后面各框的面积留行，避免整栏留空。
        let all = frames[i..].iter().map(|v| v.frame.area()).sum::<f64>();
        let desired = (lines.len() as f64 * b.frame.area() / all).ceil() as usize;
        if count == lines.len() && i + 1 < frames.len() {
            count = desired.clamp(1, count);
        }
        let end = from + lines[count - 1].to;
        parts.push((from, end));
        from = end;
        while from < atoms.len() && atoms[from].text.trim().is_empty() {
            from += 1
        }
    }
    (from == atoms.len()).then_some(parts)
}

impl Context<'_> {
    fn flow(&mut self, blocks: &[Block<'_>]) -> Result<HashMap<String, (Vec<Atom>, f64)>, Failure> {
        let mut groups = BTreeMap::<&str, Vec<&Block>>::new();
        for b in blocks {
            let key = text(&b.flow["group"]);
            if !key.is_empty() {
                groups.entry(key).or_default().push(b)
            }
        }
        let mut result = HashMap::new();
        for (key, mut frames) in groups {
            frames.sort_by_key(|b| b.flow["index"].as_i64());
            if frames.len() < 2
                || frames.iter().enumerate().any(|(i, b)| {
                    b.flow["count"].as_i64() != Some(frames.len() as i64)
                        || b.flow["index"].as_i64() != Some(i as i64)
                })
            {
                continue;
            }
            let whole = text(&frames[0].flow["text"]);
            if whole.is_empty() {
                continue;
            }
            let before = (self.math_count, self.failed.len());
            let atoms = self.atoms(whole, false)?;
            // 同一段拆成几块时，各块识别出的字号会差一点。取中间的，不让一个偏小的带着整段变小
            let mut seeds: Vec<f64> = frames.iter().map(|b| b.seed).collect();
            seeds.sort_by(f64::total_cmp);
            let size = seeds[seeds.len() / 2].min(self.body_size.max(seeds[0]));
            let mut split = None;
            if before.1 == self.failed.len() {
                for i in 0..=32 {
                    let sz = size * (1. - i as f64 * 0.01);
                    if let Some(parts) = fragments(&atoms, &frames, sz) {
                        split = Some((sz, parts));
                        break;
                    }
                }
            }
            let members = frames.iter().map(|b| Value::from(b.id)).collect::<Value>();
            self.continuation
                .push(object! {"group"=>key,"members"=>members,"applied"=>split.is_some()});
            if let Some((sz, parts)) = split {
                for (b, (from, to)) in frames.iter().zip(parts) {
                    result.insert(b.item.to_owned(), (atoms[from..to].to_vec(), sz));
                }
            } else {
                self.math_count = before.0;
                self.failed.truncate(before.1)
            }
        }
        Ok(result)
    }

    pub fn body(
        &mut self,
        input: &Value,
        base: &Path,
        cache: &crate::incremental::Cache,
    ) -> Result<(), Failure> {
        let load = |key: &str| read(&base.join(text(&input[key])));
        let doc = load("document_path")?;
        let items = load("translations_path")?;
        let style = load("visual_profile_path")?;
        let drawings = load("drawings_path")?;
        self.body_data(input, &doc, &items, &style, &drawings, cache)
    }

    pub(super) fn body_data(
        &mut self,
        input: &Value,
        doc: &Value,
        items: &Value,
        style: &Value,
        drawings: &Value,
        cache: &crate::incremental::Cache,
    ) -> Result<(), Failure> {
        let pages: HashMap<_, _> = list(&doc["pages"])
            .iter()
            .filter_map(|p| Some((p["page_index"].as_i64()?, p)))
            .collect();
        // 每页要换成译文的地方，和留在页上的原文
        let mut replaced: HashMap<i64, Vec<Rect>> = HashMap::new();
        for item in list(items).iter().filter(|item| !text(&item["translated_text"]).trim().is_empty()) {
            let (Some(page), Some(block)) = (item["page_idx"].as_i64(), item["block_idx"].as_i64()) else { continue };
            let profile = &style["pages"][page.to_string().as_str()]["items"][text(&item["item_id"])];
            let block = pages.get(&page).map(|p| &p["blocks"][block as usize]["bbox"]);
            replaced.entry(page).or_default().extend(block.and_then(Rect::of).into_iter().chain(Rect::of(&profile["bbox"])));
        }
        let kept: HashMap<i64, Vec<Rect>> = replaced
            .iter()
            .map(|(page, areas)| (*page, room::kept_words(&drawings[page.to_string().as_str()], areas)))
            .collect();
        let mut blocks = Vec::new();
        for item in list(items) {
            let translated = text(&item["translated_text"]).trim();
            if translated.is_empty() {
                continue;
            }
            let page = item["page_idx"]
                .as_i64()
                .ok_or_else(|| fail("missing page_idx"))?;
            let p = pages
                .get(&page)
                .ok_or_else(|| fail(format!("missing OCR page {page}")))?;
            let idx = item["block_idx"]
                .as_i64()
                .ok_or_else(|| fail("missing block_idx"))?;
            let block = &p["blocks"][idx as usize];
            let item_id = text(&item["item_id"]);
            let profile = &style["pages"][page.to_string().as_str()]["items"][item_id];
            let mut frame = Rect::of(&block["bbox"])
                .or_else(|| Rect::of(&profile["bbox"]))
                .ok_or_else(|| fail(format!("missing frame {item_id}")))?;
            let sheet = &drawings[page.to_string().as_str()];
            let zone = Rect::new(
                0.,
                0.,
                num(&sheet["width"], num(&p["width"], 0.)),
                num(&sheet["height"], num(&p["height"], 0.)),
            );
            frame = frame.intersect(&zone);
            if frame.is_empty() {
                return Err(fail(format!("empty frame {item_id}")));
            }
            let mut cover = Rect::of(&profile["bbox"]).unwrap_or(frame).intersect(&zone);
            let obstacles = list(&sheet["drawings"])
                .iter()
                .filter_map(rule)
                .chain(list(&sheet["images"]).iter().filter_map(Rect::of))
                .chain(kept.get(&page).into_iter().flatten().copied());
            for obstacle in obstacles {
                cover = protect_edge(cover, obstacle);
                frame = protect_edge(frame, obstacle);
            }
            let kind = text(&block["sub_type"]);
            let bold = kind.contains("title") || kind == "heading";
            let seed = num(
                &item["source_font_size_pt"],
                (frame.height() / list(&item["lines"]).len().max(1) as f64 / 1.15)
                    .clamp(7., if bold { 24. } else { 12. }),
            )
            .clamp(3., 150.);
            let id = text(&block["block_id"]);
            blocks.push(Block {
                page,
                id: if id.is_empty() { item_id } else { id },
                item: item_id,
                kind,
                frame,
                cover,
                ink: rgb(&profile["text_rgb"], 0.),
                fill: rgb(&profile["background_rgb"], 1.),
                seed,
                indent: num(&item["first_line_indent_pt"], 0.).max(0.) / seed,
                bold,
                is_single: match list(&item["lines"]).len() {
                    0 => frame.height() < 1.6 * seed,
                    count => count == 1,
                },
                translated,
                flow: &item["flow"],
            });
        }
        for page in replaced.keys() {
            let members: Vec<usize> = (0..blocks.len()).filter(|i| blocks[*i].page == *page).collect();
            let mut frames: Vec<Rect> = members.iter().map(|i| blocks[*i].frame).collect();
            room::separate(&mut frames);
            members.into_iter().zip(frames).for_each(|(i, frame)| blocks[i].frame = frame);
        }
        let mut sizes: Vec<_> = blocks
            .iter()
            .filter(|b| b.kind == "body")
            .map(|b| b.seed)
            .collect();
        sizes.sort_by(f64::total_cmp);
        self.body_size = sizes.get(sizes.len() / 2).copied().unwrap_or(10.);
        let mut flows = self.flow(&blocks)?;
        let mut by_page: BTreeMap<i64, Vec<_>> = BTreeMap::new();
        for b in &blocks {
            by_page.entry(b.page).or_default().push(b)
        }
        let resident = resident::current().is_some();
        for index in list(&input["pages"]) {
            let index = index.as_i64().ok_or_else(|| fail("bad page index"))?;
            let p = pages.get(&index).ok_or_else(|| fail("missing page"))?;
            let sheet = &drawings[index.to_string().as_str()];
            let w = num(&sheet["width"], num(&p["width"], 0.));
            let h = num(&sheet["height"], num(&p["height"], 0.));
            let mut canvas = Canvas::default();
            let before = (self.blocks.len(), self.reused);
            let mut occupied: Vec<(Rect, &str)> = Vec::new();
            let page_blocks = by_page.remove(&index).unwrap_or_default();
            // 每块现在占的框；前面的长大了，后面的要看到
            let mut frames: Vec<Rect> = page_blocks.iter().map(|b| b.frame).collect();
            // 不译的块、线条、图片、留下的原文
            let mut fixed = room::marks(sheet, replaced.get(&index).map_or(&[], Vec::as_slice));
            fixed.extend(kept.get(&index).into_iter().flatten().copied());
            let translated: Vec<&str> = page_blocks.iter().map(|b| b.id).collect();
            let formulas: Vec<Rect> = list(&p["blocks"])
                .iter()
                .filter(|block| text(&block["type"]) == "formula" && !translated.contains(&text(&block["block_id"])))
                .filter_map(|block| Rect::of(&block["bbox"]))
                .collect();
            fixed.extend(list(&p["blocks"]).iter().filter(|block| !translated.contains(&text(&block["block_id"]))).filter_map(|block| Rect::of(&block["bbox"])));
            for (i, b) in page_blocks.into_iter().enumerate() {
                let is_centered = b.bold && (b.frame.x0 + b.frame.x1 - w).abs() < 0.05 * w;
                let (atoms, seed, frame) = if let Some((atoms, seed)) = flows.remove(b.item) {
                    (atoms, seed, b.frame)
                } else {
                    let atoms = self.atoms(b.translated, b.bold)?;
                    let fitting = room::Fitting { atoms: &atoms, frame: b.frame, seed: b.seed, indent: b.indent, is_single: b.is_single, is_centered };
                    let others: Vec<Rect> = frames.iter().enumerate().filter(|(j, _)| *j != i).map(|(_, frame)| *frame).collect();
                    let frame = fitting.room(Rect::new(0., 0., w, h), &others, &[&fixed[..], &others].concat());
                    (atoms, b.seed, frame)
                };
                frames[i] = frame;
                let b = &Block { frame, ..*b };
                // 接续组的断点取决于其它页的框，在最终排版时整组计算。
                let cached = cache.get(&(index as usize)).and_then(|p| p.fits.get(b.item));
                let key = if resident || self.out.is_none() || cached.is_some() {
                    fit_key(&atoms, b.frame, seed, b.indent)
                } else {
                    String::new()
                };
                let ready = cached
                    .filter(|_| text(&b.flow["group"]).is_empty())
                    .and_then(|row| reuse(row, &key, &atoms, b.frame, seed, b.indent));
                let (size, lines, spacing) = match ready {
                    Some(v) => {
                        self.hits += 1;
                        v
                    }
                    None => fit(&atoms, b.frame, seed, b.indent),
                };
                let align = if is_centered {
                    "center"
                } else if b.kind == "body" {
                    "justify"
                } else {
                    "left"
                };
                let style = StyleBox {
                    id: b.id,
                    frame: b.frame,
                    size,
                    ink: b.ink,
                    align,
                    spacing,
                    bold: b.bold,
                    center_y: lines.len() == 1,
                };
                let draw_key = resident.then(|| resident::key(&style, &atoms, &key));
                if self.out.is_none() {
                    if let Some(key) = draw_key {
                        resident::remember(key, &style, &atoms, &lines, &self.fonts);
                    }
                    self.fitted
                        .insert(b.item, object! {"key"=>key,"size"=>size,"spacing"=>spacing});
                    continue;
                }
                let over = (height(&lines, spacing) * size - b.frame.height()).max(0.);
                let right = lines
                    .iter()
                    .map(|l| (l.width + l.indent) * size - b.frame.width())
                    .fold(0., f64::max);
                let top = if lines.len() == 1 {
                    b.frame.y0 + (b.frame.height() - height(&lines, spacing) * size).max(0.) * 0.5
                } else {
                    b.frame.y0
                };
                let used = Rect::new(
                    b.frame.x0,
                    top,
                    b.frame.x1 + right,
                    top + height(&lines, spacing) * size,
                );
                if used.x0 < -0.5 || used.y0 < -0.5 || used.x1 > w + 0.5 || used.y1 > h + 0.5 {
                    self.collisions
                        .push(object! {"page"=>index,"kind"=>"outside","id"=>b.id});
                }
                if list(&sheet["drawings"])
                    .iter()
                    .filter_map(rule)
                    // 整条落在色块里的是原文的分数线、下划线，已经盖掉了
                    .any(|r| r.intersect(&used).area() > 2. && r.intersect(&b.cover).area() < r.area() - 0.01)
                {
                    self.collisions
                        .push(object! {"page"=>index,"kind"=>"vector","id"=>b.id});
                }
                for (rect, other) in &occupied {
                    let hit = rect.intersect(&used);
                    if hit.width() > 1. && hit.height() > 1. {
                        self.collisions
                            .push(object! {"page"=>index,"kind"=>"line","a"=>*other,"b"=>b.id})
                    }
                }
                occupied.push((used, b.id));
                for img in list(&sheet["images"]).iter().filter_map(Rect::of) {
                    let hit = img.intersect(&used).area();
                    // 原件内嵌的标签单列，不能因此忽略从图外伸入的正文或题注。
                    if hit <= 2. || img.area() >= w * h * 0.7 {
                        continue;
                    }
                    let embedded = matches!(b.kind, "figure_caption" | "image_footnote")
                        && img.intersect(&b.frame).area() >= 0.8 * b.frame.area();
                    if embedded {
                        self.labels.push(object! {"page"=>index,"id"=>b.id});
                    } else {
                        self.collisions
                            .push(object! {"page"=>index,"kind"=>"obstacle","id"=>b.id});
                    }
                    break;
                }
                for piece in room::around_formulas(b.cover, &formulas) {
                    canvas.cover(b.id, piece, b.fill);
                }
                if let Some(block) = draw_key.as_deref().and_then(resident::take) {
                    canvas.append(block);
                    self.reused += 1;
                } else {
                    style.paint(&atoms, &lines, &mut canvas, &self.fonts);
                }
                self.blocks.push(object!{"id"=>b.id,"item_id"=>b.item,"page"=>index,"kind"=>b.kind,"seed_font_size"=>b.seed,"final_font_size"=>size,"line_height"=>spacing,"font_weight"=>if b.bold{"bold"}else{"regular"},"lines"=>lines.len() as i64,"overflow"=>over.max(right)>0.5,"overflow_pt"=>over,"overflow_right_pt"=>right});
            }
            if self.reused > before.1 && self.blocks.len() - before.0 == self.reused - before.1 {
                self.reused_pages += 1;
            }
            self.page(index, w, h, canvas);
        }
        if !by_page.is_empty() {
            return Err(fail("translation refers to an unrequested page"));
        }
        Ok(())
    }
}

// 缓存的是试排决定的字号和行距。最终字形、公式、碰撞检查都用当前引擎；
// 字体更换、公式尺寸、缩进、可用框或译文任一变化都不能复用旧结果。
fn fit_key(atoms: &[Atom], frame: Rect, seed: f64, indent: f64) -> String {
    let mut bytes = Vec::new();
    for v in [frame.width(), frame.height(), seed, indent] {
        bytes.extend(v.to_le_bytes());
    }
    for atom in atoms {
        bytes.extend(atom.text.len().to_le_bytes());
        bytes.extend(atom.text.as_bytes());
        bytes.push(atom.newline as u8);
        bytes.extend(atom.gap.to_le_bytes());
        bytes.extend(atom.width.to_le_bytes());
        bytes.push(atom.math.is_some() as u8);
        if let Some((m, _)) = &atom.math {
            bytes.extend(m.ascent.to_le_bytes());
            bytes.extend(m.descent.to_le_bytes());
        }
    }
    retainpdf_py::hash::sha256_hex(&bytes)
}

fn reuse(
    row: &Value,
    key: &str,
    atoms: &[Atom],
    frame: Rect,
    seed: f64,
    indent: f64,
) -> Option<(f64, Vec<Line>, f64)> {
    let size = row["size"].as_f64()?;
    let spacing = row["spacing"].as_f64()?;
    if row["key"].as_str() != Some(key)
        || !(0.1..=seed.max(0.1)).contains(&size)
        || !(1.13..=1.55).contains(&spacing)
    {
        return None;
    }
    Some((size, wrap(atoms, frame.width() / size, indent), spacing))
}
