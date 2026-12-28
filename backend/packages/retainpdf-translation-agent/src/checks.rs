//! 逐块校验模型交回的译文：错误的块会单独重翻一次；警告只记下来给人看；info 只用来算指标。
use crate::contract::{Issue, Severity};
use crate::memory::{find_terms, fold_dashes, Category, Named, TermStatus};
use crate::text::{cell, is_lower, length, listed, rstrip};
use retainpdf_json::Value;
use retainpdf_py as py;
use retainpdf_regex::{regex, Flags, Lenient, Regex};
use std::collections::{BTreeSet, HashMap, HashSet};

/// 判对判错的规则改了就升，正式流程据此不再沿用旧的进度和断点（请求缓存照用）。每一版改了什么见 Python 那边的 `checks.py`。
pub const CHECKS_VERSION: &str = "translation-agent-checks-12";
/// 原文不到这么多字（去掉公式等）不查「太短」：短标题翻成中文本来就短。
const SHORT_SOURCE: usize = 40;

// ── 模式 ────────────────────────────────────────────────────────────────────

/// 公式。独立公式 `$$ … $$` 整个算一个；`\$` 是字面的美元符，不算公式边界。
pub fn formula() -> &'static Regex {
    regex!(r"(?<!\\)\$\$[^$]+\$\$|(?<!\\)\$[^$]+(?<!\\)\$")
}

pub fn code() -> &'static Regex {
    regex!(r"`[^`\n]+`")
}

pub fn cjk() -> &'static Regex {
    regex!(r"[一-鿿]")
}

fn citation() -> &'static Regex {
    regex!(r"\[\d+(?:\s*[,–-]\s*\d+)*\]")
}

fn footnote_mark() -> &'static Regex {
    regex!(r"\{\{fn:[^}]+\}\}")
}

/// 网址、邮箱、不带 http 的域名。
fn url() -> &'static Regex {
    regex!(
        r"(?:https?://|www\.)\S+|\S+@\S+\.\w+|\b[\w-]+(?:\.[\w-]+)*\.(?:com|org|edu|net|gov|io|info|ac|uk|cn|de|fr|jp)\b(?:/\S*)?"
    )
}

/// 书名号、引号、括号里的。
fn quoted() -> &'static Regex {
    regex!(r"《[^》]*》|“[^”]*”|「[^」]*」|（[^）]*）|\([^)]*\)")
}

/// 要翻的英文词：小写或首字母大写、三个字母以上。
fn prose_word() -> &'static Regex {
    regex!(r"\b[A-Za-z][a-z]{2,}\b")
}

fn dollar() -> &'static Regex {
    regex!(r"(?<!\\)\$")
}

/// 去掉行内代码、公式、引用、脚注标记。
pub fn without_marks(text: &str) -> String {
    let text = formula().swap(" ", &code().swap(" ", text));
    footnote_mark().swap(" ", &citation().swap(" ", &text))
}

// ── 整理模型交回的译文 ──────────────────────────────────────────────────────

/// 未转义的 `$` 成对，行内代码里的不算。
fn dollars_balanced(text: &str) -> bool {
    dollar().count(&code().swap(" ", text)).is_multiple_of(2)
}

/// `$` 加数字后面到下一个 `$` 之间像公式（"$1 / r^{2}$"），就不是价格（"$12.59 to $17"）：去掉 LaTeX 命令后没有英文词，
/// 并且有公式符号，或者收尾的 `$` 前面不是空格（"$2 L+1$"；价格到下一个价格之间总要隔空格）。
fn opens_formula(text: &str, start: usize) -> bool {
    let Ok(Some(close)) = dollar().search_at(text, start + 1) else { return false };
    // "US$5"
    if text[..start].ends_with(|char: char| char.is_ascii_alphabetic()) {
        return false;
    }
    let inside = &text[start + 1..close.start()];
    if regex!(r"[A-Za-z]{3,}").hits(&regex!(r"\\[A-Za-z]+").swap(" ", inside)) {
        return false;
    }
    let price_word = regex!(r"\b(?:to|or|an|in|at|of|on|by|up|is|as|US|HK|NT|CA|AU|NZ|SG)\b");
    regex!(r"[\^_{}\\=<>/]").hits(inside)
        || !inside.ends_with(py::is_space) && !cjk().hits(inside) && !price_word.hits(inside)
}

