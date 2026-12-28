//! LaTeX 命令登记表：某个命令该怎么办，规则只在 `latex_commands.json` 里。
//! 实测用的样例、备注等列（`sample`、`mitex_native`、`mathjax`、`note`……）只有闸门测试用，留在 JSON 里不读。
use retainpdf_json::Value;
use std::sync::LazyLock;

#[derive(Clone, Debug)]
pub struct LatexCommand {
    /// 不带反斜杠。
    pub name: String,
    /// 走完整条渲染链路能不能排出来。
    pub renders: bool,
    /// 渲染前由哪条规则兜住。
    pub handled_by: Option<String>,
    /// 逐像素相同的现代拼法。
    pub equivalent_to: Option<String>,
    /// 翻译后消失是预期的。
    pub drift_expected: bool,
    /// 提示模型换成什么。
    pub rewrite_hint: Option<String>,
}

pub fn latex_commands() -> &'static [LatexCommand] {
    static COMMANDS: LazyLock<Vec<LatexCommand>> = LazyLock::new(|| {
        let table = retainpdf_json::parse(include_str!("latex_commands.json")).expect("登记表不是合法 JSON");
        let read = |entry: &Value| {
            let text = |key: &str| entry[key].as_str().filter(|text| !text.is_empty()).map(str::to_owned);
            LatexCommand {
                name: text("name").expect("登记表里有一条没写 name"),
                renders: entry["pipeline"].as_str() == Some("supported"),
                handled_by: text("handled_by"),
                equivalent_to: text("equivalent_to"),
                drift_expected: entry["drift_expected"].as_bool() == Some(true),
                rewrite_hint: text("rewrite_hint"),
            }
        };
        table["commands"].as_array().unwrap_or_default().iter().map(read).collect()
    });
    &COMMANDS
}

pub fn command(name: &str) -> Option<&'static LatexCommand> {
    latex_commands().iter().find(|command| command.name == name)
}

/// 渲染不了的命令和提示模型换成什么。被清洗规则兜住的也提示：那些规则很窄，嵌套一层花括号就救不了。
pub fn rewrite_hints() -> impl Iterator<Item = (&'static str, &'static str)> {
    latex_commands()
        .iter()
        .filter(|command| !command.renders || command.handled_by.is_some())
        .filter_map(|command| Some((command.name.as_str(), command.rewrite_hint.as_deref()?)))
}
