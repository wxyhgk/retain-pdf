//! 普通翻译发给模型的消息。
//!
//! 系统消息分两条：全书不变的规则（Anthropic 协议打缓存断点）和这一批的文档说明。逐条的术语说明放在用户消息里，
//! 放系统消息会让每条请求的前缀都不同，缓存全落空。
use retainpdf_json::{object, to_string, Object, Style, Value};
use retainpdf_math::direct_typst::{find_mitex_rewrites, has_balanced_unescaped_dollars};
use retainpdf_py::{strip, Py, Result};
use retainpdf_translation_core::context::{build_item_context, sanitize_prompt_context_text, ItemContext};
use retainpdf_translation_core::prompts::{self, render};
use retainpdf_translation_core::user_instructions::user_instructions_reminder;

const JSON_ONLY: &str = r#"Return only valid JSON with the schema {"translations":[{"item_id":"...","translated_text":"..."}]}."#;
const JSON_ONLY_ZH: &str = "返回结果时只输出符合以下结构的合法 JSON：\n{\"translations\":[{\"item_id\":\"...\",\"translated_text\":\"...\"}]}";
const NO_BORROW: &str = "即使当前原文是未写完的半句，也必须照翻半句，严禁从前后文借词补全。";
const STAY_INCOMPLETE: &str = "当前原文是不完整片段；译文必须保持同等不完整，不要用后文上下文补全。";
const CONTINUED: &str = "这是跨栏或跨页续接正文的一部分，请结合上下文理解后直接输出这一整段的译文。";
const DAMAGED_MATH: &str = "注意：本段原文的数学定界符 `$` 数量为奇数，说明 OCR 丢失了配对的 `$`。请按语义判断公式的真实边界，在译文中修复补全，确保每个公式的 `$...$` 成对闭合。";
const DISPLAY_FORMULA: &str = "原文中单独成行的 `$$ … $$` 是这段话中间的独立公式（版面上单独排，不用翻）：译文里在对应位置原样保留，不要改写、挪动、删掉，也不要改成行内公式；公式前后的文字照原文顺序译。";

/// 目标语言的名字，空着就是简体中文。
fn language(name: &str) -> &str {
    let name = strip(name);
    if name.is_empty() { "简体中文" } else { name }
}

fn fill(template: &str, target: &str) -> String {
    render(template, &[("target_language_name", language(target))])
}

fn messages(stable: String, guidance: &str, mut user: String, target: &str) -> Vec<Value> {
    let guidance = strip(guidance);
    let guidance = if guidance.is_empty() { String::new() } else { format!("Document-specific translation guidance:\n{guidance}") };
    // 用户的要求只放在系统消息里会被末尾的「直接输出译文」盖过去，原文后面再贴一遍
    let reminder = user_instructions_reminder(&guidance, target);
    if !reminder.is_empty() {
        user = format!("{user}\n\n{reminder}");
    }
    let mut out = vec![object! { "role" => "system", "content" => stable }];
    if !guidance.is_empty() {
        out.push(object! { "role" => "system", "content" => guidance });
    }
    out.push(object! { "role" => "user", "content" => user });
    out
}

/// 规则、中文体例、输出格式、公式规则；`gap` 是后两样前面的分隔。
fn rules(output: &str, gap: &str, is_direct: bool, target: &str) -> String {
    let system = fill(prompts::TRANSLATION_SYSTEM, target).replace(JSON_ONLY, "").replace(JSON_ONLY_ZH, "");
    let mut out = strip(&system).to_owned();
    if language(target).contains("中文") {
        out = format!("{out}\n{}", prompts::TRANSLATION_ZH_CONVENTIONS);
    }
    out = format!("{out}{gap}{output}");
    if is_direct {
        out = format!("{out}{gap}{}", fill(prompts::TRANSLATION_DIRECT_TYPST_GUIDANCE, target));
    }
    out
}

