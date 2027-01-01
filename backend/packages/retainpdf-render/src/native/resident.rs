//! 一个 worker 调用对应一个会话。只有翻译线程和它创建的排版线程共享，
//! 即使复用 worker 入口或并发执行多个任务也不会读到别的任务的画布。
use super::*;
use std::cell::RefCell;
use std::sync::{Arc, Mutex};

#[derive(Default)]
pub(crate) struct Pool {
    fonts: Option<Arc<Fonts>>,
    blocks: HashMap<String, Canvas>,
    math: HashMap<String, (Layout, String, String)>,
    glyphs: usize,
    svg_bytes: usize,
}

type Session = Arc<Mutex<Pool>>;
thread_local! {
    static CURRENT: RefCell<Option<Session>> = const { RefCell::new(None) };
}

pub(crate) fn current() -> Option<Session> {
    CURRENT.with(|v| v.borrow().clone())
}

pub(crate) fn enter(session: Option<Session>) -> Guard {
    Guard(CURRENT.with(|v| v.replace(session)))
}
pub(crate) struct Guard(Option<Session>);
impl Drop for Guard {
    fn drop(&mut self) {
        CURRENT.with(|v| v.replace(self.0.take()));
    }
}

pub(super) fn fonts(engine: &Engine) -> Result<Arc<Fonts>, Failure> {
    let Some(session) = current() else {
        return Fonts::load(engine).map(Arc::new);
    };
    let mut pool = session.lock().unwrap_or_else(|e| e.into_inner());
    if let Some(fonts) = &pool.fonts {
        return Ok(fonts.clone());
    }
    let fonts = Arc::new(Fonts::load(engine)?);
    pool.fonts = Some(fonts.clone());
    Ok(fonts)
}

// 一次任务固定同一套字体。以实际拆行后的文字、几何、样式和公式为键，
// 跨页接续切点改变时，即使 item_id 没变也会重新画。
pub(super) fn key(style: &StyleBox<'_>, atoms: &[Atom], fit: &str) -> String {
    let mut bytes = fit.as_bytes().to_vec();
    let r = style.frame;
    for v in [
        r.x0,
        r.y0,
        r.x1,
        r.y1,
        style.size,
        style.spacing,
        style.ink[0],
        style.ink[1],
        style.ink[2],
    ] {
        bytes.extend(v.to_le_bytes());
    }
    bytes.push(style.bold as u8);
    bytes.push(style.center_y as u8);
    bytes.extend(style.align.as_bytes());
    bytes.extend(style.id.len().to_le_bytes());
    bytes.extend(style.id.as_bytes());
    for a in atoms {
        if let Some((_, svg)) = &a.math {
            bytes.extend(svg.as_bytes());
        }
        for (c, face, w) in &a.chars {
            bytes.extend((*c as u32).to_le_bytes());
            bytes.extend(face.to_le_bytes());
            bytes.extend(w.to_le_bytes());
        }
    }
    retainpdf_py::hash::sha256_hex(&bytes)
}

pub(super) fn remember(key: String, style: &StyleBox<'_>, atoms: &[Atom], lines: &[Line], fonts: &Fonts) {
    let Some(session) = current() else { return };
    let mut pool = session.lock().unwrap_or_else(|e| e.into_inner());
    let glyphs: usize = atoms
        .iter()
        .map(|a| a.chars.len() + a.math.as_ref().map_or(0, |m| m.0.glyphs.len() + m.0.bars.len()))
        .sum();
    if pool.blocks.len() >= 2048 || pool.glyphs + glyphs > 64000 || pool.blocks.contains_key(&key) {
        return;
    }
    let mut painted = Canvas::default();
    style.paint(atoms, lines, &mut painted, fonts);
    pool.glyphs += glyphs;
    pool.blocks.insert(key, painted);
}

pub(super) fn take(key: &str) -> Option<Canvas> {
    current()?.lock().ok()?.blocks.remove(key)
}

pub(super) fn formula(tex: &str, fonts: &Fonts, out: Option<&Path>) -> Result<(Layout, String), String> {
    let Some(session) = current() else {
        return paint::formula(tex, fonts, out, None);
    };
    let cached = session.lock().ok().and_then(|p| p.math.get(tex).cloned());
    if let Some((layout, name, svg)) = cached {
        if let Some(out) = out {
            std::fs::write(out.join(&name), svg).map_err(|e| e.to_string())?;
        }
        return Ok((layout, name));
    }
    let mut svg = String::new();
    let (layout, name) = paint::formula(tex, fonts, out, Some(&mut svg))?;
    if out.is_none() {
        let mut pool = session.lock().unwrap_or_else(|e| e.into_inner());
        if pool.math.len() < 2048 && pool.svg_bytes + svg.len() <= 16 << 20 {
            pool.svg_bytes += svg.len();
            pool.math
                .insert(tex.to_owned(), (layout.clone(), name.clone(), svg));
        }
    }
    Ok((layout, name))
}
