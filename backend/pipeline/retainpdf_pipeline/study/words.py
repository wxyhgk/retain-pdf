"""挑词：一段原文加它的中文译文，哪几个中文词可以换成原文里的那个英文词。

规则（宁可少换，不换错）：

1. 原文和译文各自切句，句数一样就一句对一句；不一样就整段当一句。
2. 原文这句里要学的词，它的词典义项在译文这句里**正好出现一处**，才是候选（两处、两个义项都在，分不清是哪个）。
3. 位置必须是一个完整的词：正反两遍切词都切得出来，前后也不能粘着「非」「度」这类字。
4. 同一句里别的英文词也有这个义项，分不清是谁翻的，不换。
5. 公式、代码、引用编号、带英文的括号里不换，也不挨着已有的英文换。
6. 一句最多换一个。优先换全书出现次数多的，一个词多见几次才记得住。
"""

from __future__ import annotations

import re
from collections import Counter
from collections.abc import Iterable, Sequence
from dataclasses import dataclass

from retainpdf_pipeline.study.dictionary import Dictionary

KIND_GENERAL = "general"
KIND_TERM = "term"

_EN_SENTENCE = re.compile(r"(?<=[.;?!])\s+(?=[A-Z$\\(\[])")
_ZH_SENTENCE = re.compile(r"(?<=[。；？！])")
_MATH = re.compile(r"\$\$.*?\$\$|\$[^$]*\$|\\\(.*?\\\)|\\\[.*?\\\]", re.S)
# 译文里不许动的：公式、代码、占位符、标签、网址、引用编号、带英文的括号、书名号和引号里的英文
_PROTECTED = re.compile(
    _MATH.pattern
    + r"|`[^`]*`|<[^<>]*>|\[\[.*?\]\]|https?://\S+|\[[\d,;\s–—-]+\]|[（(][^（）()]*[A-Za-z][^（）()]*[)）]",
    re.S,
)
_EN_NOISE = re.compile(_MATH.pattern + r"|`[^`]*`|<[^<>]*>|\S+@\S+|https?://\S+", re.S)
_EN_WORD = re.compile(r"(?<![\w$\\'’-])[a-z]{3,}(?![\w'’-])")
_EN_TOKEN = re.compile(r"[A-Za-z]+")
_LATIN_BEFORE = re.compile(r"[A-Za-z0-9\0]\s*$")
_LATIN_AFTER = re.compile(r"\s*[A-Za-z0-9\0]")
_MASK = "\0"

# 前面、后面粘着这些字，多半是切断了一个更长的词（非|线性函数、平均能|量、复杂|度、基金|会）。
_JOINED_BEFORE = frozenset("非不无未反超亚准半多单双微子副总各可再预充")
_JOINED_AFTER = frozenset("量度性化率器者会仪机学式力值体图表法论型子素剂液员家区口端")
# 后面跟着这些，是单位、项目的名字（国家自然科学|基金委员会），不动。
_NAME_AFTER = ("基金", "大学", "学院", "研究院", "研究所", "实验室", "出版", "委员", "协会", "公司")


@dataclass(frozen=True)
class Swap:
    """译文 ``[start, end)`` 的 ``zh`` 换成 ``word``。"""

    start: int
    end: int
    zh: str
    word: str
    lemma: str
    kind: str


@dataclass(frozen=True)
class Options:
    level: str
    general: bool = True
    terms: bool = True


def sentence_pairs(source: str, translated: str) -> list[tuple[str, int, int]]:
    """``(原文句, 译文起, 译文止)``。"""
    english = [part for part in _EN_SENTENCE.split(source) if part.strip()]
    chinese: list[tuple[int, int]] = []
    cursor = 0
    for part in _ZH_SENTENCE.split(translated):
        if part.strip():
            chinese.append((cursor, cursor + len(part)))
        cursor += len(part)
    if len(english) == len(chinese):
        return [(text, start, end) for text, (start, end) in zip(english, chinese)]
    return [(source, 0, len(translated))]


def _targets(sentence: str, dictionary: Dictionary, options: Options) -> list[tuple[str, str, str, tuple[str, ...]]]:
    """这句原文里要学的词：``(类别, 写进译文的词, 原形, 义项)``。"""
    clean = _EN_NOISE.sub(" ; ", sentence)
    words = _EN_WORD.findall(clean)
    counts = Counter(dictionary.lemma(word) for word in words)
    found: dict[str, tuple[str, str, str, tuple[str, ...]]] = {}
    if options.terms:
        for chunk in re.split(r"[^A-Za-z\s-]", clean):
            tokens = [token.lower() for token in _EN_TOKEN.findall(chunk)]
            for size in (3, 2):
                for index in range(len(tokens) - size + 1):
                    term = dictionary.term(" ".join(tokens[index : index + size]))
                    if term:
                        found.setdefault(term, (KIND_TERM, term, term, dictionary.senses(term)))
    for word in dict.fromkeys(words):
        lemma = dictionary.lemma(word)
        if counts[lemma] != 1:
            continue
        if options.general and dictionary.is_general(word, options.level):
            found.setdefault(lemma, (KIND_GENERAL, word, lemma, dictionary.senses(word)))
        elif options.terms and (term := dictionary.term(word)):
            found.setdefault(term, (KIND_TERM, term, term, dictionary.senses(word)))
    return list(found.values())


