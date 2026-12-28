//! 翻译腔信号：按句式圈出译文里可能照搬英文结构的地方，交给编辑重点看（不一定都错，改不改由编辑判断）。
use retainpdf_json::{object, Value};
use retainpdf_py as py;
use retainpdf_regex::{regex, Lenient, Regex};

fn patterns() -> [(&'static Regex, &'static str); 9] {
    [
        (regex!(r"(设置|形成|构成|制造|施加)了?[^，。；]{0,4}(阻碍|障碍|阻挠|阻力|限制|压力)"), "抽象名词配虚动词：说成动作（“就百般阻挠”“不肯配合”）"),
        (regex!(r"表现出[^，。；]{0,8}(态度|姿态|倾向)"), "“表现出……态度”：直接说他做了什么"),
        (regex!(r"进行了?[^，。；]{0,6}(研究|访谈|观察|分析|探究|调查|讨论|比较)"), "“进行……”：去掉“进行”，直接用动词"),
        (regex!(r"(?:^|(?<=[。！？；]))\s*通过[^，。]{2,24}，"), "句首“通过……，”照搬 by/through：换成“靠……”“……以后”或调语序"),
        (regex!(r"作为一[名个位][^，。]{1,12}，"), "照搬 As a …：多半能删掉或并进主语"),
        (regex!(r"所(具有|带来|蕴含|涉及)的"), "“所……的”定语太重：拆开说"),
        (regex!(r"[^，。；的]{1,8}的[^，。；的]{1,8}的[^，。；的]{1,8}的[^，。；的]{1,8}"), "一句里一串“的”：拆句或换说法"),
        (regex!(r"被[^，。；]{1,12}(视为|认为|告知|驱逐|拒绝)"), "被字句：中文多用主动句，或“遭到”“给……”"),
        (regex!(r"的(具体)?(风味|味道)"), "flavor 是“样子、色彩、意味”，不是“风味”"),
    ]
}

/// 命中的可疑句式：`[{"text", "hint"}]`。同一句里重复的「同样」也算（Similarly 和 also 都译出来了）。
pub fn suspects(translation: &str) -> Vec<Value> {
    let mut found = Vec::new();
    for (pattern, hint) in patterns() {
        found.extend(pattern.each(translation).map(|spot| object! { "text" => py::strip(spot.as_str()), "hint" => hint }));
    }
    for sentence in translation.split(['。', '！', '？']) {
        if sentence.matches("同样").count() >= 2 {
            found.push(object! { "text" => py::prefix(py::strip(sentence), 40), "hint" => "Similarly 和 also 只译一次" });
        }
    }
    found
}