/// 价格里的 `$`（"$12.59"）写成 `\$`：不算公式边界，排版认它是字面的美元符。已经转义过的、数字开头的公式不动。
pub fn escape_currency(text: &str) -> String {
    // `$` 紧跟数字（不隔空格），数字后面不是公式的东西。OCR 的公式写成 "$ … $"，价格写成 "$12.59"
    let currency = regex!(
        r"(?<![\\$])\$(?=\d(?:[\d,]*\d)?(?:\.\d+)?(?!\d)(?![,.]?\d)(?!\s*[=+*<>^_{}|\\$])(?![\^_{}\\$]))"
    );
    let (mut out, mut last) = (String::with_capacity(text.len()), 0);
    // 正在公式里：等着收尾的 `$` 或 `$$`
    let mut closing = None::<&str>;
    for found in dollar().each(text) {
        let at = found.start();
        if at < last {
            continue;
        }
        let rest = &text[at..];
        let end = match closing {
            Some(mark) if !rest.starts_with(mark) => continue,
            Some(mark) => {
                closing = None;
                at + mark.len()
            }
            None if currency.lead_at(text, at).is_some() && !opens_formula(text, at) => {
                out.push_str(&text[last..at]);
                out.push_str("\\$");
                last = at + 1;
                continue;
            }
            None => {
                let mark = if rest.starts_with("$$") { "$$" } else { "$" };
                closing = Some(mark);
                at + mark.len()
            }
        };
        out.push_str(&text[last..end]);
        last = end;
    }
    out + &text[last..]
}

/// 引用编号写成全角（"［8，14］"）的换回半角，免得当成引用丢了。
fn normalize_citations(text: &str) -> String {
    let plain = |char| match char {
        '［' => '[',
        '］' => ']',
        '，' | '、' => ',',
        '—' | '~' | '～' => '–',
        other => other,
    };
    regex!(r"[\[［]\s*\d+(?:\s*[,，、–—~～-]\s*\d+)*\s*[\]］]")
        .swap_with(text, |found| found.as_str().chars().map(plain).collect())
}

/// 中文译文里的直引号换成中文引号：成对的 `"` 依次换成 “ ”（单数个不动，免得配错），引着中文的 '…' 换成 ‘…’。
/// 公式、行内代码、脚注标记里的不动；没有中文的译文不动。
fn normalize_quotes(text: &str) -> String {
    if !cjk().hits(text) {
        return text.to_owned();
    }
    let protected = regex!(r"`[^`\n]+`|(?<!\\)\$\$[^$]+\$\$|(?<!\\)\$[^$]+(?<!\\)\$|\{\{fn:[^}]+\}\}");
    let spans: Vec<_> = protected.each(text).map(|found| found.span()).collect();
    let starts = [0].into_iter().chain(spans.iter().map(|span| span.end));
    let ends = spans.iter().map(|span| span.start).chain([text.len()]);
    let plain: Vec<&str> = starts.zip(ends).map(|(start, end)| &text[start..end]).collect();
    let is_paired = plain.iter().map(|part| part.matches('"').count()).sum::<usize>().is_multiple_of(2);
    let single = regex!(r"'([^'\n]{0,60}[\u4e00-\u9fff][^'\n]{0,60})'");
    let (mut out, mut is_open) = (String::with_capacity(text.len()), false);
    for (index, part) in plain.into_iter().enumerate() {
        if let Some(span) = index.checked_sub(1).map(|before| spans[before].clone()) {
            out.push_str(&text[span]);
        }
        let mut fixed = String::with_capacity(part.len());
        for char in part.chars() {
            if char == '"' && is_paired {
                is_open = !is_open;
                fixed.push(if is_open { '“' } else { '”' });
            } else {
                fixed.push(char);
            }
        }
        out.push_str(&single.swap_with(&fixed, |found| format!("‘{}’", found.group(1).unwrap_or(""))));
    }
    out
}

