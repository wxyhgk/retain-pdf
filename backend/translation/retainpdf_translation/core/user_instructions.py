"""用户对译文的要求（任务的 `translation.custom_rules_text`）在提示词里怎么写。"""

from __future__ import annotations

import re

USER_INSTRUCTIONS_RE = re.compile(r"<user_instructions>\n(.*?)\n</user_instructions>", re.S)


def user_instructions_text(instructions: str) -> str:
    """用户对译文的要求放进文档指导的写法。只写一句「Custom rules:」时模型几乎不理，被「客观、凝练、适合论文」盖过去
    （2026-12-26 claude-haiku-5-5 同一页对比）。普通翻译另把它贴到每条请求末尾（`user_instructions_reminder`）；
    精翻自己有一份（翻译 agent 包的 `INSTRUCTIONS_PROMPT`）。"""
    return (
        "用户对这次译文的要求（用户点名要的，每一段都要看得出来）：\n"
        f"<user_instructions>\n{instructions.strip()}\n</user_instructions>\n"
        "上面默认的写法（学术、客观、凝练、长度接近原文）和这份要求不一致时，照要求写。"
        "意思不能增删，公式、占位符、标记、编号、引用、数字和术语表的译法不因它改变。"
    )


def user_instructions_reminder(guidance: str, target_language_name: str = "简体中文") -> str:
    """从文档指导里取出用户的要求，拼成贴在请求末尾、原文后面的一句；没有要求是空串。

    最后一句不能省：要求里有「某词保留英文，不要翻译」时，没有这句 claude-haiku-5-5 会把整段留成英文、或者先抄一遍原文
    （2026-12-26 同两段各发 14 次：没有这句 26/27，有这句 0/28）。

    指导一层层传下来是一整段文字，这里按标签取，不用给每一层都加参数，缓存键也照旧按整段算。"""
    found = USER_INSTRUCTIONS_RE.search(guidance)
    if found is None:
        return ""
    return (
        f"译文要照用户的要求写，和「凝练」「客观」冲突时听用户的：\n{found.group(1)}\n"
        f"只输出{target_language_name}译文，不抄原文，不解释怎么照做的；这一段用不上这些要求就照常翻译。"
    )


__all__ = ["user_instructions_reminder", "user_instructions_text"]
