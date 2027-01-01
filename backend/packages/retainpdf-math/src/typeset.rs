//! 质检和 PDF 共用的公式布局。坐标是 em，原点在基线左端，y 向下。
//! 不执行 TeX 程序。不支持的结构整式报错，不把宏名当作正文绘出。
mod symbols;

type Parse<T> = Result<T, String>;

#[derive(Clone, Debug)]
pub struct Glyph {
    pub ch: char,
    pub x: f64,
    pub y: f64,
    pub size: f64,
}
#[derive(Clone, Debug, Default)]
pub struct Layout {
    pub width: f64,
    pub ascent: f64,
    pub descent: f64,
    pub glyphs: Vec<Glyph>,
    /// 左、上、宽、高。
    pub bars: Vec<[f64; 4]>,
}

impl Layout {
    fn put(&mut self, other: Self, x: f64, y: f64, scale: f64) {
        self.width = self.width.max(x + other.width * scale);
        self.ascent = self.ascent.max(other.ascent * scale - y);
        self.descent = self.descent.max(other.descent * scale + y);
        self.glyphs.extend(other.glyphs.into_iter().map(|g| Glyph {
            ch: g.ch,
            x: x + g.x * scale,
            y: y + g.y * scale,
            size: g.size * scale,
        }));
        self.bars.extend(
            other
                .bars
                .into_iter()
                .map(|[a, b, w, h]| [x + a * scale, y + b * scale, w * scale, h * scale]),
        );
    }
    fn append(&mut self, rhs: Self) {
        self.put(rhs, self.width, 0., 1.);
    }
    fn bar(&mut self, x: f64, y: f64, width: f64) {
        self.bars.push([x, y, width, 0.045]);
        self.ascent = self.ascent.max(-y);
        self.descent = self.descent.max(y + 0.045);
    }
    fn delimit(self, left: char, right: char, p: &Parser<'_>) -> Self {
        let scale = ((self.ascent + self.descent) * 0.96).clamp(1., 4.);
        let y = (self.descent - self.ascent) * 0.5 + 0.25 * scale;
        let mut out = Layout::default();
        if left != '.' {
            out.put(p.glyph(left), 0., y, scale);
        }
        out.append(self);
        if right != '.' {
            out.put(p.glyph(right), out.width, y, scale);
        }
        out
    }
}

#[derive(Copy, Clone, Default)]
enum Face {
    #[default]
    Italic,
    Roman,
    Bold,
    Double,
    Script,
    Fraktur,
    Sans,
    Mono,
}

fn styled(c: char, face: Face) -> char {
    let base = match face {
        Face::Roman => return c,
        Face::Italic if c == 'h' => return 'ℎ',
        Face::Italic => 0x1d434,
        Face::Bold => 0x1d400,
        Face::Double => 0x1d538,
        Face::Script => 0x1d49c,
        Face::Fraktur => 0x1d504,
        Face::Sans => 0x1d5a0,
        Face::Mono => 0x1d670,
    };
    if matches!(face, Face::Double) {
        if let Some(i) = "CHNPQRZ".find(c) {
            return "ℂℍℕℙℚℝℤ".chars().nth(i).unwrap();
        }
    }
    if matches!(face, Face::Script) {
        if let Some(i) = "BEFHILMRego".find(c) {
            return "ℬℰℱℋℐℒℳℛℯℊℴ".chars().nth(i).unwrap();
        }
    }
    if matches!(face, Face::Fraktur) {
        if let Some(i) = "CHIRZ".find(c) {
            return "ℭℌℑℜℨ".chars().nth(i).unwrap();
        }
    }
    let offset = match c {
        'a'..='z' => 26 + c as u32 - 97,
        'A'..='Z' => c as u32 - 65,
        _ => return c,
    };
    char::from_u32(base + offset).unwrap_or(c)
}