def candidates(sentence: str, translated: str, dictionary: Dictionary, options: Options) -> list[Swap]:
    """一句里所有可以换的地方，位置相对这句译文。"""
    targets = _targets(sentence, dictionary, options)
    if not targets:
        return []
    masked = _PROTECTED.sub(lambda match: _MASK * len(match[0]), translated)
    boundaries = dictionary.boundaries(masked)
    owners: dict[str, set[str]] = {}
    for word in set(_EN_WORD.findall(_EN_NOISE.sub(" ", sentence))):
        for sense in dictionary.senses(word):
            owners.setdefault(sense, set()).add(dictionary.lemma(word))
    found: list[Swap] = []
    for kind, word, lemma, senses in targets:
        phrase = " " in lemma
        spot = _only_spot(masked, senses)
        if spot is None:
            continue
        start, end = spot
        sense = masked[start:end]
        if not phrase and owners.get(sense, set()) - {lemma}:
            continue
        if not _is_whole_word(masked, start, end, boundaries, dictionary, phrase=phrase):
            continue
        found.append(Swap(start, end, sense, _written_form(word, lemma, kind, masked[end : end + 1]), lemma, kind))
    return found


def _only_spot(text: str, senses: Iterable[str]) -> tuple[int, int] | None:
    """这些义项在译文里唯一的一处；没有、不止一处都是 None。套在更长义项里的短义项不另算。"""
    spots: list[tuple[int, int]] = []
    for sense in sorted(senses, key=len, reverse=True):
        start = text.find(sense)
        while start >= 0:
            end = start + len(sense)
            if not any(left <= start and end <= right for left, right in spots):
                spots.append((start, end))
                if len(spots) > 1:
                    return None
            start = text.find(sense, start + 1)
    return spots[0] if spots else None


def _written_form(word: str, lemma: str, kind: str, after: str) -> str:
    # 「提取的误差」是 extracted，不是 extract；别的时候写原形，同一个词全书长一个样
    if kind == KIND_GENERAL and after == "的" and word.endswith(("ed", "ing")):
        return word
    return lemma


def _is_whole_word(
    text: str, start: int, end: int, boundaries: set[tuple[int, int]], dictionary: Dictionary, *, phrase: bool
) -> bool:
    before, after = text[:start], text[end:]
    if _LATIN_BEFORE.search(before) or _LATIN_AFTER.match(after):
        return False
    if before[-1:] in _JOINED_BEFORE or after[:1] in _JOINED_AFTER or after.startswith(_NAME_AFTER):
        return False
    if not phrase:
        return (start, end) in boundaries
    # 词组的中文多半切词切不出一整个；只要没有别的词跨过它的两头
    for left in range(max(0, start - 3), start):
        for right in range(start + 1, min(len(text), left + 6) + 1):
            if dictionary.is_word(text[left:right]) and right - left > 2:
                return False
    for left in range(max(start, end - 3), end):
        for right in range(end + 1, min(len(text), left + 6) + 1):
            if dictionary.is_word(text[left:right]) and right - left > 2:
                return False
    return True


def choose(units: Sequence[tuple[str, str]], dictionary: Dictionary, options: Options) -> list[list[Swap]]:
    """全书的段落 ``(原文, 译文)`` → 每段要换的地方（位置相对整段译文，从前到后）。"""
    per_unit: list[list[list[Swap]]] = []
    frequency: Counter[str] = Counter()
    for source, translated in units:
        sentences = []
        for sentence, start, end in sentence_pairs(source, translated):
            swaps = [
                Swap(swap.start + start, swap.end + start, swap.zh, swap.word, swap.lemma, swap.kind)
                for swap in candidates(sentence, translated[start:end], dictionary, options)
            ]
            frequency.update(swap.lemma for swap in swaps)
            sentences.append(swaps)
        per_unit.append(sentences)
    chosen = []
    for sentences in per_unit:
        picked = [
            max(swaps, key=lambda swap: (frequency[swap.lemma], swap.kind == KIND_GENERAL, -swap.start))
            for swaps in sentences
            if swaps
        ]
        chosen.append(sorted(picked, key=lambda swap: swap.start))
    return chosen


def apply(translated: str, swaps: Iterable[Swap]) -> tuple[str, list[tuple[int, int, Swap]]]:
    """换好的译文，和每个英文词在新译文里的 ``[start, end)``（按 Unicode 字符数）。

    英文和旁边的汉字之间留一个空格，和译文里原有英文的写法一样；挨着标点不加。
    """
    out: list[str] = []
    placed: list[tuple[int, int, Swap]] = []
    length = cursor = 0
    for swap in swaps:
        before = translated[cursor : swap.start].rstrip(" ")
        if before and _is_cjk(before[-1]):
            before += " "
        out.append(before)
        length += len(before)
        placed.append((length, length + len(swap.word), swap))
        out.append(swap.word)
        length += len(swap.word)
        cursor = swap.end
        while translated[cursor : cursor + 1] == " ":
            cursor += 1
        if _is_cjk(translated[cursor : cursor + 1]):
            out.append(" ")
            length += 1
    out.append(translated[cursor:])
    return "".join(out), placed


def _is_cjk(char: str) -> bool:
    return bool(char) and "\u4e00" <= char <= "\u9fff"