/// 一次发几块，要模型每块回一个 `<<<ITEM …>>>`。
pub fn batch(items: &[Value], guidance: &str, target: &str) -> Result<Vec<Value>> {
    let items = items.iter().map(|item| build_item_context(item, 0, None)).collect::<Result<Vec<_>>>()?;
    let is_direct = items.iter().any(|item| item.math_mode == "direct_typst");
    let output = render(prompts::TRANSLATION_OUTPUT_TAGGED, &[("tagged_header", "<<<ITEM item_id=ITEM_ID>>>")]);
    let user = if is_direct { direct_batch(&items, target)? } else { json_batch(&items, target)? };
    Ok(messages(rules(&output, "\n\n", is_direct, target), guidance, user, target))
}

/// 只发一块，回答就是译文。
pub fn single(item: &Value, guidance: &str, target: &str) -> Result<Vec<Value>> {
    let item = build_item_context(item, 0, None)?;
    let is_direct = item.math_mode == "direct_typst";
    let system = rules(prompts::TRANSLATION_OUTPUT_PLAIN_TEXT, "\n", is_direct, target);
    Ok(messages(system, guidance, single_user(&item, is_direct, target)?, target))
}

/// 任务 → 前后文 → 原文 → 针对原文的注意事项 → 最后一行是作答要求。作答要求放中间的话，模型会照前面的格式
/// 自己补一个小节头再写译文。
fn single_user(item: &ItemContext, is_direct: bool, target: &str) -> Result<String> {
    let mut lines = vec![fill(prompts::TRANSLATION_TASK_PLAIN_TEXT, target), String::new()];
    for (name, text) in [("前文", &item.context_before), ("后文", &item.context_after)] {
        if !text.is_empty() {
            lines.extend([format!("【{name}开始（仅供理解，禁止翻译进输出）】"), text.clone(), format!("【{name}结束】"), String::new()]);
        }
    }
    let source = item.source_for_prompt()?;
    lines.extend(["【当前原文开始】".into(), source.clone(), "【当前原文结束】".into()]);
    if is_direct {
        math_hints(&mut lines, &source);
        if !item.scoped_terms_guidance.is_empty() {
            lines.push(format!("术语要求：\n{}", item.scoped_terms_guidance));
        }
    }
    item_hints(&mut lines, item)?;
    if looks_incomplete(&source) {
        if !item.context_after.is_empty() {
            lines.push(STAY_INCOMPLETE.into());
        }
        if !item.context_before.is_empty() || !item.context_after.is_empty() {
            lines.push(NO_BORROW.into());
        }
    }
    let answer = format!(
        "现在直接输出【当前原文】的{}译文。第一个字就是译文本身，前面不加标题、标签或引导语，后面不加解释。",
        language(target)
    );
    lines.push(String::new());
    lines.push(if is_direct { answer } else { answer + "不要输出编号、决策字段、结构化数据或代码块。" });
    Ok(strip(&lines.join("\n")).into())
}

fn direct_batch(items: &[ItemContext], target: &str) -> Result<String> {
    let mut lines = vec![fill(prompts::TRANSLATION_TASK_PLAIN_TEXT, target)];
    lines.extend(
        [
            "",
            "下面是若干段待翻译正文，每段只译它的【原文开始】和【原文结束】之间的内容。",
            "请为每段输出一个 tagged block，除此之外不要输出结构化数据、代码块、解释或额外文字。",
            "严格格式：",
            "<<<ITEM item_id=对应的原文 ID>>>",
            "（这一段的译文正文，开头不加任何标签）",
            "<<<END>>>",
        ]
        .map(String::from),
    );
    for item in items {
        let (id, source) = (&item.item_id, item.source_for_prompt()?);
        let (before, after) = (&item.context_before, &item.context_after);
        lines.push(String::new());
        // 原文自己也可能以「Context:」开头，没有起止标记的话，模型会把前后文当成这一段翻了
        for (name, text) in [("前文", before), ("后文", after)] {
            if !text.is_empty() {
                lines.extend([format!("【{id} 的{name}开始（仅供理解，禁止翻译进输出）】"), text.clone(), format!("【{id} 的{name}结束】")]);
            }
        }
        lines.extend([format!("【{id} 的原文开始】"), source.clone(), format!("【{id} 的原文结束】")]);
        math_hints(&mut lines, &source);
        item_hints(&mut lines, item)?;
        if looks_incomplete(&source) {
            if !after.is_empty() {
                lines.push(STAY_INCOMPLETE.into());
            }
            if !(before.is_empty() && after.is_empty()) {
                lines.push(NO_BORROW.into());
            }
        }
    }
    Ok(strip(&lines.join("\n")).into())
}