/// 几行上下叠起来，各行居中，整体对准公式的中线。
fn stack(rows: Vec<Layout>, gap: f64) -> Layout {
    let width = rows.iter().map(|row| row.width).fold(0., f64::max);
    let (mut body, mut y) = (Layout::default(), 0.);
    for (i, row) in rows.into_iter().enumerate() {
        y += row.ascent + if i == 0 { 0. } else { gap };
        let (x, descent) = ((width - row.width) / 2., row.descent);
        body.put(row, x, y, 1.);
        y += descent;
    }
    let mut out = Layout::default();
    out.put(body, 0., -y / 2. - 0.25, 1.);
    out
}

/// `\text{…}` 里只有普通字和 `\_`、`\{` 这类转义时，原样取出来，空格也留着。返回文字和右花括号后面的部分。
fn plain_text(s: &str) -> Option<(String, &str)> {
    let (mut text, mut chars) = (String::new(), s.char_indices());
    while let Some((at, c)) = chars.next() {
        match c {
            '}' => return Some((text, &s[at + 1..])),
            '{' | '$' => return None,
            '\\' => text.push(chars.next().map(|(_, c)| c).filter(|c| "_{}%&#$ ".contains(*c))?),
            _ => text.push(c),
        }
    }
    None
}

struct Parser<'a> {
    rest: &'a str,
    metrics: &'a dyn Fn(char) -> (f64, f64, f64),
    depth: u32,
    display: bool,
    face: Face,
}
impl Parser<'_> {
    fn glyph(&self, ch: char) -> Layout {
        let (w, ascent, descent) = (self.metrics)(ch);
        Layout {
            width: w,
            ascent,
            descent,
            glyphs: vec![Glyph {
                ch,
                x: 0.,
                y: 0.,
                size: 1.,
            }],
            bars: vec![],
        }
    }
    fn next(&mut self) -> Parse<char> {
        let c = self.rest.chars().next().ok_or("missing argument")?;
        self.rest = &self.rest[c.len_utf8()..];
        Ok(c)
    }
    fn take(&mut self, s: &str) -> bool {
        if let Some(rest) = self.rest.strip_prefix(s) {
            // 控制词必须完整匹配，例如 \rightarrow 不能提前结束 \left ... \right。
            if s.starts_with('\\')
                && s.ends_with(|c: char| c.is_ascii_alphabetic())
                && rest.starts_with(|c: char| c.is_ascii_alphabetic())
            {
                return false;
            }
            self.rest = rest;
            true
        } else {
            false
        }
    }
    fn command(&mut self) -> Parse<String> {
        let n = self
            .rest
            .bytes()
            .take_while(u8::is_ascii_alphabetic)
            .count();
        if n == 0 {
            return Ok(self.next()?.to_string());
        }
        let s = self.rest[..n].to_owned();
        self.rest = self.rest[n..].trim_start();
        Ok(s)
    }
    fn group_name(&mut self) -> Parse<String> {
        self.rest = self.rest.trim_start();
        if !self.take("{") {
            return Err("expected group".into());
        }
        let (s, r) = self.rest.split_once('}').ok_or("missing close brace")?;
        self.rest = r;
        Ok(s.to_owned())
    }
    fn fence(&mut self) -> Parse<char> {
        self.rest = self.rest.trim_start();
        let c = self.next()?;
        if c != '\\' {
            return Ok(c);
        }
        let name = self.command()?;
        match name.as_str() {
            "{" => Ok('{'),
            "}" => Ok('}'),
            "|" => Ok('∥'),
            _ => symbols::symbol(&name).ok_or_else(|| format!("unknown delimiter {name}")),
        }
    }
    fn atom(&mut self) -> Parse<Layout> {
        if self.depth >= 48 {
            return Err("formula nesting limit".into());
        }
        self.depth += 1;
        self.rest = self.rest.trim_start();
        let ch = self.next()?;
        let result = match ch {
            '{' => {
                let old = self.face;
                let result = self.row("}");
                self.face = old;
                result
            }
            '}' => Err("extra close brace".into()),
            '^' | '_' => Err("missing script argument".into()),
            '\\' => {
                let cmd = self.command()?;
                self.macro_box(&cmd)
            }
            '-' => Ok(self.glyph('−')),
            '~' => Ok(Layout {
                width: 0.33,
                ..Layout::default()
            }),
            _ => Ok(self.glyph(styled(ch, self.face))),
        };
        self.depth -= 1;
        result
    }
    fn row(&mut self, end: &str) -> Parse<Layout> {
        let mut row = Layout::default();
        loop {
            self.rest = self.rest.trim_start();
            if end == "@cell" {
                // 一格到列分隔、换行、环境结尾为止；`\substack` 的一行到右花括号为止。
                if self.rest.starts_with(['&', '}'])
                    || self.rest.starts_with(r"\\")
                    || self.rest.starts_with(r"\end")
                {
                    break;
                }
            } else if !end.is_empty() && self.take(end) {
                break;
            }
            if self.rest.is_empty() {
                if end.is_empty() {
                    break;
                }
                return Err(format!("missing closing delimiter {end}"));
            }
            // `a \atop b`：到这一组结尾为止，前面的叠在后面的上面。
            if let Some(infix) = [r"\atop", r"\over", r"\choose"].into_iter().find(|name| self.take(name)) {
                let below = self.row(end)?;
                let stacked = match infix {
                    r"\atop" => stack(vec![row, below], 0.12),
                    _ => self.fraction(row, below, if self.display { 1. } else { 0.79 }, infix == r"\over"),
                };
                return Ok(if infix == r"\choose" { stacked.delimit('(', ')', self) } else { stacked });
            }
            let mut base = if self.rest.starts_with(['^', '_']) {
                Layout::default()
            } else {
                self.atom()?
            };
            let large = base.glyphs.len() == 1 && "∑∏∐⋃⋂⋀⋁".contains(base.glyphs[0].ch);
            let space =
                base.glyphs.len() == 1 && "=≈+−×÷±∓≡≠≤≥<>∝∈∉⊂∼→←⇌⇒".contains(base.glyphs[0].ch);
            let mut limits = large && self.display;
            let (mut up, mut down): (Option<Layout>, Option<Layout>) = (None, None);
            let mut is_prime = false;
            loop {
                self.rest = self.rest.trim_start();
                if self.take(r"\limits") {
                    limits = true;
                    continue;
                }
                if self.take(r"\nolimits") {
                    limits = false;
                    continue;
                }
                let above = if self.take("^") {
                    true
                } else if self.take("_") {
                    false
                } else if self.take("'") {
                    let mut prime = self.glyph('′');
                    while self.take("'") {
                        prime.append(self.glyph('′'))
                    }
                    if up.replace(prime).is_some() {
                        return Err("double superscript".into());
                    }
                    is_prime = true;
                    continue;
                } else {
                    break;
                };
                // `X'^R`：撇号后面可以再接一个上标。
                if above && std::mem::take(&mut is_prime) {
                    let next = self.atom()?;
                    up.get_or_insert_default().append(next);
                    continue;
                }
                let slot = if above { &mut up } else { &mut down };
                if slot.is_some() {
                    return Err("double script".into());
                }
                *slot = Some(self.atom()?);
            }
            let (w, a, d) = (base.width, base.ascent, base.descent);
            if limits {
                let width = [&up, &down]
                    .into_iter()
                    .flatten()
                    .fold(w, |w, l| w.max(l.width * 0.7));
                let mut centered = Layout::default();
                centered.put(base, (width - w) / 2., 0., 1.);
                base = centered;
                for (v, top) in [(up, true), (down, false)] {
                    if let Some(v) = v {
                        let x = (width - v.width * 0.7) / 2.;
                        let y = if top {
                            -a - 0.09 - v.descent * 0.7
                        } else {
                            d + 0.09 + v.ascent * 0.7
                        };
                        base.put(v, x, y, 0.7);
                    }
                }
            } else {
                let mut raised = -0.3;
                if let Some(v) = up {
                    let y = (-a + 0.31).min(-0.43);
                    raised = y + v.descent * 0.7;
                    base.put(v, w, y, 0.7)
                }
                if let Some(v) = down {
                    // 两行的下标（`\atop`、`\substack`）比一行高，往下让，不碰上标
                    let top = if v.ascent > 1. { raised + 0.08 + v.ascent * 0.7 } else { 0.26 };
                    base.put(v, w, (d + 0.06).max(top), 0.7)
                }
            }
            if space && row.width > 0. {
                row.width += 0.16
            }
            row.append(base);
            if space {
                row.width += 0.16
            }
        }
        Ok(row)
    }
    fn macro_box(&mut self, cmd: &str) -> Parse<Layout> {
        let mut b = Layout::default();
        match cmd {
            "left" => {
                let left = self.fence()?;
                let body = self.row(r"\right")?;
                let right = self.fence()?;
                return Ok(body.delimit(left, right, self));
            }
            "big" | "Big" | "bigg" | "Bigg" | "bigl" | "bigr" | "Bigl" | "Bigr" | "biggl"
            | "biggr" | "Biggl" | "Biggr" | "middle" => {
                let c = self.fence()?;
                if c != '.' {
                    b.put(self.glyph(c), 0., 0.10, 1.3);
                }
            }
            "begin" => return self.matrix(),
            "frac" | "tfrac" | "dfrac" | "binom" | "tbinom" | "dbinom" | "overset" | "underset"
            | "stackrel" => {
                let top = self.atom()?;
                let bot = self.atom()?;
                let stack = matches!(cmd, "overset" | "underset" | "stackrel");
                let s = if stack {
                    0.65
                } else if cmd.starts_with('d') || self.display {
                    1.
                } else {
                    0.79
                };
                let t = if stack { 1. } else { s };
                let w = (top.width * s).max(bot.width * t) + 0.16;
                let (a, d) = if cmd == "underset" {
                    (bot.descent + 0.08 + top.ascent * s, 0.)
                } else if stack {
                    (-bot.ascent - 0.08 - top.descent * s, 0.)
                } else {
                    (-0.38 - top.descent * s, -0.12 + bot.ascent * t)
                };
                let x = (w - top.width * s) * 0.5;
                let y = (w - bot.width * t) * 0.5;
                b.put(top, x, a, s);
                b.put(bot, y, d, t);
                b.width = w;
                if cmd.ends_with("binom") {
                    return Ok(b.delimit('(', ')', self));
                }
                if !stack {
                    b.bar(0., -0.27, w)
                }
            }
            "surd" => {
                let root = self.glyph('√');
                let y = 0.1 - root.descent;
                b.put(root, 0., y, 1.);
            }
            // 矩阵以外的换行：行内公式排成一行，和 MathJax 一样不理会。
            "\\" => {}
            "not" => {
                let base = self.atom()?;
                let negated = match base.glyphs[..] {
                    [Glyph { ch, .. }] => "∈∉⊂⊄⊃⊅⊆⊈⊇⊉=≠≡≢∼≁≃≄≅≇≈≉≤≰≥≱<≮>≯∣∤∥∦∃∄".chars().collect::<Vec<_>>()
                        .chunks(2).find(|pair| pair[0] == ch).map(|pair| pair[1]),
                    _ => None,
                };
                if let Some(ch) = negated {
                    return Ok(self.glyph(ch));
                }
                let slash = self.glyph('/');
                let x = (base.width - slash.width) / 2.;
                let width = base.width;
                b = base;
                b.put(slash, x, 0., 1.);
                b.width = width;
            }
            "boxed" | "fbox" => {
                let body = self.atom()?;
                let (pad, line) = (0.2, 0.045);
                let (w, top, bottom) = (body.width + 2. * pad, -body.ascent - pad, body.descent + pad);
                b.put(body, pad, 0., 1.);
                b.width = w;
                b.bar(0., top, w);
                b.bar(0., bottom - line, w);
                b.bars.push([0., top, line, bottom - top]);
                b.bars.push([w - line, top, line, bottom - top]);
            }
            "xrightarrow" | "xleftarrow" => {
                let below = if self.take("[") { Some(self.row("]")?) } else { None };
                let above = self.atom()?;
                let label = below.iter().fold(above.width, |w, l| w.max(l.width)) * 0.7;
                let head = self.glyph(if cmd == "xrightarrow" { '→' } else { '←' });
                let w = (label + 0.5).max(head.width);
                let rest = w - head.width;
                // 杆对准箭头的中线，各字体的箭头高低不一样
                let shaft = (head.descent - head.ascent) / 2. - 0.0225;
                let (x, bar) = if cmd == "xrightarrow" { (rest, 0.) } else { (0., head.width * 0.5) };
                b.put(head, x, 0., 1.);
                b.width = w;
                if rest > 0. {
                    b.bar(bar, shaft, rest + (w - rest) * 0.5);
                }
                for (text, is_above) in [(Some(above), true), (below, false)] {
                    let Some(text) = text else { continue };
                    let y = if is_above { -0.5 - text.descent * 0.7 } else { 0.05 + text.ascent * 0.7 };
                    let x = (w - text.width * 0.7) / 2.;
                    b.put(text, x, y, 0.7);
                }
            }
            "substack" => {
                self.rest = self.rest.trim_start();
                if !self.take("{") {
                    return Err("expected group".into());
                }
                let mut rows = Vec::new();
                loop {
                    rows.push(self.row("@cell")?);
                    if self.take(r"\\") {
                        continue;
                    }
                    if self.take("}") {
                        break;
                    }
                    return Err("bad substack".into());
                }
                return Ok(stack(rows, 0.12));
            }
            "sqrt" => {
                let index = if self.take("[") {
                    Some(self.row("]")?)
                } else {
                    None
                };
                let body = self.atom()?;
                // 不同字体的根号基线相差很大。让实际轮廓顶端接上横线，底端刚好容纳被开方项。
                let root = self.glyph('√');
                let s = (body.ascent + body.descent + 0.16) / (root.ascent + root.descent).max(0.2);
                let w = root.width * s;
                let y = -body.ascent - 0.12 + root.ascent * s;
                if let Some(i) = index {
                    b.put(i, 0., -0.35 * s, 0.48)
                }
                b.put(root, 0., y, s);
                b.bar(w - 0.06, -body.ascent - 0.12, body.width + 0.12);
                b.put(body, w, 0., 1.);
            }
            "overline" | "bar" | "underline" | "dot" | "ddot" | "hat" | "widehat" | "vec"
            | "overrightarrow" | "overleftarrow" | "tilde" | "widetilde" | "check" | "breve" | "acute" | "grave"
            | "mathring" => {
                b = self.atom()?;
                if matches!(cmd, "bar" | "overline" | "underline") {
                    b.bar(
                        0.,
                        if cmd == "underline" {
                            b.descent + 0.06
                        } else {
                            -b.ascent - 0.08
                        },
                        b.width,
                    );
                } else {
                    let mark = self.glyph(match cmd {
                        "dot" => '˙',
                        "ddot" => '¨',
                        "vec" | "overrightarrow" => '→',
                        "overleftarrow" => '←',
                        "hat" | "widehat" => 'ˆ',
                        "check" => 'ˇ',
                        "breve" => '˘',
                        "acute" => '´',
                        "grave" => '\u{60}',
                        "mathring" => '˚',
                        _ => '˜',
                    });
                    let x = (b.width - mark.width * 0.75) / 2.;
                    b.put(
                        mark,
                        x,
                        if matches!(cmd, "vec" | "overrightarrow" | "overleftarrow") {
                            -b.ascent - 0.02
                        } else {
                            -b.ascent + 0.36
                        },
                        0.75,
                    );
                }
            }
            "mathrm" | "mathit" | "mathscr" | "mathcal" | "mathbb" | "mathfrak" | "mathsf"
            | "mathtt" | "mathbf" | "pmb" | "boldsymbol" | "bm" | "text" | "textrm" | "textit"
            | "textbf" | "texttt" | "textsf" | "textnormal" | "operatorname" | "mbox" | "mathnormal" | "mathop"
            | "mathbin" | "mathrel" | "mathord" | "mathinner" | "mathopen" | "mathclose"
            | "hbox" => {
                if cmd == "operatorname" {
                    self.take("*");
                }
                let old = self.face;
                self.face = match cmd {
                    "mathit" | "textit" | "mathnormal" => Face::Italic,
                    "mathscr" | "mathcal" => Face::Script,
                    "mathbb" => Face::Double,
                    "mathfrak" => Face::Fraktur,
                    "mathsf" | "textsf" => Face::Sans,
                    "mathtt" | "texttt" => Face::Mono,
                    "mathbf" | "pmb" | "boldsymbol" | "bm" | "textbf" => Face::Bold,
                    _ => Face::Roman,
                };
                if (cmd.starts_with("text") || cmd.ends_with("box")) && self.rest.starts_with('{') {
                    if let Some((s, r)) = plain_text(&self.rest[1..]) {
                        for c in s.chars() {
                            b.append(self.glyph(styled(c, self.face)))
                        }
                        self.rest = r;
                    } else {
                        b = self.atom()?
                    }
                } else {
                    b = self.atom()?
                }
                self.face = old;
            }
            "sin" | "cos" | "tan" | "csc" | "sec" | "cot" | "arcsin" | "arccos" | "arctan"
            | "sinh" | "cosh" | "tanh" | "coth" | "log" | "ln" | "lg" | "exp" | "lim" | "liminf"
            | "limsup" | "inf" | "sup" | "max" | "min" | "det" | "gcd" | "ker" | "arg" | "dim"
            | "deg" | "mod" | "bmod" | "Pr" | "hom" => {
                for ch in cmd.chars() {
                    b.append(self.glyph(ch))
                }
                b.width += 0.12;
            }
            "label" => {
                self.group_name()?;
            }
            "rm" | "it" | "bf" | "sf" | "tt" | "cal" => {
                self.face = match cmd {
                    "rm" => Face::Roman,
                    "bf" => Face::Bold,
                    "cal" => Face::Script,
                    "sf" => Face::Sans,
                    "tt" => Face::Mono,
                    _ => Face::Italic,
                }
            }
            "displaystyle" | "textstyle" | "scriptstyle" | "scriptscriptstyle" | "normalfont"
            | "tiny" | "scriptsize" | "footnotesize" | "small" | "normalsize" | "large"
            | "relax" | "noindent" | "nonumber" | "notag" | "allowbreak" => {}
            "quad" | "qquad" | "," | "!" | ":" | ";" | " " | "enspace" | "thinspace"
            | "quadspace" | ">" => {
                b.width = match cmd {
                    "qquad" => 2.,
                    "quad" => 1.,
                    "!" => -0.16,
                    "," | "thinspace" => 0.16,
                    "enspace" => 0.5,
                    _ => 0.24,
                }
            }
            "{" | "}" | "_" | "%" | "#" | "&" | "$" | "^" => {
                b = self.glyph(cmd.chars().next().unwrap())
            }
            "|" => b = self.glyph('∥'),
            _ => {
                let c = symbols::symbol(cmd).ok_or_else(|| format!("undefined macro \\{cmd}"))?;
                if self.display && "∑∏∐⋃⋂⋀⋁∫∮∯∬∭".contains(c) {
                    b.put(self.glyph(c), 0., 0.1, 1.4)
                } else {
                    b = self.glyph(c)
                }
            }
        }
        Ok(b)
    }
    fn fraction(&self, top: Layout, bottom: Layout, scale: f64, has_bar: bool) -> Layout {
        let w = top.width.max(bottom.width) * scale + 0.16;
        let (x, y) = ((w - top.width * scale) / 2., (w - bottom.width * scale) / 2.);
        let (up, down) = (-0.38 - top.descent * scale, -0.12 + bottom.ascent * scale);
        let mut b = Layout::default();
        b.put(top, x, up, scale);
        b.put(bottom, y, down, scale);
        b.width = w;
        if has_bar {
            b.bar(0., -0.27, w);
        }
        b
    }
    fn matrix(&mut self) -> Parse<Layout> {
        let name = self.group_name()?;
        let (l, r) = match name.as_str() {
            "matrix" | "smallmatrix" | "aligned" | "align" | "alignedat" | "align*"
            | "gathered" | "split" | "equation" | "equation*" => ('.', '.'),
            "array" => {
                self.group_name()?;
                ('.', '.')
            }
            "pmatrix" => ('(', ')'),
            "bmatrix" => ('[', ']'),
            "Bmatrix" => ('{', '}'),
            "vmatrix" => ('|', '|'),
            "Vmatrix" => ('∥', '∥'),
            "cases" => ('{', '.'),
            _ => return Err(format!("unknown environment {name}")),
        };
        let mut rows = Vec::new();
        let mut widths: Vec<f64> = Vec::new();
        let mut cols = Vec::new();
        let mut cell = Layout::default();
        let mut rules = Vec::new();
        loop {
            self.rest = self.rest.trim_start();
            if cols.is_empty() && self.take(r"\hline") {
                rules.push(rows.len());
                continue;
            }
            let end = self.take(r"\end");
            let newline = !end && self.take(r"\\");
            if end || newline || self.take("&") {
                if widths.len() <= cols.len() {
                    widths.push(0.)
                }
                widths[cols.len()] = widths[cols.len()].max(cell.width);
                cols.push(std::mem::take(&mut cell));
                if end || newline {
                    rows.push(std::mem::take(&mut cols))
                }
                if end {
                    if self.group_name()? != name {
                        return Err("mismatched environments".into());
                    }
                    break;
                }
            } else {
                let saved = self.rest;
                // 在最外层的列分隔处停下，花括号和内嵌环境由 atom 自己消耗。
                cell.append(self.row("@cell")?);
                if saved == self.rest {
                    return Err("bad matrix".into());
                }
            }
        }
        // 最后一条横线后面不另起一行
        if rules.last() == Some(&(rows.len() - 1)) && rows.last().is_some_and(|row: &Vec<Layout>| row.len() == 1 && row[0].width == 0.) {
            rows.pop();
        }
        let mut b = Layout::default();
        let mut y = 0.;
        let mut tops = vec![0.];
        for row in rows {
            let mut x = 0.;
            let a = row.iter().map(|c| c.ascent).fold(0.75, f64::max);
            let d = row.iter().map(|c| c.descent).fold(0.24, f64::max);
            for (i, c) in row.into_iter().enumerate() {
                let gap = widths[i] - c.width;
                let dx = if name.starts_with("align") {
                    if i % 2 == 0 {
                        gap
                    } else {
                        0.
                    }
                } else if name == "cases" {
                    0.
                } else {
                    gap * 0.5
                };
                b.put(c, x + dx, y + a, 1.);
                x += widths[i] + 0.72;
            }
            y += a + d + 0.28;
            tops.push(y);
        }
        let width = b.width;
        for row in rules {
            let y = tops.get(row).copied().unwrap_or(y) - 0.16;
            b.bars.push([0., y, width, 0.045]);
        }
        let mut out = Layout::default();
        out.put(b, 0., -0.5 * (y - 0.28) - 0.25, 1.);
        Ok(out.delimit(l, r, self))
    }
}

pub fn layout(tex: &str, display: bool, width: &dyn Fn(char) -> f64) -> Parse<Layout> {
    layout_measured(tex, display, &|c| (width(c), 0.74, 0.20))
}

/// 字形数据为以 em 计的进宽、上伸、下伸。
pub fn layout_measured(
    tex: &str,
    display: bool,
    metrics: &dyn Fn(char) -> (f64, f64, f64),
) -> Parse<Layout> {
    if tex.len() > 16384 {
        return Err("formula too long".into());
    }
    let mut parser = Parser {
        rest: tex,
        metrics,
        display,
        depth: 0,
        face: Face::Italic,
    };
    let result = parser.row("")?;
    if !result.width.is_finite() || result.ascent + result.descent > 128. {
        return Err("formula too large".into());
    }
    Ok(result)
}