/// 去掉末尾的一个句读（`\,`、`\;` 是间距命令，`...`、`. . .` 是省略号，都不算）；没有就原样返回。
fn without_tail_punctuation(inside: &str) -> &str {
    let stripped = rstrip(inside);
    let Some(front) = stripped.strip_suffix(|char| ".,;:，。；：、".contains(char)) else { return inside };
    if front.ends_with('\\') || regex!(r"\.\s*\.$").hits(stripped) {
        return inside;
    }
    match rstrip(front) {
        "" => inside,
        front => front,
    }
}

/// OCR 常把句号、逗号框进公式（"$ M_{S}. $"）；译文在公式后面又有中文标点的，公式里那个去掉。
fn drop_doubled_punctuation(text: &str) -> String {
    let punctuation = regex!(r"\s*[，。；：、！？）］】」』”’]");
    formula().swap_with(text, |found| {
        let formula = found.as_str();
        let inside = &formula[1..formula.len() - 1];
        let trimmed = without_tail_punctuation(inside);
        if formula.starts_with("$$") || trimmed == inside || punctuation.lead_at(text, found.end()).is_none() {
            return formula.to_owned();
        }
        format!("${trimmed}{}$", if inside.starts_with(py::is_space) { " " } else { "" })
    })
}

/// 模型交回的译文统一收拾一遍：价格的 `$` 转义、直引号换中文引号、全角的引用编号换回半角、公式里多出来的句末标点去掉。
pub fn normalize_translation(text: &str) -> String {
    drop_doubled_punctuation(&normalize_citations(&normalize_quotes(&escape_currency(text))))
}

/// 公式比较用的写法：只差 `$`、空白、间距命令、末尾句读、同义命令的是同一个公式。
fn formula_key(formula: &str) -> String {
    let inside = py::strip(formula);
    squash_formula(without_tail_punctuation(inside.get(1..inside.len().saturating_sub(1)).unwrap_or("")))
}

fn squash_formula(inside: &str) -> String {
    let inside = regex!(r"\\(?:left|right)(?![A-Za-z])|\\(?:quad|qquad)(?![A-Za-z])|\\[,;:! ]|~").swap("", inside);
    let inside = regex!(r"\\(ne|le|ge)q(?![A-Za-z])").swap(r"\\\1", &inside);
    let inside = regex!(r"\\(?:rightarrow)(?![A-Za-z])").swap(r"\\to", &inside);
    regex!(r"\s+").swap("", &inside)
}

/// `Counter(a) - Counter(b)`，展开、排好。
fn lost<T: Ord + Clone + std::hash::Hash>(source: &[T], out: &[T]) -> Vec<T> {
    let mut left: HashMap<&T, usize> = HashMap::new();
    out.iter().for_each(|item| *left.entry(item).or_default() += 1);
    let mut items: Vec<T> = source
        .iter()
        .filter(|item| match left.get_mut(item) {
            Some(count) if *count > 0 => {
                *count -= 1;
                false
            }
            _ => true,
        })
        .cloned()
        .collect();
    items.sort_unstable();
    items
}

fn formulas(text: &str) -> Vec<String> {
    formula().texts(&code().swap(" ", text)).into_iter().map(str::to_owned).collect()
}

