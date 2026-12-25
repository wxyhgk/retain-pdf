"""学习版的词库：英文词有哪些中文义项、属于哪一档，以及中文词的边界。"""

from __future__ import annotations

import lzma
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

DATA_PATH = Path(__file__).resolve().parent / "lexicon" / "words.tsv.xz"

#: 难度，从低到高。选了某一档，就用这一档和更难的词。
LEVELS = ("cet4", "cet6", "ielts")
DEFAULT_LEVEL = "cet6"

_BASIC = frozenset({"zk", "gk"})
_ABOVE_CET4 = frozenset({"cet6", "ky", "ielts", "toefl", "gre"})
_ABOVE_CET6 = frozenset({"ielts", "toefl", "gre"})
_MAX_LEXICON_CHARS = 8

# 由这些词组成的词组不算专业词（large scale、high performance、well known……），换了学不到东西。
_PLAIN_WORDS = frozenset(
    "a all an and any as at bad be best better big by can common data different easy even every few final first for free "
    "full general good great hard high important in is it key large last less little long low main many more most much new "
    "next no not of old on one or other our own same second short similar simple single small some such that the their "
    "these this three to two very was well were which with wide work your".split()
)


@dataclass(frozen=True)
class Entry:
    word: str
    tags: frozenset[str]
    lemma: str
    senses: tuple[str, ...]
    technical: bool


class Dictionary:
    def __init__(self, entries: dict[str, Entry], lexicon: frozenset[str]) -> None:
        self._entries = entries
        self._lexicon = lexicon

    @classmethod
    def parse(cls, text: str) -> Dictionary:
        entries: dict[str, Entry] = {}
        lexicon: set[str] = set()
        for line in text.splitlines():
            kind, word, tags, lemma, senses_text = line.split("\t")
            senses = tuple(senses_text.split(","))
            lexicon.update(senses)
            if kind != "z":
                entries[word] = Entry(word, frozenset(tags.split()), lemma, senses, kind == "t")
        return cls(entries, frozenset(lexicon))

    def lemma(self, word: str) -> str:
        """原形。词库没标原形的复数（``eigenvalues``）按去掉 s 找。"""
        entry = self._entries.get(word)
        if entry is not None:
            return entry.lemma or word
        if word.endswith("s") and word[:-1] in self._entries:
            return self.lemma(word[:-1])
        return word

    def senses(self, word: str) -> tuple[str, ...]:
        """这个写法和它原形的中文义项。"""
        found: dict[str, None] = {}
        for form in (word, self.lemma(word)):
            entry = self._entries.get(form)
            if entry is not None:
                found.update(dict.fromkeys(entry.senses))
        return tuple(found)

    def is_general(self, word: str, level: str) -> bool:
        """是不是这一档要学的通用词。中考、高考就有的词不算。"""
        tags: set[str] = set()
        for form in (word, self.lemma(word)):
            entry = self._entries.get(form)
            if entry is not None:
                tags |= entry.tags
        if not tags or tags & _BASIC:
            return False
        if level == "cet4":
            return True
        if "cet4" in tags:
            return False
        if level == "cet6":
            return bool(tags & _ABOVE_CET4)
        return bool(tags & _ABOVE_CET6) and "cet6" not in tags

    def term(self, text: str) -> str:
        """专业词的词典写法（单数）；不是专业词返回空串。``text`` 是小写的单词或词组。"""
        if set(text.split()) & _PLAIN_WORDS:
            return ""
        for form in (text, text[:-1] if text.endswith("s") else ""):
            entry = self._entries.get(form)
            if entry is not None and entry.technical:
                return form
        return ""

    def boundaries(self, text: str) -> set[tuple[int, int]]:
        """中文按词典切词：从左往右和从右往左各切一遍，两遍都切出来的词才算数。"""
        return self._forward(text) & self._backward(text)

    def is_word(self, text: str) -> bool:
        return text in self._lexicon

    def _forward(self, text: str) -> set[tuple[int, int]]:
        spans, start = set(), 0
        while start < len(text):
            size = next(
                n for n in range(min(_MAX_LEXICON_CHARS, len(text) - start), 0, -1)
                if n == 1 or text[start : start + n] in self._lexicon
            )
            spans.add((start, start + size))
            start += size
        return spans

    def _backward(self, text: str) -> set[tuple[int, int]]:
        spans, end = set(), len(text)
        while end > 0:
            size = next(
                n for n in range(min(_MAX_LEXICON_CHARS, end), 0, -1) if n == 1 or text[end - n : end] in self._lexicon
            )
            spans.add((end - size, end))
            end -= size
        return spans


@lru_cache(maxsize=1)
def load_dictionary() -> Dictionary:
    return Dictionary.parse(lzma.decompress(DATA_PATH.read_bytes()).decode("utf-8"))
