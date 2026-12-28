//! 用户对译文的要求（任务的 `translation.custom_rules_text`）在提示词里怎么写。
use retainpdf_py::strip;

const OPEN: &str = "<user_instructions>\n";
const CLOSE: &str = "\n</user_instructions>";

/// 放进文档指导的写法。只写一句「Custom rules:」时模型几乎不理，被「客观、凝练、适合论文」盖过去。
/// 普通翻译另把它贴到每条请求末尾（[`user_instructions_reminder`]）；精翻自己有一份。
pub fn user_instructions_text(instructions: &str) -> String {
    format!(
        "用户对这次译文的要求（用户点名要的，每一段都要看得出来）：\n{OPEN}{}{CLOSE}\n\
         上面默认的写法（学术、客观、凝练、长度接近原文）和这份要求不一致时，照要求写。\
         意思不能增删，公式、占位符、标记、编号、引用、数字和术语表的译法不因它改变。",
        strip(instructions)
    )
}

/// 从文档指导里取出用户的要求，拼成贴在请求末尾、原文后面的一句；没有要求是空串。
///
/// 最后一句不能省：要求里有「某词保留英文，不要翻译」时，没有这句模型会把整段留成英文，或者先抄一遍原文。
pub fn user_instructions_reminder(guidance: &str, target_language: &str) -> String {
    let Some((instructions, _)) = guidance.split_once(OPEN).and_then(|(_, rest)| rest.split_once(CLOSE)) else {
        return String::new();
    };
    format!(
        "译文要照用户的要求写，和「凝练」「客观」冲突时听用户的：\n{instructions}\n\
         只输出{target_language}译文，不抄原文，不解释怎么照做的；这一段用不上这些要求就照常翻译。"
    )
}