/// 模型把原文公式改了一点点（多半是顺手「修」了 OCR 认错的符号）：换回原文的写法。返回（新译文，换回了哪些原文公式）。
///
/// 只换「原文有、译文没有」和「译文有、原文没有」里相似度 ≥ 0.85 的一对。模型改得对的不换回去：只差句末标点、间距写法的；
/// 把公式后面的字并进公式的；原文括号不成对、模型补齐了的。
pub fn restore_formulas(source: &str, translation: &str) -> (String, Vec<String>) {
    if translation.is_empty() {
        return (String::new(), Vec::new());
    }
    let mut translation = normalize_translation(translation);
    if !source.contains(r"\\") {
        // 模型照请求 JSON 里的写法交回了两个反斜杠，就并成一个
        let doubled = regex!(r"\\\\(?=[A-Za-z{}|,;! ])");
        translation = formula().swap_with(&translation, |found| doubled.swap(r"\\", found.as_str()));
    }
    let keyed = |text: &str| formulas(text).into_iter().map(|formula| (formula_key(&formula), formula)).collect::<Vec<_>>();
    let (from, to) = (keyed(source), keyed(&translation));
    let extra = |these: &[(String, String)], those: &[(String, String)]| -> Vec<(String, String)> {
        let keys = |items: &[(String, String)]| items.iter().map(|(key, _)| key.clone()).collect::<Vec<_>>();
        let only: HashSet<String> = lost(&keys(these), &keys(those)).into_iter().collect();
        these.iter().filter(|(key, _)| only.contains(key)).cloned().collect()
    };
    let (mut missing, added) = (extra(&from, &to), extra(&to, &from));
    // 模型重新划了公式的边界（并进后面的字、挪出去几个字），去掉 `$` 以后原文里就有
    let plain_source = squash_formula(&source.replace('$', ""));
    let mut restored = Vec::new();
    for (key, formula) in added {
        let mut best = (0, -1.0);
        for (at, (candidate, _)) in missing.iter().enumerate() {
            let ratio = py::difflib::ratio(&key, candidate);
            if ratio > best.1 {
                best = (at, ratio);
            }
        }
        if best.1 < 0.85 {
            continue;
        }
        let original = missing[best.0].1.clone();
        // 和 Python 的 `list.remove` 一样，去掉第一个写法相同的
        let at = missing.iter().position(|(_, other)| *other == original).unwrap_or(best.0);
        let (best_key, _) = missing.remove(at);
        let is_regrouped = (key.contains(&best_key) || best_key.contains(&key)) && plain_source.contains(&key);
        if is_regrouped || brackets_balanced(&key) && !brackets_balanced(&best_key) {
            continue;
        }
        translation = translation.replacen(&formula, &original, 1);
        restored.push(original);
    }
    (drop_doubled_punctuation(&translation), restored)
}

fn brackets_balanced(key: &str) -> bool {
    [('(', ')'), ('[', ']'), ('{', '}')].iter().all(|(a, b)| key.matches(*a).count() == key.matches(*b).count())
}

// ── 长度 ────────────────────────────────────────────────────────────────────

/// 排出来大约占多少个字：脚注标记是一个上标字，公式按源码长度的一半估。
pub fn visible_length(text: &str) -> usize {
    let text = footnote_mark().swap("¹", text);
    formula().swap_with(&text, |found| "x".repeat(((length(found.as_str()) - 2) / 2).max(1))).chars().count()
}

/// 正文有多长：去掉公式、标记、行内代码，空白压成一个。
pub fn prose_length(text: &str) -> usize {
    length(&py::squeeze(&without_marks(text)))
}

// ── 整块不用翻 ──────────────────────────────────────────────────────────────

/// 整块只是引注（作者、年份、页码，或 Ibid.），没有要翻的话。
fn is_citation_only(text: &str) -> bool {
    const PAGES: &str = r"(?:\s*,\s*(?:pp?\.\s*)?[\divxlc]+(?:\s*[–-]\s*[\divxlc]+)?(?:n\d+)?)*";
    // 作者：一个；两个（A and B）；三个以上（A, B, and C）；或 et al.
    const AUTHORS: &str = r"[A-Z][\w'’.-]+(?:(?:\s*,\s*[A-Z][\w'’.-]+)*,?\s+(?:and|&)\s+[A-Z][\w'’.-]+|\s+et\s+al\.)?";
    fn part() -> String {
        format!(r"(?:(?i:see\s+(?:also\s+)?|cf\.\s+))?(?:{AUTHORS}\s+(?:\d{{4}}[a-z]?|n\.d\.){PAGES}|(?i:ibid)\.?{PAGES})")
    }
    regex!(&format!(r"^\s*(?:\d{{1,4}}\.?\s+)?{0}(?:\s*;\s*{0})*\s*\.?\s*$", part()))
        .hits(py::strip(&footnote_mark().swap(" ", text)))
}

