"""用户对译文的要求（custom_rules_text）在普通翻译的请求里：系统提示一份，每条请求末尾、原文后面再贴一份。"""

from __future__ import annotations

import pytest

from retainpdf_translation.core.user_instructions import user_instructions_reminder
from retainpdf_translation.services.policy.config import build_translation_policy_config
from retainpdf_translation_classic.llm.shared.prompt_building import build_messages
from retainpdf_translation_classic.llm.shared.prompt_building import build_single_item_fallback_messages

RULES = "语气口语一点\nannotator 保留英文，不要翻译"


def item(**changes):
    return {"item_id": "p001-b001", "block_type": "text", "protected_source_text": "Three annotators rated the pages.", **changes}


def guidance(rules: str) -> str:
    return build_translation_policy_config(mode="sci", skip_title_translation=False, custom_rules_text=rules).domain_guidance


@pytest.mark.parametrize("build", [lambda g, **kw: build_messages([item(), item(item_id="p001-b002")], g, **kw), lambda g, **kw: build_single_item_fallback_messages(item(), g, **kw)])
def test_the_request_ends_with_the_users_instructions(build):
    text = guidance(RULES)
    messages = build(text)
    user = messages[-1]["content"]
    assert user.index("Three annotators") < user.index(RULES)
    # 没有这一句，「某词不要翻译」会让模型把整段留成英文
    assert user.endswith("只输出简体中文译文，不抄原文，不解释怎么照做的；这一段用不上这些要求就照常翻译。")
    assert f"<user_instructions>\n{RULES}\n</user_instructions>" in messages[1]["content"]
    assert "只输出繁体中文译文" in build(text, target_language_name="繁体中文")[-1]["content"]


def test_nothing_is_added_without_instructions():
    text = guidance("  ")
    assert "user_instructions" not in text
    assert user_instructions_reminder(text) == ""
    assert "用户的要求" not in build_messages([item()], text)[-1]["content"]
