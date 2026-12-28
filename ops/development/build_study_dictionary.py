"""从 ECDICT 生成学习版（英语学习）用的词库 ``backend/packages/retainpdf-study/lexicon/words.tsv.xz``。

ECDICT：https://github.com/skywind3000/ECDICT ，MIT 许可，``ecdict.csv`` 约 66 MB，不进仓库；这里只留用得上的：

- ``g``：带考试标签（中考到 GRE）的单词，和它们的变形；
- ``t``：专业词，两三个词的词组，或带学科标记（``[化]``、``[计]``……）的单词；
- ``z``：只用来判断中文词的边界（别把「过渡金属」切成「transition 金属」）。

每行 ``种类 \\t 英文 \\t 标签 \\t 原形 \\t 中文义项（逗号分隔）``。同样的输入生成的文件逐字节一样。

用法：``python -I ops/development/build_study_dictionary.py <ecdict.csv>``
"""

from __future__ import annotations

import argparse
import csv
import lzma
import re
from pathlib import Path

OUTPUT = Path(__file__).resolve().parents[2] / "backend" / "packages" / "retainpdf-study" / "lexicon" / "words.tsv.xz"
MAX_SENSE_CHARS = 8
_NOISE = re.compile(r"\[[^\]]*\]|\([^)]*\)|（[^）]*）|【[^】]*】|<[^>]*>|\b[a-z]+\.")
_SPLIT = re.compile(r"[,;，；、\s:：/]+")
_CJK_WORD = re.compile(r"[\u4e00-\u9fff]{2,%d}" % MAX_SENSE_CHARS)
_SINGLE = re.compile(r"[a-z]{3,}")
_PHRASE = re.compile(r"[a-z]{2,}(?: [a-z]{2,}){1,2}")
_FIELD_TAG = re.compile(r"\[(?!网络)[\u4e00-\u9fff]{1,3}\]")


def senses_of(translation: str) -> list[str]:
    found: dict[str, None] = {}
    for line in translation.replace("\\n", "\n").split("\n"):
        if "[网络]" in line:
            continue
        for part in _SPLIT.split(_NOISE.sub("", line)):
            part = part.strip("…")
            if len(part) > 2 and part[-1] in "的地":
                part = part[:-1]
            if len(part) > 2 and part[0] == "使":
                part = part[1:]
            if _CJK_WORD.fullmatch(part):
                found.setdefault(part)
    return list(found)


def build(csv_path: Path) -> bytes:
    csv.field_size_limit(10**7)
    rows: list[str] = []
    lexicon: set[str] = set()
    used: set[str] = set()
    with csv_path.open(encoding="utf-8", newline="") as handle:
        for row in csv.DictReader(handle):
            word, translation, tags = row["word"], row["translation"], " ".join(row["tag"].split())
            senses = senses_of(translation)
            if not senses:
                continue
            forms = dict(part.split(":", 1) for part in row["exchange"].split("/") if ":" in part)
            lemma = forms.get("0", "")
            common = bool(tags) or int(row["frq"] or 0) > 0 or int(row["bnc"] or 0) > 0
            if _SINGLE.fullmatch(word):
                if common:
                    lexicon.update(sense for sense in senses if len(sense) <= 4)
                if tags or lemma:
                    kind = "g"
                elif _FIELD_TAG.search(translation) and len(word) >= 5:
                    kind = "t"
                else:
                    continue
            elif _PHRASE.fullmatch(word):
                kind, senses = "t", [sense for sense in senses if len(sense) >= 3]
                if not senses:
                    continue
            else:
                continue
            used.update(senses)
            rows.append("\t".join((kind, word, tags, lemma, ",".join(senses))))
    rows.sort()
    rows.extend(f"z\t\t\t\t{sense}" for sense in sorted(lexicon - used))
    raw = ("\n".join(rows) + "\n").encode("utf-8")
    return lzma.compress(raw, format=lzma.FORMAT_XZ, preset=9 | lzma.PRESET_EXTREME)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv", type=Path)
    parser.add_argument("--output", type=Path, default=OUTPUT)
    args = parser.parse_args()
    payload = build(args.csv)
    args.output.write_bytes(payload)
    print(f"{args.output}: {len(payload)} bytes")


if __name__ == "__main__":
    main()