/// 整块没有要翻的话时给出原因：`skip_citation_only` 只有引注，`skip_no_prose` 去掉公式、代码、角标、网址以后一个英文词都没有。
/// 原文有中文的不算。
pub fn nothing_to_translate(text: &str) -> Option<&'static str> {
    if py::strip(text).is_empty() || cjk().hits(text) {
        None
    } else if is_citation_only(text) {
        Some("skip_citation_only")
    } else {
        // 四个字母以上的全大写词也算词（书名页的 "THE INTERLOPER"）；三个字母的多是缩写
        let word = regex!(r"\b(?:[A-Za-z][a-z]{2,}|[A-Z]{4,})\b");
        (!word.hits(&url().swap(" ", &without_marks(text)))).then_some("skip_no_prose")
    }
}

// ── 校验 ────────────────────────────────────────────────────────────────────

/// 只拿 ASCII 字母数字当边界：中文紧挨着数字（「图1.1」）照样认得。
fn numbers(text: &str) -> Vec<String> {
    let number = regex!(r"(?<![A-Za-z0-9_.])\d+(?:\.\d+)*(?![A-Za-z0-9_])");
    number.texts(&without_marks(text)).into_iter().map(str::to_owned).collect()
}

/// 小数字写成中文数字也算保留（"level-2 heading" → 「二级标题」）。
fn chinese_digits(number: &str) -> &'static str {
    match number {
        "1" => "一",
        "2" => "二两",
        "3" => "三",
        "4" => "四",
        "5" => "五",
        "6" => "六",
        "7" => "七",
        "8" => "八",
        "9" => "九",
        "10" => "十",
        _ => "",
    }
}

/// 原文里有、译文里找不到的数字。
fn lost_numbers(source: &str, translation: &str, plain_out: &str) -> Vec<String> {
    let known: HashSet<String> = formulas(source).iter().map(|formula| formula_key(formula)).collect();
    // 原文正文里的数字被译文套进了公式（"n/2" → "$n/2$"）：数数字时这种公式按普通文字算
    let unwrapped = formula().swap_with(translation, |found| {
        let formula = found.as_str();
        if known.contains(&formula_key(formula)) { formula } else { &formula[1..formula.len() - 1] }.to_owned()
    });
    let mut lost = lost(&numbers(source), &numbers(&unwrapped));
    lost.retain(|number| !chinese_digits(number).chars().any(|digit| plain_out.contains(digit)));
    lost
}

