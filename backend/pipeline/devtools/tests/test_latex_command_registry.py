"""LaTeX 命令登记表的一致性闸门。

表本身在 backend/math/retainpdf_math/latex_commands.json，派生逻辑在同目录的 registry.py。这里负责
不让它跑偏——一张没人验证的表比没有表更危险，因为它看起来权威。

抓的是表**内部**的自相矛盾，也就是当初把规则拆散在八个地方时抓不到的那一类。

真编译、逐像素比的两道闸随旧的 Typst 排版路线一起删了（2026-12-28）：新引擎用 MathJax 排公式。
`mitex_native`、`pipeline` 两列是删之前实测的结果，手机版（mitex）和翻译提示词还在用，改这两列前先真编译一次。

前端 MathJax 那一列由 frontend/web/tests/reader/latex-command-registry.test.mjs
盯着，读的是同一份 JSON。
"""

from __future__ import annotations


from retainpdf_math.registry import command_by_name  # noqa: E402
from retainpdf_math.registry import latex_commands  # noqa: E402
from retainpdf_math.registry import supported_commands  # noqa: E402
from retainpdf_math.registry import unsupported_commands  # noqa: E402

STATES = {"supported", "unsupported"}


def test_every_entry_is_well_formed() -> None:
    assert latex_commands(), "登记表是空的"
    seen: set[str] = set()
    for command in latex_commands():
        assert command.name not in seen, f"{command.name} 重复登记"
        seen.add(command.name)
        assert command.name and not command.name.startswith("\\"), f"{command.name} 不该带反斜杠"
        assert command.sample.strip(), f"{command.name} 缺少 sample——闸门没有样本就验不了它"
        assert f"\\{command.name}" in command.sample, f"{command.name} 的 sample 里没出现这个命令"
        for field in ("mitex_native", "pipeline", "mathjax"):
            assert getattr(command, field) in STATES, f"{command.name}.{field} 取值非法"


def test_a_command_the_prompt_protects_is_never_folded_away() -> None:
    """提示词禁止替换的命令，不许在计数时被当成别人的等价拼法折叠掉。

    真实 bug:`\\pmb` 被折叠进 `\\mathbf`,于是「模型把 \\pmb 换成 \\mathbf」在检测器
    眼里是零损失——而 translation_typst_repair.txt 正好明令禁止这个替换。提示词说
    是损坏，检测器说是等价，两层对同一件事的定义相反。

    规则拆散在两个文件里时，这种矛盾没有任何东西会发现。
    """
    for command in latex_commands():
        if command.never_degrade:
            assert command.equivalent_to is None, (
                f"\\{command.name} 既标了不许降级，又被折叠成 \\{command.equivalent_to}"
            )
            assert not command.drift_expected, (
                f"\\{command.name} 既标了不许降级，又把消失算作预期漂移"
            )


def test_protected_commands_actually_render() -> None:
    """不能禁止模型替换一个根本渲染不出来的命令——那是在要求它产出坏页面。"""
    for command in latex_commands():
        if command.never_degrade:
            assert command.renders, f"\\{command.name} 标了不许降级，但 pipeline 渲染不了"


def test_unrenderable_commands_tell_the_model_what_to_do_instead() -> None:
    """渲染不了就必须给出替代写法,否则模型无从改起,页面照崩。"""
    for command in unsupported_commands():
        assert command.rewrite_hint, f"\\{command.name} 渲染不了却没有 rewrite_hint"


def test_a_rule_that_rescues_a_command_is_named() -> None:
    """原生不支持、走链路却能渲染 —— 必须写明是谁救的。

    否则下一个做清理的人会看到「pipeline: supported」，以为那条清洗规则是死代码，
    顺手删掉。删完当天不报错，因为坏写法要等真实文档里出现才触发。
    """
    for command in latex_commands():
        if command.renders and command.mitex_native == "unsupported":
            assert command.handled_by, (
                f"\\{command.name} 原生不支持但链路能渲染，却没说明是哪条规则救的"
            )


def test_a_rescued_command_still_tells_the_model_what_to_do() -> None:
    """有清洗器兜底 ≠ 不用提示模型。

    兜底是窄正则:`\\circled{R}` 能救,`\\circled{\\mathbf{R}}` 嵌套一层花括号就救
    不了,实测仍然整页编译失败。只靠兜底等于把「模型恰好写了简单形式」当成保证。
    """
    for command in latex_commands():
        if command.handled_by:
            assert command.rewrite_hint, (
                f"\\{command.name} 只有清洗器兜底、没有给模型替代写法，"
                "兜底正则覆盖不到的写法会直接让整页编译失败"
            )


def test_fold_targets_exist_and_render() -> None:
    table = command_by_name()
    for command in latex_commands():
        target = command.equivalent_to
        if not target:
            continue
        assert target in table, f"\\{command.name} 折叠到了未登记的 \\{target}"
        assert table[target].renders, f"\\{command.name} 折叠到了渲染不了的 \\{target}"
        assert table[target].equivalent_to is None, f"\\{target} 本身又被折叠，链式折叠不允许"
