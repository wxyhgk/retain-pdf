"""事后检查只看文字在不在。"""
from __future__ import annotations

from retainpdf_layout_agent.check import Block
from retainpdf_layout_agent.check import describe
from retainpdf_layout_agent.check import missing_blocks


def _ids(blocks, text):
    return [item.block.id for item in missing_blocks(blocks, text)]


def test_line_breaks_punctuation_and_page_turns_do_not_count_as_missing() -> None:
    block = Block("a", 1, "body", "一只纸船顺着溪水慢慢漂下去，谁也不知道它要去哪里，ﬁnally it stops.")
    assert _ids([block], "一只纸船顺着溪水慢\n慢漂下去,谁也不知\n第 12 页\n道它要去哪里,fi-\nnally it stops.") == []
    assert _ids([block], "一只纸船") == ["a"]


def test_formulas_pictures_and_tiny_blocks_are_not_judged() -> None:
    blocks = [Block("f", 1, "formula", "$$ long + formula + here $$"), Block("n", 1, "page_number", "12"),
              Block("m", 1, "body", r"$\alpha + \beta$"), Block("mixed", 1, "body", r"水流的速度是 $\frac{v}{2}$ 米")]
    assert _ids(blocks, "水流的速度是米") == []
    assert _ids(blocks, "") == ["mixed"]


def test_tables_are_compared_cell_by_cell_without_tags() -> None:
    table = Block("t", 2, "table", "<table><tr><td>船的名字</td><td>船的长度</td></tr></table>")
    assert _ids([table], "船的长度  船的名字") == []
    missing = missing_blocks([table], "别的内容")
    assert describe(missing) == "- t（第 2 页，table，找到 0%）：<table><tr><td>船的名字</td><td>船的长度</td></tr></table>"


def test_a_times_sign_counts_as_the_x_the_ocr_read() -> None:
    table = Block("t", 5, "table", r"<table><tr><td>conv2_x</td><td>[3x3, 64]\n[3x3, 64]  $ \times 2 $</td></tr></table>")
    assert _ids([table], "conv2_x\n[3×3,\n64]\n[3×3,\n64] ×2") == []