/// `translation` 是 `None`：模型没有交回这一块。
pub fn check_block(source: &str, translation: Option<&str>) -> Vec<Issue> {
    let Some(translation) = translation else {
        return vec![Issue::error("missing", "agent 没有交回这一块")];
    };
    if py::strip(translation).is_empty() {
        return vec![Issue::error("empty", "译文是空的")];
    }
    let mut issues = Vec::new();
    // 公式不和原文逐个比，只查 `$` 成对——不成对的话后面整段都会被当成公式排
    if !dollars_balanced(translation) {
        issues.push(Issue::error("formula_unbalanced", "`$` 不成对"));
    }
    for (name, pattern, label) in [
        ("code_changed", code(), "行内代码要原样保留"),
        ("citation_lost", citation(), "引用标记丢了"),
        ("footnote_mark_lost", footnote_mark(), "脚注标记丢了"),
    ] {
        let lost = lost(&pattern.texts(source), &pattern.texts(translation));
        if !lost.is_empty() {
            issues.push(Issue::error(name, format!("{label}：{}", listed(&lost))));
        }
    }
    let (plain_source, plain_out) = (without_marks(source), without_marks(translation));
    let numbers = lost_numbers(source, translation, &plain_out);
    if !numbers.is_empty() {
        issues.push(Issue::warn("number_lost", format!("数字可能丢了：{}", listed(&numbers))));
    }
    // 中文译文里不该凭空出现的文字：西里尔、希伯来、阿拉伯、泰文、日文假名、韩文。希腊字母不算（「α 螺旋」是正常写法）
    let foreign = regex!(r"[\u0400-\u04ff\u0590-\u05ff\u0600-\u06ff\u0e00-\u0e7f\u3040-\u30ff\uac00-\ud7af]+");
    let foreign: BTreeSet<&str> = foreign.texts(&plain_out).into_iter().filter(|word| !plain_source.contains(word)).collect();
    if !foreign.is_empty() {
        let shown: Vec<&str> = foreign.into_iter().take(5).collect();
        issues.push(Issue::error("foreign_script", format!("译文里冒出原文没有的外文：{}", listed(&shown))));
    }
    let has_chinese = cjk().hits(&plain_out);
    let unquoted = quoted().swap(" ", &plain_out);
    // 中文中间紧贴着的小写英文词（「实际上those崩溃」）：模型漏翻的残片
    let stray = regex!(r"(?<=[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef])([a-z]{2,})(?=[\u4e00-\u9fff])").texts(&unquoted);
    if !stray.is_empty() && has_chinese {
        let shown = listed(&stray[..stray.len().min(5)]);
        issues.push(Issue::error("stray_english", format!("中文句子里夹着英文词：{shown}")));
    }
    let latin_word = regex!(r"[A-Za-z]{3,}");
    // 原文没有要翻的英文词（样品名、缩写、网址）时，原样交回不算没翻
    let is_prose = !cjk().hits(&plain_source) && prose_word().hits(&url().swap(" ", &plain_source)) && !is_citation_only(source);
    if is_prose {
        if py::strip(translation) == py::strip(source) {
            issues.push(Issue::error("untranslated", "译文和原文一模一样"));
        } else if !has_chinese && latin_word.count(&plain_source) >= 3 {
            issues.push(Issue::error("no_chinese", "译文里没有中文"));
        } else {
            // 书名号、引号、括号里的和大写开头的专名不算残留
            let is_residue = |word: &&str| is_lower(word) && !["ocr", "pdf", "html", "iou", "doi", "arxiv"].contains(word);
            let residue: Vec<&str> = latin_word.texts(&unquoted).into_iter().filter(is_residue).collect();
            if residue.len() >= 6 {
                issues.push(Issue::warn("english_residue", format!("译文里还有不少英文词：{}…", listed(&residue[..6]))));
            }
        }
    }
    let source_length = length(py::strip(&plain_source));
    let ratio = length(py::strip(&plain_out)) as f64 / source_length.max(1) as f64;
    if ratio < 0.15 && source_length >= SHORT_SOURCE {
        issues.push(Issue::error("too_short", format!("译文只有原文的 {:.0}%，可能截断", ratio * 100.0)));
    } else if ratio > 1.6 {
        issues.push(Issue::warn("too_long", format!("译文是原文的 {:.0}%", ratio * 100.0)));
    }
    issues
}

/// 上下文包里的一条术语。
#[derive(Clone, Debug)]
pub struct Entry {
    pub id: String,
    pub source: String,
    pub target: String,
    pub category: Category,
    pub status: TermStatus,
}

impl Entry {
    /// `value` 是上下文包里的样子；`category` 写了就不看里面的。
    pub fn of(value: &Value, category: Option<Category>) -> Self {
        Self {
            id: cell(value, "id").into_owned(),
            source: cell(value, "source").into_owned(),
            target: cell(value, "target").into_owned(),
            category: category.unwrap_or_else(|| Category::of(&cell(value, "category"))),
            status: TermStatus::of(&cell(value, "status")),
        }
    }
}

impl Named for Entry {
    fn id(&self) -> &str {
        &self.id
    }

    fn source(&self) -> &str {
        &self.source
    }

    fn category(&self) -> Category {
        self.category
    }
}

