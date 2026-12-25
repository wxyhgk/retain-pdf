"""学习版的挑词规则：宁可少换，不换错。用真词库，句子都是照真书里换错过的写的。"""
from __future__ import annotations

import re

import pytest

from retainpdf_pipeline.study.dictionary import load_dictionary
from retainpdf_pipeline.study.words import Options
from retainpdf_pipeline.study.words import apply
from retainpdf_pipeline.study.words import choose
from retainpdf_pipeline.study.words import sentence_pairs


def _study(source: str, translated: str, **options) -> tuple[str, list[str]]:
    [swaps] = choose([(source, translated)], load_dictionary(), Options(**{"level": "cet6", **options}))
    text, placed = apply(translated, swaps)
    assert all(text[start:end] == swap.word for start, end, swap in placed)
    return text, [swap.word for _, _, swap in placed]


def test_the_english_word_from_the_source_takes_the_place_of_its_translation() -> None:
    assert _study("This hypothesis is supported by the data.", "这个假设得到了数据的支持。") == (
        "这个 hypothesis 得到了数据的支持。", ["hypothesis"],
    )


def test_levels_and_switches_decide_which_words_are_used() -> None:
    dictionary = load_dictionary()
    assert dictionary.is_general("hypothesis", "cet4")
    assert not dictionary.is_general("water", "cet4")
    for harder, easier in (("ielts", "cet6"), ("cet6", "cet4")):
        words = ("hypothesis", "abandon", "analogous", "ambiguous", "derive", "coherent")
        assert {w for w in words if dictionary.is_general(w, harder)} <= {w for w in words if dictionary.is_general(w, easier)}
    source, translated = "The eigenvalue is computed first.", "首先计算特征值。"
    assert _study(source, translated)[1] == ["eigenvalue"]
    assert _study(source, translated, terms=False)[1] == []
    source, translated = "This hypothesis is supported by the data.", "这个假设得到了数据的支持。"
    assert _study(source, translated, general=False)[1] == []


@pytest.mark.parametrize(
    ("source", "translated"),
    [
        # 译文里出现两处，分不清是哪个
        ("The hypothesis fails.", "这个假设不成立，另一个假设也不成立。"),
        # 公式、行内代码、引用、带英文的括号里不动
        ("The hypothesis fails.", "见 $假设$ 一节。"),
        ("The hypothesis fails.", "见 `假设` 一节。"),
        ("The hypothesis fails.", "这一条（假设 H0）不成立。"),
        # 挨着已有的英文
        ("The hypothesis fails.", "H0假设不成立。"),
    ],
)
def test_unclear_or_protected_places_are_left_alone(source: str, translated: str) -> None:
    assert _study(source, translated) == (translated, [])


@pytest.mark.parametrize(
    ("source", "translated", "cut"),
    [
        ("We study a nonlinear function with linear parts.", "我们研究一个非线性函数。", "非 "),
        ("The emitter current of the transistor grows.", "晶体管的发射极电流增大。", "发 "),
        ("The average energy is small.", "平均能量很小。", " 量"),
    ],
)
def test_longer_words_are_not_cut_in_half(source: str, translated: str, cut: str) -> None:
    assert cut not in _study(source, translated, level="cet4")[0]


def test_at_most_one_word_per_sentence_and_sentences_are_paired() -> None:
    source = "This hypothesis is ambiguous. The hypothesis is abandoned."
    translated = "这个假设含糊不清。这个假设被放弃。"
    assert [text for text, _, _ in sentence_pairs(source, translated)] == source.replace(". ", ".|").split("|")
    text, words = _study(source, translated, level="cet4")
    assert len(words) == 2
    assert [len(re.findall("[a-z]+", part)) for part in text.split("。")[:-1]] == [1, 1]


def test_a_word_seen_often_in_the_book_wins() -> None:
    dictionary = load_dictionary()
    units = [("The hypothesis is ambiguous here.", "这里的假设是模糊的。")]
    often = [("Another hypothesis follows.", "接着是另一个假设。")] * 3
    chosen = choose(units + often, dictionary, Options(level="cet4"))
    assert [swap.lemma for swap in chosen[0]] == ["hypothesis"]


def test_spaces_go_between_english_and_chinese_only() -> None:
    [swaps] = choose([("It is a hypothesis.", "这是假设。")], load_dictionary(), Options(level="cet6"))
    assert apply("这是假设。", swaps)[0] == "这是 hypothesis。"
