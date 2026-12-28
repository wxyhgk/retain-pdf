"""从 Python 3.11 的字符数据（Unicode 14）生成 src/tables.rs。

用法：<Python 3.11> tools/gen_tables.py > src/tables.rs
全部是差分变长整数：每字节低 7 位是数据，最高位表示后面还有。
"""
import _sre
import sys
import unicodedata
from re._casefix import _EXTRA_CASES

LIMIT = 0x110000
assert unicodedata.unidata_version == "14.0.0", unicodedata.unidata_version


def varint(value, out):
    while value > 127:
        out.append(value & 127 | 128)
        value >>= 7
    out.append(value)


def ranges(test):
    """成员资格翻转的位置，逐个写和上一个的差。"""
    out, last, state = bytearray(), 0, False
    for code in range(LIMIT):
        if bool(test(chr(code))) != state:
            state = not state
            varint(code - last, out)
            last = code
    return out


def word(char):
    return char.isalnum() or char == "_"


def lower_runs():
    """小写映射并成段：离上一段末尾的距离、步长（1 或 2）、个数、和原字符的差（zigzag）。"""
    runs = []
    for code in range(128, LIMIT):
        delta = _sre.unicode_tolower(code) - code
        if not delta:
            continue
        if runs:
            first, last, step, old = runs[-1]
            gap = code - last
            if old == delta and (gap == step or first == last and gap <= 2):
                runs[-1] = (first, code, gap, delta)
                continue
        runs.append((code, code, 1, delta))
    out, end = bytearray(), 0
    for first, last, step, delta in runs:
        varint(first - end, out)
        varint((last - first) // step << 1 | step - 1, out)
        varint(delta << 1 if delta >= 0 else -delta << 1 | 1, out)
        end = last
    return out


def extra_cases():
    """小写后仍不同、忽略大小写时却算同一个字的几组：个数，然后逐个写。"""
    out, seen = bytearray(), set()
    for code, others in sorted(_EXTRA_CASES.items()):
        if code not in seen:
            group = [code, *others]
            assert all(set(_EXTRA_CASES[c]) == set(group) - {c} for c in group)
            seen.update(group)
            varint(len(group), out)
            for item in group:
                varint(item, out)
    return out


TABLES = [
    ("WORD", "`\\w`：`str.isalnum()` 或下划线。", ranges(word)),
    ("DIGIT", "`\\d`：`str.isdecimal()`。", ranges(str.isdecimal)),
    ("SPACE", "`\\s`：`str.isspace()`。", ranges(str.isspace)),
    ("ID_START", "能当标识符开头这件事和 `\\w` 不一致的字符。", ranges(lambda c: c.isidentifier() != word(c))),
    ("ID_CONTINUE", "能当标识符后续这件事和 `\\w` 不一致的字符。", ranges(lambda c: ("a" + c).isidentifier() != word(c))),
    ("LOWER", "非 ASCII 字符的小写映射。", lower_runs()),
    ("EXTRA_CASES", "小写后仍不同、忽略大小写时却相等的几组。", extra_cases()),
]
print("//! 由 tools/gen_tables.py 生成，不要手改。Unicode 14（Python 3.11），共 %d 字节。" % sum(len(t[2]) for t in TABLES))
for name, note, data in TABLES:
    print(f"\n/// {note}\npub(crate) static {name}: [u8; {len(data)}] = [")
    line = "   "
    for byte in data:
        if len(line) + len(str(byte)) + 2 > 120:
            print(line)
            line = "   "
        line += f" {byte},"
    print(line + "\n];")
print({t[0]: len(t[2]) for t in TABLES}, file=sys.stderr)
