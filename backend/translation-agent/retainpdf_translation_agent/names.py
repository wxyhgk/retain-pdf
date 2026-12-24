"""从原文里认出带连字符的人名（Hartree–Fock、Born–Oppenheimer）：理工书里一律保留英文（用户 2026-12-11 定）。

只靠提示词，同一本书会一处「Hartree-Fock」一处「哈特里-福克」，所以程序先认出来，登记成保留原文的术语（`Glossary.keep_names`），
逐页翻时丢了的退回重翻一次。认法：每一段都是首字母大写、三个字母以上的词；标题不看（标题里每个词都大写）。
书里当普通词用过的不算：

- 有一段是小写的同一个词出现过（many-electron、Slater-type）；
- 每一段都以小写出现过（Many-Electron 只在文献标题里见到，而 many、electron 到处都是）；
- 只有一部分以小写出现过的（born、stern 也是普通词），要见过它后面跟着小写词（Born–Oppenheimer approximation），
  文献标题里后面跟的也是大写（Slater-Type Orbitals）；
- 国别、语言、方位、月份（Anglo-American、North-South、May-June），和常见的前后缀（Computer-Assisted、Non-Negative）。
"""

from __future__ import annotations

import re
from collections.abc import Iterable

from retainpdf_translation_agent.memory import fold_dashes

_DASH = "[-‐-–]"
_PART = r"[^\W\d_]{3,}"
# 段里可以有撇号以外的任何字母（McConnell、Poincaré）；前后不能还连着字母、数字、连字符
_HYPHENATED_RE = re.compile(rf"(?<![\w\-‐-–]){_PART}(?:{_DASH}{_PART})+(?![\w\-‐-–])")
_WORD_RE = re.compile(r"[^\W\d_]+")
_NOT_NAMES = frozenset(
    """anglo sino indo franco euro afro judeo greco american european asian african english british french german dutch spanish
    italian russian chinese japanese korean indian christian jewish islamic pacific atlantic asia europe africa america
    north south east west northern southern eastern western january february march april may june july august september october
    november december monday tuesday wednesday thursday friday saturday sunday spring summer autumn winter
    sun earth moon cartesian gaussian non nano micro macro multi pseudo quasi semi self computer open closed
    assisted based driven aware dependent type like shell level order scale free""".split()
)
# 词尾一看就是普通词的：Non-Negative、Pseudo-Classical、Nano-Porous
_COMMON_ENDINGS = ("ative", "itive", "ical", "ous", "tion", "able", "ible")


def _is_name_part(part: str) -> bool:
    """首字母大写、第二个字母小写（NMR-HPLC 这种缩写不算）。"""
    return part[0].isupper() and part[1].islower()


def hyphenated_names(texts: Iterable[str]) -> list[str]:
    """`texts`（正文各段，公式已去掉）里带连字符的人名，按第一次出现的顺序；同一个名字写成 - 和 – 的只算一个。"""
    texts = list(texts)
    found: dict[str, bool] = {}  # 名字（连字符统一成 -）→ 见过后面跟着小写词
    first_spelling: dict[str, str] = {}
    half_lower: set[str] = set()  # 有一段小写的写法（slater-type），统一成小写
    lowercase: set[str] = set()
    for text in texts:
        for match in _HYPHENATED_RE.finditer(text):
            name = fold_dashes(match.group(0))
            parts = name.split("-")
            if not all(_is_name_part(part) for part in parts):
                half_lower.add(name.lower())
                continue
            follower = _WORD_RE.match(text[match.end():].lstrip())
            found[name] = found.get(name, False) or bool(follower and follower.group(0).islower())
            first_spelling.setdefault(name, match.group(0))
        lowercase.update(word for word in _WORD_RE.findall(text) if word.islower())
    names = []
    for name, in_running_text in found.items():
        parts = [part.lower() for part in name.split("-")]
        common = [part for part in parts if part in lowercase]
        if name.lower() in half_lower or any(part in _NOT_NAMES or part.endswith(_COMMON_ENDINGS) for part in parts) or len(common) == len(parts):
            continue
        if common and not in_running_text:
            continue
        names.append(first_spelling[name])
    return names
