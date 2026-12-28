//! 占位符的写法：`<f1-a3b/>`、`<t2-9xz/>`、旧的 `[[FORMULA_1]]`、`@@F1@@`，发给模型时的别名 `@@P1@@`。
use retainpdf_py::Result;
use retainpdf_regex::{regex, Regex};

/// 翻译前换上去的。
pub fn protected_token() -> &'static Regex {
    regex!(r"<[futnvc]\d+-[0-9a-z]{3}/>|\[\[FORMULA_\d+]]|@@F\d+@@")
}

/// 公式和术语的正式写法。
pub fn formal_placeholder() -> &'static Regex {
    regex!(r"<f\d+-[0-9a-z]{3}/>|<t\d+-[0-9a-z]{3}/>|\[\[FORMULA_\d+]]")
}

pub fn alias_placeholder() -> &'static Regex {
    regex!(r"@@P\d+@@")
}

/// 哪种都算。
pub fn placeholder() -> &'static Regex {
    regex!(r"<[futnvc]\d+-[0-9a-z]{3}/>|\[\[FORMULA_\d+]]|@@F\d+@@|@@P\d+@@")
}

/// 只有公式的，和别名。
pub fn formula_token() -> &'static Regex {
    regex!(r"<f\d+-[0-9a-z]{3}/>|\[\[FORMULA_\d+]]|@@P\d+@@")
}

/// 每个占位符换成一个空格。
pub fn strip_placeholders(text: &str) -> Result<String> {
    Ok(placeholder().sub(" ", text)?)
}

/// 按出现的先后，重复的也列出来。
pub fn placeholder_sequence(text: &str) -> Result<Vec<&str>> {
    placeholder().finditer(text).map(|found| Ok(found?.as_str())).collect()
}
