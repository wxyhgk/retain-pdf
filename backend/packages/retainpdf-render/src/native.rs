//! 共享公式和字体实现的 Rust 排版入口，保持现有 RPR 输入、阅读页版面与叠加层协议。
mod body;
mod lines;
mod paint;
mod room;
pub(crate) mod resident;
mod table;
use crate::engine::{Engine, Failure, Run};
use crate::rect::Rect;
use lines::{height, wrap, Atom, Line, StyleBox};
use paint::{Canvas, Fonts};
use retainpdf_json::{object, parse, to_string, Style, Value};
use retainpdf_math::typeset::Layout;
use std::collections::{BTreeMap, HashMap};
use std::path::{Path, PathBuf};
use std::time::Instant;

type Rgb = [f64; 3];
fn fail(e: impl std::fmt::Display) -> Failure {
    Failure::new("engine_error", e.to_string())
}
fn list(x: &Value) -> &[Value] {
    x.as_array().unwrap_or_default()
}
fn text(x: &Value) -> &str {
    x.as_str().unwrap_or_default()
}
fn num(x: &Value, default: f64) -> f64 {
    x.as_f64().filter(|n| n.is_finite()).unwrap_or(default)
}
fn nums<const N: usize>(a: [f64; N]) -> Value {
    a.into_iter().map(Value::from).collect()
}
fn rgb(x: &Value, default: f64) -> Rgb {
    std::array::from_fn(|i| num(&x[i], default).clamp(0., 1.))
}
fn read(p: &Path) -> Result<Value, Failure> {
    parse(&std::fs::read_to_string(p).map_err(fail)?).map_err(fail)
}
fn write(p: &Path, data: &Value) -> Result<(), Failure> {
    std::fs::write(
        p,
        to_string(
            data,
            &Style {
                separators: Style::COMPACT,
                ..Style::utf8(None)
            },
        ),
    )
    .map_err(fail)
}

struct Context<'a> {
    fonts: std::sync::Arc<Fonts>,
    reused: usize,
    reused_pages: usize,
    out: Option<&'a Path>,
    fitted: retainpdf_json::Object,
    hits: usize,
    math: HashMap<String, Result<(Layout, String), String>>,
    failed: Vec<Value>,
    math_count: i64,
    blocks: Vec<Value>,
    tables: Vec<Value>,
    pages: Vec<Value>,
    sizes: Vec<(f64, f64)>,
    canvases: Vec<Canvas>,
    labels: Vec<Value>,
    collisions: Vec<Value>,
    body_size: f64,
    continuation: Vec<Value>,
}
impl Context<'_> {
    fn page(&mut self, index: i64, w: f64, h: f64, mut canvas: Canvas) {
        self.pages.push(canvas.finish(index, w, h));
        self.sizes.push((w, h));
        self.canvases.push(canvas);
    }
}

pub(super) fn run(engine: &Engine, input: &Path, out: &Path, tables: bool) -> Result<Run, Failure> {
    run_warm(engine, input, out, tables, &Default::default())
}

fn context<'a>(engine: &Engine, out: Option<&'a Path>) -> Result<Context<'a>, Failure> {
    Ok(Context {
        fonts: resident::fonts(engine)?,
        reused: 0,
        reused_pages: 0,
        out,
        fitted: Default::default(),
        hits: 0,
        math: HashMap::new(),
        failed: vec![],
        math_count: 0,
        blocks: vec![],
        tables: vec![],
        pages: vec![],
        sizes: vec![],
        canvases: vec![],
        labels: vec![],
        collisions: vec![],
        body_size: 0.,
        continuation: vec![],
    })
}

pub(super) fn prefit(
    input: &Value,
    doc: &Value,
    items: &Value,
    style: &Value,
    drawings: &Value,
) -> Result<Value, Failure> {
    let mut cx = context(&Engine::find()?, None)?;
    cx.body_data(input, doc, items, style, drawings, &Default::default())?;
    Ok(cx.fitted.into())
}

pub(super) fn run_warm(
    engine: &Engine,
    input: &Path,
    out: &Path,
    tables: bool,
    cache: &crate::incremental::Cache,
) -> Result<Run, Failure> {
    let start = Instant::now();
    let data = read(input)?;
    std::fs::create_dir_all(out.join("math")).map_err(fail)?;
    let mut cx = context(engine, Some(out))?;
    if tables {
        cx.tables(&data)?
    } else {
        cx.body(&data, input.parent().ok_or_else(|| fail("missing input directory"))?, cache)?
    }
    if !cache.is_empty() {
        retainpdf_stage_base::log!(
            "incremental: source_pages={} reused_blocks={} total_blocks={}",
            cache.len(),
            cx.hits,
            cx.blocks.len()
        );
    }
    if resident::current().is_some() && !tables {
        retainpdf_stage_base::log!(
            "incremental: prepainted_blocks={} full_pages={} drawn_now={} total_blocks={}",
            cx.reused,
            cx.reused_pages,
            cx.blocks.len() - cx.reused,
            cx.blocks.len()
        );
    }
    let overlay = out.join("overlay.pdf");
    paint::pdf(&overlay, &cx.sizes, cx.canvases, &cx.fonts)?;
    let layout = out.join("layout.json");
    let pages:Value=cx.pages.iter().map(|p|object!{"index"=>p["index"].clone(),"source_page_index"=>p["index"].clone(),"width"=>p["width"].clone(),"height"=>p["height"].clone()}).collect();
    write(
        &layout,
        &object! {"schema"=>"rpr_layout_v1","fonts"=>cx.fonts.report(),"pages"=>Value::Array(cx.pages)},
    )?;
    let count = |kind: &str| {
        cx.collisions
            .iter()
            .filter(|c| text(&c["kind"]) == kind)
            .count() as i64
    };
    let overflow = cx
        .blocks
        .iter()
        .filter(|b| b["overflow"].as_bool() == Some(true))
        .count() as i64;
    let invariants = object! {"overflow_blocks"=>overflow,"line_overlaps"=>count("line"),"obstacle_hits"=>count("obstacle"),"vector_hits"=>count("vector"),"outside"=>count("outside")};
    let report = object! {
        "schema"=>if tables{"rpr_table_report_v1"}else{"rpr_fit_report_v1"},
        "engine"=>object!{"name"=>"retainpdf-render","version"=>engine.version.as_str(),"commit"=>""},
        "font"=>object!{"family"=>"Source Han Serif SC","weight"=>engine.weight() as i64},
        "painted"=>cx.blocks.len() as i64,"pages"=>pages,"blocks"=>Value::Array(cx.blocks),
        "prepainted_blocks"=>cx.reused as i64,"prepainted_pages"=>cx.reused_pages as i64,
        "tables"=>Value::Array(cx.tables),"body_font"=>object!{"shared"=>cx.body_size},
        "continuation"=>Value::Array(cx.continuation),
        "math"=>object!{"formulas"=>cx.math_count,"failed"=>Value::Array(cx.failed)},
        "image_labels"=>Value::Array(cx.labels),"collisions"=>Value::Array(cx.collisions),"invariants"=>invariants,
        "timings"=>object!{"total_seconds"=>start.elapsed().as_secs_f64()}
    };
    write(&out.join("report.json"), &report)?;
    Ok(Run {
        overlay,
        layout,
        report,
        seconds: start.elapsed().as_secs_f64(),
    })
}