/// 审定、锁定的术语要用定好的译法，保留原文的专名原样出现，缩写本身保留；候选不查。先在全部条目里按最长匹配找，
/// 所以 "access token"（候选）盖住的 "token"（审定）不会被查。
///
/// `exceptions` 是译者在这一块声明「意思不同、没照用」的原文词（小写），不算错。
pub fn check_terms(source: &str, translation: Option<&str>, terms: &[Entry], exceptions: &HashSet<String>) -> Vec<Issue> {
    let Some(translation) = translation.filter(|text| !text.is_empty()) else { return Vec::new() };
    let folded = fold_dashes(translation);
    let check = |term: &Entry| {
        let Entry { id, source, target, category, status } = term;
        if exceptions.contains(&source.to_lowercase()) || !status.is_binding() {
            return None;
        }
        Some(match category {
            Category::Keep if !folded.contains(&fold_dashes(source)) => {
                Issue::error("keep_original_lost", format!("“{source}”要原样保留，不要翻译"))
            }
            Category::Abbr if !translation.contains(source) => {
                Issue::warn("abbr_lost", format!("缩写“{source}”在译文里没有了"))
            }
            Category::Name if !translation.contains(target) => {
                Issue::error("name_mismatch", format!("人名“{source}”统一译作“{target}”（术语表 {id}）"))
            }
            // 只记警告不重翻：重翻代价大，而且定错的译法会被逼着照抄；交给审校
            Category::Term if !folded.contains(&fold_dashes(target)) => Issue::warn(
                "term_mismatch",
                format!("术语“{source}”应译作“{target}”（术语表 {id}）；这里意思确实不同的话，声明为例外并写理由"),
            ),
            _ => return None,
        })
    };
    find_terms(&without_marks(source), terms).into_iter().filter_map(check).collect()
}

/// 表示保留的说法。
const HEDGES: [&str; 24] = [
    "可能", "或许", "也许", "似乎", "看来", "看起来", "大概", "大约", "未必", "不一定", "表明", "暗示", "提示", "说明", "推测", "显得",
    "好像", "恐怕", "估计", "或可", "有望", "应该", "大致", "倾向",
];
/// 除了 [`HEDGES`]，这些也算表示推测。
const DOUBTS: [&str; 19] = [
    "多半", "想必", "八成", "兴许", "说不定", "我猜", "我想", "我估计", "我怀疑", "仿佛", "似是", "或者", "吧", "怕是", "可以说", "我觉得",
    "我相信", "据说", "显然",
];
const FIRST_PERSON: [&str; 8] = ["我们", "本文", "本书", "本章", "笔者", "作者", "本研究", "咱们"];

/// 作者语气有没有保住：表示保留的词、人称。只出 info。
pub fn style_signals(source: &str, translation: Option<&str>) -> Vec<Issue> {
    let Some(translation) = translation.filter(|text| !text.is_empty()) else { return Vec::new() };
    let hedge = regex!(
        r"\b(may|might|perhaps|possibly|likely|unlikely|suggests?|suggested|appears? to|appeared to|seems?|seemed|presumably|arguably)\b",
        Flags::IGNORECASE
    );
    let plain = without_marks(source);
    let mut issues = Vec::new();
    let hedges: BTreeSet<String> = hedge.each(&plain).map(|found| found.as_str().to_lowercase()).collect();
    if !hedges.is_empty() && !HEDGES.iter().any(|word| translation.contains(word)) {
        let hedges = listed(&hedges.into_iter().collect::<Vec<_>>());
        issues.push(Issue::info("hedge_lost", format!("原文有表示保留的词 {hedges}，译文里没找到“可能、或许、表明”之类")));
    }
    if regex!(r"\b(we|our|us)\b", Flags::IGNORECASE).hits(&plain) && !FIRST_PERSON.iter().any(|word| translation.contains(word)) {
        issues.push(Issue::info("person_lost", "原文用第一人称（we/our），译文里没有“我们”"));
    }
    issues
}

/// 前四个不重复的词。
fn some_words(words: &[String]) -> String {
    let unique: BTreeSet<&String> = words.iter().collect();
    listed(&unique.into_iter().take(4).collect::<Vec<_>>())
}