fn json_batch(items: &[ItemContext], target: &str) -> Result<String> {
    let mut groups: Vec<(&str, Vec<&str>, Vec<String>)> = Vec::new();
    let mut payloads = Vec::new();
    for item in items {
        let mut payload = item.as_batch_payload()?;
        if let Some(rule) = role_rule(item) {
            payload.set("role_guidance", rule)?;
        }
        payloads.push(payload);
        let group = &*item.continuation_group;
        if !group.is_empty() {
            let at = groups.iter().position(|(id, ..)| *id == group).unwrap_or_else(|| {
                groups.push((group, Vec::new(), Vec::new()));
                groups.len() - 1
            });
            groups[at].1.push(&item.item_id);
            groups[at].2.push(sanitize_prompt_context_text(&item.protected_source_text)?);
        }
    }
    let mut user = Object::new();
    user.insert("task", fill(prompts::TRANSLATION_TASK, target));
    user.insert("items", payloads);
    if !groups.is_empty() {
        let groups = groups.into_iter().map(|(id, members, texts)| {
            object! { "group_id" => id, "item_ids" => members.into_iter().collect::<Value>(), "combined_source_text" => texts.join(" ") }
        });
        user.insert("continuation_groups", groups.collect::<Value>());
    }
    Ok(to_string(&user.into(), &Style::utf8(None)))
}

/// 原文末尾没有收尾的标点。
fn looks_incomplete(source: &str) -> bool {
    strip(source).chars().next_back().is_some_and(|last| !".!?。！？；;:：)]）】”’\"'".contains(last))
}

fn math_hints(lines: &mut Vec<String>, source: &str) {
    if !has_balanced_unescaped_dollars(source) {
        lines.push(DAMAGED_MATH.into());
    }
    // 原文里真有渲染器不支持的命令才说，由模型在译文里换掉；渲染时的正则改写只是兜底
    let rewrites = find_mitex_rewrites(source);
    if !rewrites.is_empty() {
        let pairs: Vec<_> = rewrites.iter().map(|(from, to)| format!("`{from}` 改用 `{to}`")).collect();
        lines.push(format!("注意：渲染器不支持本段公式中的部分 LaTeX 写法，请在译文公式中替换：{}。", pairs.join("；")));
    }
    if source.contains("$$") {
        lines.push(DISPLAY_FORMULA.into());
    }
}

fn role_rule(item: &ItemContext) -> Option<&'static str> {
    if item.is_reference {
        return Some("参考文献规则：只翻译作品标题；作者、期刊、年份、卷期、页码和引文顺序保持原样。");
    }
    item.is_title.then_some("标题规则：译成简洁正式的学术标题，不扩写为解释性句子。")
}

/// 按块的角色和排法加的几句。
fn item_hints(lines: &mut Vec<String>, item: &ItemContext) -> Result<()> {
    lines.extend(role_rule(item).map(String::from));
    let role = item.metadata.get("structure_role").map(retainpdf_py::str_or_empty).unwrap_or_default();
    let is_toc = |role: &str| strip(role).to_lowercase() == "table_of_contents";
    if !item.toc_entries.is_empty() || is_toc(&role) || is_toc(&item.semantic_role) {
        lines.push("结构提示：当前原文是目录/图表清单。必须逐行翻译，每个原文行输出一个译文行；翻译行首标签和标题，保留行尾页码且不要改动页码；不要合并行，不要输出解释。".into());
    } else if item.is_line_structured()? && !item.line_texts.is_empty() {
        lines.push("结构提示：当前原文是多行结构块；译文应尽量保持相同换行数量和行序，不要合并成普通段落。".into());
    }
    if !item.style_hint.is_empty() {
        lines.push(format!("风格提示：{}", item.style_hint));
    }
    if !item.continuation_group.is_empty() {
        lines.push(CONTINUED.into());
    }
    Ok(())
}