/// 这一段可能丢了意思的地方，给审校的提示。按个数比：原文里推测语气、否定、句子有几处，译文里少了就标；数字找不到也标。
pub fn meaning_flags(source: &str, translation: &str) -> Vec<String> {
    if !cjk().hits(translation) {
        return Vec::new();
    }
    let doubt = regex!(
        r"\b(may|might|perhaps|maybe|possibly|probably|likely|unlikely|seems?|seemed|appears? to|appeared to|presumably|arguably|apparently|I (?:suspect|guess|imagine|think|believe|wonder)|it is possible)\b",
        Flags::IGNORECASE
    );
    let negation = regex!(
        r"\b(not|never|no|none|nothing|nobody|nowhere|neither|nor|without|cannot|hardly|barely|scarcely|seldom|rarely)\b|n't\b",
        Flags::IGNORECASE
    );
    let plain = without_marks(source);
    let mut flags = Vec::new();
    let doubts: Vec<String> = doubt.each(&plain).map(|found| found.as_str().to_lowercase()).collect();
    let kept: usize = HEDGES.iter().chain(&DOUBTS).map(|word| translation.matches(word).count()).sum();
    if kept < doubts.len() {
        let (count, words) = (doubts.len(), some_words(&doubts));
        flags.push(format!("原文有 {count} 处表示推测、保留的词 {words}，译文里只找到 {kept} 处「可能、或许、大概、似乎」之类"));
    }
    let word = |found: retainpdf_regex::Match| found.group(1).unwrap_or("n't").to_lowercase();
    let negations: Vec<String> = negation.each(&plain).map(word).collect();
    let kept = regex!(r"不|没|无|未|非|别|勿|莫|否|毫|难以|鲜|罕|拒绝|缺|失败").count(translation);
    if kept < negations.len() {
        let (count, words) = (negations.len(), some_words(&negations));
        flags.push(format!("原文有 {count} 处否定 {words}，译文里只找到 {kept} 处否定词"));
    }
    let sentence_end = regex!(r#"[.!?](?:["'”’)\]]*)\s+(?=["'“‘(]*[A-Z])"#);
    let trimmed = py::strip(&plain);
    let sentences = if trimmed.is_empty() { 0 } else { sentence_end.count(&format!("{trimmed} X")) };
    let kept = translation.matches(['。', '！', '？']).count();
    if sentences >= 3 && kept + 2 <= sentences {
        flags.push(format!("原文 {sentences} 句，译文只有 {kept} 句，看看有没有漏掉的句子、分句"));
    }
    let questions = regex!(r#"[^.?!]*\?(?=[\s"'”’)\]]|$)"#).texts(&plain);
    if questions.len() > translation.matches(['？', '?']).count() {
        let (count, first) = (questions.len(), py::prefix(py::strip(questions[0]), 80));
        flags.push(format!("原文有 {count} 个问句（{first}），译文里的问号没那么多，看看有没有漏掉"));
    }
    let numbers = lost_numbers(source, translation, &without_marks(translation));
    if !numbers.is_empty() {
        flags.push(format!("数字可能丢了：{}", listed(&numbers)));
    }
    flags
}

/// 一节里明显比别的段短的译文（可能漏了句子、分句）：每段算「中文字数 / 原文词数」，低于中位数的七成算短。
/// `pairs` 是（段 id，原文，译文）；原文不到 20 个词的不算，不到四段不比。
pub fn short_outliers<'a>(pairs: &[(&'a str, &str, &str)]) -> Vec<(&'a str, String)> {
    let ratios: Vec<(&str, f64)> = pairs
        .iter()
        .filter_map(|(id, source, translation)| {
            let words = prose_word().count(&without_marks(source));
            (words >= 20 && !translation.is_empty()).then(|| (*id, cjk().count(translation) as f64 / words as f64))
        })
        .collect();
    if ratios.len() < 4 {
        return Vec::new();
    }
    let mut ordered: Vec<f64> = ratios.iter().map(|(_, ratio)| *ratio).collect();
    ordered.sort_by(f64::total_cmp);
    let median = ordered[ordered.len() / 2];
    let hint = |ratio| format!("译文比同一节别的段短不少（每个英文词 {ratio:.1} 个汉字，全节中位数 {median:.1}），可能漏了句子");
    ratios.into_iter().filter(|(_, ratio)| *ratio < median * 0.7).map(|(id, ratio)| (id, hint(ratio))).collect()
}

/// 错误和警告的代码。
pub fn problem_codes(issues: &[Issue]) -> HashSet<&str> {
    issues.iter().filter(|issue| issue.severity != Severity::Info).map(|issue| &*issue.code).collect()
}

pub fn codes(issues: &[Issue]) -> HashSet<&str> {
    issues.iter().map(|issue| &*issue.code).collect()
}
